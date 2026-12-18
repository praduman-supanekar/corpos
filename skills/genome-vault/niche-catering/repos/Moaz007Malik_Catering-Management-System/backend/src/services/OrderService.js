import Order from '../models/Order.js';
import Driver from '../models/Driver.js';
import Notification from '../models/Notification.js';
import { parsePagination, buildPagination } from '../utils/pagination.js';

const VALID_STATUSES = ['pending', 'confirmed', 'preparing', 'ready', 'picked_up', 'in_transit', 'delivered', 'cancelled'];

class OrderService {
  async getAll(query) {
    const { page, limit, skip } = parsePagination(query);
    const filter = {};
    if (query.status) filter.status = query.status;
    if (query.userId) filter.userId = query.userId;
    if (query.orderType) filter.orderType = query.orderType;
    if (query.driverId) filter.driverId = query.driverId;
    const [data, total] = await Promise.all([
      Order.find(filter).populate('userId', 'firstName lastName email').populate('driverId').skip(skip).limit(limit).sort('-createdAt').lean(),
      Order.countDocuments(filter),
    ]);
    return { data, pagination: buildPagination(total, page, limit) };
  }

  async getById(id) {
    const order = await Order.findById(id).populate('userId', 'firstName lastName email phone').populate('driverId').lean();
    if (!order) throw Object.assign(new Error('Order not found'), { statusCode: 404 });
    return order;
  }

  async create(data, userId) {
    const totalAmount = (data.items || []).reduce((sum, i) => sum + (i.price || 0) * (i.quantity || 1), 0);
    const order = await Order.create({
      ...data,
      userId,
      totalAmount,
      statusHistory: [{ status: 'pending', timestamp: new Date() }],
    });
    await this.notifyUser(userId, 'Order Placed', `Your order ${order.orderNumber} has been placed.`, 'order');
    return order;
  }

  async updateStatus(id, status, userId, note = '') {
    if (!VALID_STATUSES.includes(status)) throw Object.assign(new Error('Invalid status'), { statusCode: 400 });
    const order = await Order.findById(id);
    if (!order) throw Object.assign(new Error('Order not found'), { statusCode: 404 });
    order.status = status;
    order.statusHistory.push({ status, timestamp: new Date(), note, updatedBy: userId });
    await order.save();
    await this.notifyUser(order.userId, 'Order Update', `Order ${order.orderNumber} is now ${status}.`, 'order', { orderId: id });
    return order.toObject();
  }

  async assignDriver(orderId, driverId) {
    const [order, driver] = await Promise.all([
      Order.findByIdAndUpdate(orderId, { driverId, status: 'in_transit' }, { new: true }),
      Driver.findByIdAndUpdate(driverId, { $addToSet: { activeOrders: orderId }, isAvailable: false }, { new: true }),
    ]);
    if (!order) throw Object.assign(new Error('Order not found'), { statusCode: 404 });
    order.statusHistory.push({ status: 'in_transit', timestamp: new Date() });
    await order.save();
    return order.toObject();
  }

  async getTracking(id) {
    const order = await Order.findById(id).select('orderNumber status statusHistory trackingLocation driverId updatedAt').populate('driverId', 'currentLocation phone').lean();
    if (!order) throw Object.assign(new Error('Order not found'), { statusCode: 404 });
    return order;
  }

  async cancel(id, userId) {
    return this.updateStatus(id, 'cancelled', userId, 'Order cancelled');
  }

  // Drivers
  async getDrivers(query) {
    const { page, limit, skip } = parsePagination(query);
    const filter = {};
    if (query.isAvailable !== undefined) filter.isAvailable = query.isAvailable === 'true';
    const [data, total] = await Promise.all([
      Driver.find(filter).populate('userId', 'firstName lastName email phone').skip(skip).limit(limit).lean(),
      Driver.countDocuments(filter),
    ]);
    return { data, pagination: buildPagination(total, page, limit) };
  }

  async createDriver(data) {
    return Driver.create(data);
  }

  async updateDriver(id, data) {
    return Driver.findByIdAndUpdate(id, data, { new: true }).lean();
  }

  async getDeliveryDashboard() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const [pending, inTransit, delivered, cancelled] = await Promise.all([
      Order.countDocuments({ status: { $in: ['pending', 'confirmed', 'preparing', 'ready'] } }),
      Order.countDocuments({ status: 'in_transit' }),
      Order.countDocuments({ status: 'delivered', updatedAt: { $gte: today } }),
      Order.countDocuments({ status: 'cancelled', updatedAt: { $gte: today } }),
    ]);
    const statusBreakdown = await Order.aggregate([
      { $match: { createdAt: { $gte: today } } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
    return { pending, inTransit, deliveredToday: delivered, cancelledToday: cancelled, statusBreakdown };
  }

  async notifyUser(userId, title, message, type, metadata = {}) {
    try {
      await Notification.create({ userId, title, message, type, channel: 'in_app', metadata });
    } catch (e) {
      console.error('Notification error:', e.message);
    }
  }
}

export default new OrderService();
