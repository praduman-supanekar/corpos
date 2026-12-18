import Notification from '../models/Notification.js';
import { parsePagination, buildPagination } from '../utils/pagination.js';

class NotificationService {
  async getForUser(userId, query) {
    const { page, limit, skip } = parsePagination(query);
    const filter = { userId };
    if (query.isRead !== undefined) filter.isRead = query.isRead === 'true';
    if (query.type) filter.type = query.type;
    const [data, total] = await Promise.all([
      Notification.find(filter).skip(skip).limit(limit).sort('-createdAt').lean(),
      Notification.countDocuments(filter),
    ]);
    const unreadCount = await Notification.countDocuments({ userId, isRead: false });
    return { data, pagination: buildPagination(total, page, limit), unreadCount };
  }

  async markAsRead(id, userId) {
    return Notification.findOneAndUpdate(
      { _id: id, userId },
      { isRead: true, readAt: new Date() },
      { new: true }
    ).lean();
  }

  async markAllAsRead(userId) {
    await Notification.updateMany({ userId, isRead: false }, { isRead: true, readAt: new Date() });
    return { message: 'All notifications marked as read' };
  }

  async create(data) {
    return Notification.create(data);
  }

  async sendBulk(userIds, { title, message, type, channel, metadata }) {
    const notifications = userIds.map((userId) => ({
      userId, title, message, type: type || 'info', channel: channel || 'in_app', metadata,
    }));
    return Notification.insertMany(notifications);
  }

  async delete(id, userId) {
    return Notification.findOneAndDelete({ _id: id, userId }).lean();
  }
}

export default new NotificationService();
