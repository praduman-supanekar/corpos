import userRepo from '../repositories/UserRepository.js';
import { parsePagination, buildPagination, parseSort, buildSearchFilter } from '../utils/pagination.js';

class UserService {
  async getAll(query) {
    const { page, limit, skip } = parsePagination(query);
    const sort = parseSort(query);
    const filter = { ...buildSearchFilter(query.search, ['firstName', 'lastName', 'email', 'department']) };
    if (query.role) filter.role = query.role;
    if (query.department) filter.department = query.department;
    if (query.isActive !== undefined) filter.isActive = query.isActive === 'true';
    const [users, total] = await Promise.all([
      userRepo.find(filter, { skip, limit, sort }),
      userRepo.count(filter),
    ]);
    return { users, pagination: buildPagination(total, page, limit) };
  }

  async getById(id) {
    const user = await userRepo.findById(id);
    if (!user) throw Object.assign(new Error('User not found'), { statusCode: 404 });
    return user;
  }

  async create(data) {
    const existing = await userRepo.findByEmail(data.email);
    if (existing) throw Object.assign(new Error('Email already exists'), { statusCode: 409 });
    return userRepo.create(data);
  }

  async update(id, data) {
    const allowed = ['firstName', 'lastName', 'email', 'role', 'department', 'location', 'phone', 'isActive', 'customPermissions'];
    const update = {};
    allowed.forEach((k) => { if (data[k] !== undefined) update[k] = data[k]; });
    const user = await userRepo.updateById(id, update);
    if (!user) throw Object.assign(new Error('User not found'), { statusCode: 404 });
    return user;
  }

  async delete(id) {
    const user = await userRepo.deleteById(id);
    if (!user) throw Object.assign(new Error('User not found'), { statusCode: 404 });
    return user;
  }
}

export default new UserService();
