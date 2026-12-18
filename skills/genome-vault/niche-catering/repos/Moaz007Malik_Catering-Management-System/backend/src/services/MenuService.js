import Menu from '../models/Menu.js';
import { parsePagination, buildPagination, buildSearchFilter } from '../utils/pagination.js';

class MenuService {
  async getAll(query) {
    const { page, limit, skip } = parsePagination(query);
    const filter = { ...buildSearchFilter(query.search, ['name', 'description']) };
    if (query.status) filter.status = query.status;
    if (query.location) filter.location = query.location;
    if (query.category) filter['items.category'] = query.category;
    const [data, total] = await Promise.all([
      Menu.find(filter).skip(skip).limit(limit).sort('-createdAt').lean(),
      Menu.countDocuments(filter),
    ]);
    return { data, pagination: buildPagination(total, page, limit) };
  }

  async getById(id) {
    const menu = await Menu.findById(id).lean();
    if (!menu) throw Object.assign(new Error('Menu not found'), { statusCode: 404 });
    return menu;
  }

  async create(data, userId) {
    return Menu.create({ ...data, createdBy: userId });
  }

  async update(id, data) {
    const menu = await Menu.findByIdAndUpdate(id, data, { new: true }).lean();
    if (!menu) throw Object.assign(new Error('Menu not found'), { statusCode: 404 });
    return menu;
  }

  async delete(id) {
    const menu = await Menu.findByIdAndDelete(id).lean();
    if (!menu) throw Object.assign(new Error('Menu not found'), { statusCode: 404 });
    return menu;
  }

  async archive(id) {
    return Menu.findByIdAndUpdate(id, { status: 'archived' }, { new: true }).lean();
  }

  async getActiveByLocation(location) {
    return Menu.findOne({ location, status: 'active' }).lean();
  }

  async getDailyMenu(location) {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const menus = await Menu.find({
      location,
      status: 'active',
      $or: [
        { 'schedule.daysOfWeek': dayOfWeek },
        { 'schedule.daysOfWeek': { $size: 0 } },
        { schedule: { $exists: false } },
      ],
    }).lean();
    return menus[0] || null;
  }
}

export default new MenuService();
