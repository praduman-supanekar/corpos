import LoungeScreen from '../models/LoungeScreen.js';
import { parsePagination, buildPagination } from '../utils/pagination.js';

class LoungeService {
  async getAll(query) {
    const { page, limit, skip } = parsePagination(query);
    const filter = {};
    if (query.location) filter.location = query.location;
    if (query.isActive !== undefined) filter.isActive = query.isActive === 'true';
    const [data, total] = await Promise.all([
      LoungeScreen.find(filter).skip(skip).limit(limit).sort('name').lean(),
      LoungeScreen.countDocuments(filter),
    ]);
    return { data, pagination: buildPagination(total, page, limit) };
  }

  async getById(id) {
    const screen = await LoungeScreen.findById(id).lean();
    if (!screen) throw Object.assign(new Error('Screen not found'), { statusCode: 404 });
    return screen;
  }

  async create(data, userId) {
    return LoungeScreen.create({ ...data, createdBy: userId });
  }

  async update(id, data) {
    return LoungeScreen.findByIdAndUpdate(id, { ...data, lastUpdated: new Date() }, { new: true }).lean();
  }

  async delete(id) {
    return LoungeScreen.findByIdAndDelete(id).lean();
  }

  async getDisplayContent(screenId) {
    const screen = await LoungeScreen.findById(screenId).lean();
    if (!screen || !screen.isActive) throw Object.assign(new Error('Screen not found or inactive'), { statusCode: 404 });

    const now = new Date();
    const activeContent = (screen.playlist || []).filter((item) => {
      if (!item.isActive) return false;
      if (item.startDate && new Date(item.startDate) > now) return false;
      if (item.endDate && new Date(item.endDate) < now) return false;
      return true;
    }).sort((a, b) => (b.priority || 0) - (a.priority || 0));

    return {
      screen: { id: screen._id, name: screen.name, location: screen.location },
      content: activeContent,
      rotationInterval: screen.rotationInterval,
      lastUpdated: screen.lastUpdated,
    };
  }

  async addContent(screenId, contentItem) {
    return LoungeScreen.findByIdAndUpdate(
      screenId,
      { $push: { playlist: contentItem }, lastUpdated: new Date() },
      { new: true }
    ).lean();
  }

  async removeContent(screenId, contentId) {
    return LoungeScreen.findByIdAndUpdate(
      screenId,
      { $pull: { playlist: { _id: contentId } }, lastUpdated: new Date() },
      { new: true }
    ).lean();
  }
}

export default new LoungeService();
