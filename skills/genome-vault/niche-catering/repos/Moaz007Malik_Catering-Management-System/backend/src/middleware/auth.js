import { verifyToken } from '../utils/jwt.js';
import User from '../models/User.js';
import { error } from '../utils/apiResponse.js';
import { hasPermission } from '../config/definitions.js';

export const authenticate = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      return error(res, 'Authentication required', 401);
    }
    const decoded = verifyToken(header.split(' ')[1]);
    const user = await User.findById(decoded.id).select('-password');
    if (!user || !user.isActive) {
      return error(res, 'User not found or inactive', 401);
    }
    req.user = user;
    next();
  } catch (err) {
    return error(res, 'Invalid or expired token', 401);
  }
};

export const authorize = (...permissions) => (req, res, next) => {
  const userPerms = req.user.customPermissions || [];
  const allowed = permissions.some(
    (p) => hasPermission(req.user.role, p) || userPerms.includes(p) || hasPermission(req.user.role, '*')
  );
  if (!allowed) {
    return error(res, 'Insufficient permissions', 403);
  }
  next();
};

export const optionalAuth = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (header?.startsWith('Bearer ')) {
      const decoded = verifyToken(header.split(' ')[1]);
      req.user = await User.findById(decoded.id).select('-password');
    }
  } catch {
    // optional
  }
  next();
};
