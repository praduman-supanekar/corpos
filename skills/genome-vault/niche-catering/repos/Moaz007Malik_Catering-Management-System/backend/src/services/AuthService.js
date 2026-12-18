import crypto from 'crypto';
import userRepo from '../repositories/UserRepository.js';
import { signToken, signResetToken, verifyToken } from '../utils/jwt.js';
import { getUserRoles, getPermissions, getRolePermissions } from '../config/definitions.js';
import { logActivity } from '../utils/auditLogger.js';

class AuthService {
  async login(email, password) {
    const user = await userRepo.findByEmail(email);
    if (!user || !(await user.comparePassword(password))) {
      const err = new Error('Invalid email or password');
      err.statusCode = 401;
      throw err;
    }
    if (!user.isActive) {
      const err = new Error('Account is deactivated');
      err.statusCode = 403;
      throw err;
    }
    await userRepo.updateById(user._id, { lastLogin: new Date() });
    const token = signToken({ id: user._id, role: user.role });
    const { password: _, ...userData } = user.toObject();
    await logActivity({ userId: user._id, module: 'auth', action: 'login', description: 'User logged in' });
    return { user: userData, token };
  }

  async register(data) {
    const existing = await userRepo.findByEmail(data.email);
    if (existing) {
      const err = new Error('Email already registered');
      err.statusCode = 409;
      throw err;
    }
    const user = await userRepo.create({ ...data, role: data.role || 'employee' });
    const token = signToken({ id: user._id, role: user.role });
    return { user, token };
  }

  async getProfile(userId) {
    const user = await userRepo.findById(userId);
    if (!user) throw Object.assign(new Error('User not found'), { statusCode: 404 });
    return user;
  }

  async updateProfile(userId, data) {
    const allowed = ['firstName', 'lastName', 'phone', 'department', 'location', 'avatar'];
    const update = {};
    allowed.forEach((k) => { if (data[k] !== undefined) update[k] = data[k]; });
    return userRepo.updateById(userId, update);
  }

  async changePassword(userId, currentPassword, newPassword) {
    const user = await userRepo.findByIdWithPassword(userId);
    if (!user || !(await user.comparePassword(currentPassword))) {
      throw Object.assign(new Error('Current password is incorrect'), { statusCode: 400 });
    }
    user.password = newPassword;
    await user.save();
    return { message: 'Password changed successfully' };
  }

  async forgotPassword(email) {
    const user = await userRepo.findByEmail(email);
    if (!user) return { message: 'If email exists, reset link has been sent' };
    const token = signResetToken(user._id);
    const resetToken = crypto.createHash('sha256').update(token).digest('hex');
    await UserModelUpdate(user._id, resetToken);
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;
    // Email placeholder - log in dev
    console.log(`Password reset URL: ${resetUrl}`);
    return { message: 'If email exists, reset link has been sent', resetUrl: process.env.NODE_ENV === 'development' ? resetUrl : undefined };
  }

  async resetPassword(token, password) {
    let decoded;
    try {
      decoded = verifyToken(token);
    } catch {
      throw Object.assign(new Error('Invalid or expired reset token'), { statusCode: 400 });
    }
    const resetToken = crypto.createHash('sha256').update(token).digest('hex');
    const user = await userRepo.model.findOne({
      _id: decoded.userId,
      resetPasswordToken: resetToken,
      resetPasswordExpires: { $gt: Date.now() },
    }).select('+resetPasswordToken +resetPasswordExpires');
    if (!user) throw Object.assign(new Error('Invalid or expired reset token'), { statusCode: 400 });
    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();
    return { message: 'Password reset successful' };
  }

  getRoles() {
    return getUserRoles().roles;
  }

  getPermissions() {
    const perms = getPermissions();
    return { permissions: perms.permissions, rolePermissions: perms.rolePermissions };
  }

  getPermissionsForRole(roleId) {
    return getRolePermissions(roleId);
  }
}

async function UserModelUpdate(id, resetToken) {
  const User = (await import('../models/User.js')).default;
  await User.findByIdAndUpdate(id, {
    resetPasswordToken: resetToken,
    resetPasswordExpires: Date.now() + 3600000,
  });
}

export default new AuthService();
