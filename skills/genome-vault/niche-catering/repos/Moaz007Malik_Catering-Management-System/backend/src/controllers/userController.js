import { asyncHandler } from '../utils/asyncHandler.js';
import { success, paginated } from '../utils/apiResponse.js';
import userService from '../services/UserService.js';

export const getUsers = asyncHandler(async (req, res) => {
  const { users, pagination } = await userService.getAll(req.query);
  paginated(res, users, pagination);
});

export const getUser = asyncHandler(async (req, res) => {
  const user = await userService.getById(req.params.id);
  success(res, user);
});

export const createUser = asyncHandler(async (req, res) => {
  const user = await userService.create(req.body);
  success(res, user, 'User created', 201);
});

export const updateUser = asyncHandler(async (req, res) => {
  const user = await userService.update(req.params.id, req.body);
  success(res, user, 'User updated');
});

export const deleteUser = asyncHandler(async (req, res) => {
  await userService.delete(req.params.id);
  success(res, null, 'User deleted');
});
