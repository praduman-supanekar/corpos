import WasteRecord from '../models/WasteRecord.js';
import { parsePagination, buildPagination } from '../utils/pagination.js';

class WasteService {
  async getAll(query) {
    const { page, limit, skip } = parsePagination(query);
    const filter = {};
    if (query.category) filter.category = query.category;
    if (query.location) filter.location = query.location;
    if (query.startDate || query.endDate) {
      filter.recordedAt = {};
      if (query.startDate) filter.recordedAt.$gte = new Date(query.startDate);
      if (query.endDate) filter.recordedAt.$lte = new Date(query.endDate);
    }
    const [records, total] = await Promise.all([
      WasteRecord.find(filter).populate('recordedBy', 'firstName lastName').skip(skip).limit(limit).sort('-recordedAt').lean(),
      WasteRecord.countDocuments(filter),
    ]);
    return { data: records, pagination: buildPagination(total, page, limit) };
  }

  async getById(id) {
    const record = await WasteRecord.findById(id).populate('recordedBy', 'firstName lastName').lean();
    if (!record) throw Object.assign(new Error('Waste record not found'), { statusCode: 404 });
    return record;
  }

  async create(data, userId) {
    return WasteRecord.create({ ...data, recordedBy: userId });
  }

  async update(id, data) {
    const record = await WasteRecord.findByIdAndUpdate(id, data, { new: true }).lean();
    if (!record) throw Object.assign(new Error('Waste record not found'), { statusCode: 404 });
    return record;
  }

  async delete(id) {
    const record = await WasteRecord.findByIdAndDelete(id).lean();
    if (!record) throw Object.assign(new Error('Waste record not found'), { statusCode: 404 });
    return record;
  }

  async getDashboard(period = 'weekly') {
    const days = period === 'monthly' ? 30 : period === 'weekly' ? 7 : 1;
    const start = new Date();
    start.setDate(start.getDate() - days);

    const [byCategory, trends, totals] = await Promise.all([
      WasteRecord.aggregate([
        { $match: { recordedAt: { $gte: start } } },
        { $group: { _id: '$category', quantity: { $sum: '$quantity' }, cost: { $sum: '$cost' }, count: { $sum: 1 } } },
      ]),
      WasteRecord.aggregate([
        { $match: { recordedAt: { $gte: start } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$recordedAt' } },
            quantity: { $sum: '$quantity' },
            cost: { $sum: '$cost' },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      WasteRecord.aggregate([
        { $match: { recordedAt: { $gte: start } } },
        { $group: { _id: null, totalQuantity: { $sum: '$quantity' }, totalCost: { $sum: '$cost' }, count: { $sum: 1 } } },
      ]),
    ]);

    return {
      byCategory: byCategory.map((c) => ({ category: c._id, quantity: c.quantity, cost: c.cost, count: c.count })),
      trends: trends.map((t) => ({ date: t._id, quantity: t.quantity, cost: t.cost })),
      totals: totals[0] || { totalQuantity: 0, totalCost: 0, count: 0 },
    };
  }
}

export default new WasteService();
