import EmployeeCard from '../models/EmployeeCard.js';
import CardScanLog from '../models/CardScanLog.js';
import User from '../models/User.js';
import { parsePagination, buildPagination } from '../utils/pagination.js';

class MealCountService {
  // Cards
  async getCards(query) {
    const { page, limit, skip } = parsePagination(query);
    const filter = {};
    if (query.department) filter.department = query.department;
    if (query.isActive !== undefined) filter.isActive = query.isActive === 'true';
    const [cards, total] = await Promise.all([
      EmployeeCard.find(filter).populate('userId', 'firstName lastName email department').skip(skip).limit(limit).sort('-createdAt').lean(),
      EmployeeCard.countDocuments(filter),
    ]);
    return { data: cards, pagination: buildPagination(total, page, limit) };
  }

  async createCard(data) {
    return EmployeeCard.create(data);
  }

  async updateCard(id, data) {
    return EmployeeCard.findByIdAndUpdate(id, data, { new: true }).lean();
  }

  async deleteCard(id) {
    return EmployeeCard.findByIdAndDelete(id).lean();
  }

  // Scan
  async recordScan({ cardId, mealType, location }) {
    const card = await EmployeeCard.findOne({ cardId, isActive: true });
    if (!card) throw Object.assign(new Error('Card not found or inactive'), { statusCode: 404 });
    const log = await CardScanLog.create({
      cardId, userId: card.userId, mealType, location: location || card.location, department: card.department,
    });
    return log;
  }

  async getScanLogs(query) {
    const { page, limit, skip } = parsePagination(query);
    const filter = {};
    if (query.mealType) filter.mealType = query.mealType;
    if (query.department) filter.department = query.department;
    if (query.location) filter.location = query.location;
    if (query.date) {
      const d = new Date(query.date);
      filter.scannedAt = { $gte: new Date(d.setHours(0,0,0,0)), $lte: new Date(d.setHours(23,59,59,999)) };
    }
    const [logs, total] = await Promise.all([
      CardScanLog.find(filter).populate('userId', 'firstName lastName').skip(skip).limit(limit).sort('-scannedAt').lean(),
      CardScanLog.countDocuments(filter),
    ]);
    return { data: logs, pagination: buildPagination(total, page, limit) };
  }

  // Dashboard stats
  async getDashboardStats() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [breakfastCount, lunchCount, totalEmployees, todayScans] = await Promise.all([
      CardScanLog.countDocuments({ mealType: 'breakfast', scannedAt: { $gte: today, $lt: tomorrow } }),
      CardScanLog.countDocuments({ mealType: 'lunch', scannedAt: { $gte: today, $lt: tomorrow } }),
      User.countDocuments({ isActive: true, role: 'employee' }),
      CardScanLog.find({ scannedAt: { $gte: today, $lt: tomorrow } }).lean(),
    ]);

    const utilization = totalEmployees > 0 ? Math.round(((breakfastCount + lunchCount) / (totalEmployees * 2)) * 100) : 0;

    const deptStats = await CardScanLog.aggregate([
      { $match: { scannedAt: { $gte: today, $lt: tomorrow } } },
      { $group: { _id: '$department', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    const hourlyStats = await CardScanLog.aggregate([
      { $match: { scannedAt: { $gte: today, $lt: tomorrow } } },
      { $group: { _id: { $hour: '$scannedAt' }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);

    return {
      todayBreakfast: breakfastCount,
      todayLunch: lunchCount,
      activeEmployees: totalEmployees,
      mealUtilization: utilization,
      departmentStats: deptStats.map((d) => ({ department: d._id || 'Unknown', count: d.count })),
      peakHours: hourlyStats.map((h) => ({ hour: h._id, count: h.count })),
      totalScansToday: todayScans.length,
    };
  }

  async getTrends(period = 'weekly') {
    const days = period === 'monthly' ? 30 : period === 'weekly' ? 7 : 1;
    const start = new Date();
    start.setDate(start.getDate() - days);
    start.setHours(0, 0, 0, 0);

    const trends = await CardScanLog.aggregate([
      { $match: { scannedAt: { $gte: start } } },
      {
        $group: {
          _id: { date: { $dateToString: { format: '%Y-%m-%d', date: '$scannedAt' } }, mealType: '$mealType' },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.date': 1 } },
    ]);

    return trends.map((t) => ({ date: t._id.date, mealType: t._id.mealType, count: t.count }));
  }
}

export default new MealCountService();
