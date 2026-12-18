import Station from '../models/Station.js';
import QueueEntry from '../models/QueueEntry.js';
import Order from '../models/Order.js';
import { parsePagination, buildPagination } from '../utils/pagination.js';

class StationService {
  async getAll(query) {
    const { page, limit, skip } = parsePagination(query);
    const filter = {};
    if (query.isActive !== undefined) filter.isActive = query.isActive === 'true';
    const [data, total] = await Promise.all([
      Station.find(filter).skip(skip).limit(limit).sort('name').lean(),
      Station.countDocuments(filter),
    ]);
    return { data, pagination: buildPagination(total, page, limit) };
  }

  async getById(id) {
    const station = await Station.findById(id).lean();
    if (!station) throw Object.assign(new Error('Station not found'), { statusCode: 404 });
    return station;
  }

  async create(data) {
    return Station.create(data);
  }

  async update(id, data) {
    return Station.findByIdAndUpdate(id, data, { new: true }).lean();
  }

  async delete(id) {
    return Station.findByIdAndDelete(id).lean();
  }

  async joinQueue(stationId, userId, orderData) {
    const station = await Station.findById(stationId);
    if (!station || !station.isActive) throw Object.assign(new Error('Station not available'), { statusCode: 400 });

    const waitingCount = await QueueEntry.countDocuments({ stationId, status: { $in: ['waiting', 'preparing'] } });
    if (waitingCount >= station.maxQueueSize) throw Object.assign(new Error('Queue is full'), { statusCode: 400 });

    let order = null;
    if (orderData?.items) {
      order = await Order.create({
        ...orderData,
        userId,
        orderType: 'station',
        stationId,
        status: 'pending',
        statusHistory: [{ status: 'pending', timestamp: new Date() }],
      });
    }

    const position = waitingCount + 1;
    const entry = await QueueEntry.create({
      stationId,
      orderId: order?._id,
      userId,
      position,
      estimatedWait: position * (station.avgPrepTime || 10),
    });

    await Station.findByIdAndUpdate(stationId, { currentQueue: position });
    return { entry, order, position, estimatedWait: entry.estimatedWait };
  }

  async getQueue(stationId) {
    const entries = await QueueEntry.find({
      stationId,
      status: { $in: ['waiting', 'preparing', 'ready'] },
    }).populate('userId', 'firstName lastName').sort('position').lean();

    const station = await Station.findById(stationId).lean();
    return { station, queue: entries, queueLength: entries.length };
  }

  async updateQueueEntry(id, status) {
    const entry = await QueueEntry.findByIdAndUpdate(id, {
      status,
      ...(status === 'completed' ? { completedAt: new Date() } : {}),
    }, { new: true });
    if (!entry) throw Object.assign(new Error('Queue entry not found'), { statusCode: 404 });
    if (entry.orderId && status === 'ready') {
      await Order.findByIdAndUpdate(entry.orderId, {
        status: 'ready',
        $push: { statusHistory: { status: 'ready', timestamp: new Date() } },
      });
    }
    return entry;
  }

  async getQueueAnalytics(stationId) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const [completed, avgWait] = await Promise.all([
      QueueEntry.countDocuments({ stationId, status: 'completed', completedAt: { $gte: today } }),
      QueueEntry.aggregate([
        { $match: { stationId: stationId, status: 'completed', completedAt: { $gte: today } } },
        { $project: { waitTime: { $subtract: ['$completedAt', '$joinedAt'] } } },
        { $group: { _id: null, avg: { $avg: '$waitTime' } } },
      ]),
    ]);
    return {
      completedToday: completed,
      avgWaitMinutes: avgWait[0] ? Math.round(avgWait[0].avg / 60000) : 0,
    };
  }
}

export default new StationService();
