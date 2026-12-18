import { asyncHandler } from '../utils/asyncHandler.js';
import { success } from '../utils/apiResponse.js';
import authService from '../services/AuthService.js';

export const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body.email, req.body.password);
  success(res, result, 'Login successful');
});

export const register = asyncHandler(async (req, res) => {
  const result = await authService.register(req.body);
  success(res, result, 'Registration successful', 201);
});

export const getProfile = asyncHandler(async (req, res) => {
  const user = await authService.getProfile(req.user._id);
  success(res, user);
});

export const updateProfile = asyncHandler(async (req, res) => {
  const user = await authService.updateProfile(req.user._id, req.body);
  success(res, user, 'Profile updated');
});

export const changePassword = asyncHandler(async (req, res) => {
  const result = await authService.changePassword(req.user._id, req.body.currentPassword, req.body.newPassword);
  success(res, result);
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const result = await authService.forgotPassword(req.body.email);
  success(res, result);
});

export const resetPassword = asyncHandler(async (req, res) => {
  const result = await authService.resetPassword(req.body.token, req.body.password);
  success(res, result);
});

export const getRoles = asyncHandler(async (req, res) => {
  success(res, authService.getRoles());
});

export const getPermissions = asyncHandler(async (req, res) => {
  success(res, authService.getPermissions());
});

export const getMyPermissions = asyncHandler(async (req, res) => {
  const perms = authService.getPermissionsForRole(req.user.role);
  success(res, { role: req.user.role, permissions: perms });
});

export const logout = asyncHandler(async (req, res) => {
  success(res, null, 'Logged out successfully');
});
