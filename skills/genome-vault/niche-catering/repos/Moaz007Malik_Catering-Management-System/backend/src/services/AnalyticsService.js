import CardScanLog from '../models/CardScanLog.js';
import WasteRecord from '../models/WasteRecord.js';
import Order from '../models/Order.js';
import SurveyResponse from '../models/SurveyResponse.js';
import User from '../models/User.js';
import ActivityLog from '../models/ActivityLog.js';

class AnalyticsService {
  async getOverview() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);

    const [
      mealScansToday,
      wasteThisWeek,
      ordersToday,
      surveyResponses,
      activeUsers,
      recentActivity,
    ] = await Promise.all([
      CardScanLog.countDocuments({ scannedAt: { $gte: today } }),
      WasteRecord.aggregate([
        { $match: { recordedAt: { $gte: weekAgo } } },
        { $group: { _id: null, totalCost: { $sum: '$cost' }, totalQty: { $sum: '$quantity' } } },
      ]),
      Order.countDocuments({ createdAt: { $gte: today } }),
      SurveyResponse.countDocuments({ submittedAt: { $gte: weekAgo } }),
      User.countDocuments({ isActive: true }),
      ActivityLog.find().sort('-createdAt').limit(10).populate('userId', 'firstName lastName').lean(),
    ]);

    return {
      mealScansToday,
      wasteThisWeek: wasteThisWeek[0] || { totalCost: 0, totalQty: 0 },
      ordersToday,
      surveyResponsesThisWeek: surveyResponses,
      activeUsers,
      recentActivity,
    };
  }

  async getMealTrends(days = 7) {
    const start = new Date();
    start.setDate(start.getDate() - days);
    return CardScanLog.aggregate([
      { $match: { scannedAt: { $gte: start } } },
      {
        $group: {
          _id: { date: { $dateToString: { format: '%Y-%m-%d', date: '$scannedAt' } }, meal: '$mealType' },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.date': 1 } },
    ]);
  }

  async getWasteTrends(days = 7) {
    const start = new Date();
    start.setDate(start.getDate() - days);
    return WasteRecord.aggregate([
      { $match: { recordedAt: { $gte: start } } },
      {
        $group: {
          _id: { date: { $dateToString: { format: '%Y-%m-%d', date: '$recordedAt' } }, category: '$category' },
          quantity: { $sum: '$quantity' },
          cost: { $sum: '$cost' },
        },
      },
      { $sort: { '_id.date': 1 } },
    ]);
  }

  async getDeliveryPerformance(days = 7) {
    const start = new Date();
    start.setDate(start.getDate() - days);
    return Order.aggregate([
      { $match: { createdAt: { $gte: start }, orderType: 'delivery' } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
  }

  async getUserActivity(days = 7) {
    const start = new Date();
    start.setDate(start.getDate() - days);
    return ActivityLog.aggregate([
      { $match: { createdAt: { $gte: start } } },
      { $group: { _id: '$module', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);
  }

  async exportData(type, format, query) {
    // Placeholder for export - returns data for client-side export
    const exporters = {
      meals: () => CardScanLog.find(query.filter || {}).limit(1000).lean(),
      waste: () => WasteRecord.find(query.filter || {}).limit(1000).lean(),
      orders: () => Order.find(query.filter || {}).limit(1000).lean(),
    };
    const data = await (exporters[type] || exporters.meals)();
    return { data, format, exportedAt: new Date() };
  }
}

export default new AnalyticsService();
