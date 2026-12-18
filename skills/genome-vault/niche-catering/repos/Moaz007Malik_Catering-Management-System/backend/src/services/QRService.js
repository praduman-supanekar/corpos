import QRMenu from '../models/QRMenu.js';
import Menu from '../models/Menu.js';
import Order from '../models/Order.js';
import { v4 as uuidv4 } from 'uuid';
import { parsePagination, buildPagination } from '../utils/pagination.js';

class QRService {
  async getQRMenus(query) {
    const { page, limit, skip } = parsePagination(query);
    const filter = {};
    if (query.location) filter.location = query.location;
    if (query.isActive !== undefined) filter.isActive = query.isActive === 'true';
    const [data, total] = await Promise.all([
      QRMenu.find(filter).populate('menuId', 'name').skip(skip).limit(limit).sort('-createdAt').lean(),
      QRMenu.countDocuments(filter),
    ]);
    return { data, pagination: buildPagination(total, page, limit) };
  }

  async generateQRMenu(data, userId) {
    const code = `QR-${uuidv4().slice(0, 8).toUpperCase()}`;
    return QRMenu.create({ ...data, code, createdBy: userId });
  }

  async scanQR(code) {
    const qr = await QRMenu.findOneAndUpdate({ code, isActive: true }, { $inc: { scanCount: 1 } }, { new: true }).populate('menuId').lean();
    if (!qr) throw Object.assign(new Error('QR code not found or expired'), { statusCode: 404 });
    if (qr.expiresAt && new Date(qr.expiresAt) < new Date()) throw Object.assign(new Error('QR code expired'), { statusCode: 410 });

    let menu = qr.menuId;
    if (!menu) {
      menu = await Menu.findOne({ location: qr.location, status: 'active' }).lean();
    }
    return { qr, menu };
  }

  async placePickupOrder(data, userId) {
    const totalAmount = (data.items || []).reduce((sum, i) => sum + (i.price || 0) * (i.quantity || 1), 0);
    const order = await Order.create({
      ...data,
      userId,
      orderType: 'qr',
      totalAmount,
      status: 'pending',
      statusHistory: [{ status: 'pending', timestamp: new Date() }],
    });
    return order;
  }

  async getOrderHistory(userId, query) {
    const { page, limit, skip } = parsePagination(query);
    const filter = { userId, orderType: 'qr' };
    const [data, total] = await Promise.all([
      Order.find(filter).skip(skip).limit(limit).sort('-createdAt').lean(),
      Order.countDocuments(filter),
    ]);
    return { data, pagination: buildPagination(total, page, limit) };
  }

  async getDailyMenuDisplay(location, language = 'en') {
    const qr = await QRMenu.findOne({ location, isActive: true }).populate('menuId').lean();
    let menu = qr?.menuId;
    if (!menu) menu = await Menu.findOne({ location, status: 'active' }).lean();
    if (menu?.languages?.get?.(language)) {
      return { ...menu, ...menu.languages.get(language) };
    }
    return menu;
  }

  async deleteQRMenu(id) {
    const qr = await QRMenu.findByIdAndDelete(id).lean();
    if (!qr) throw Object.assign(new Error('QR menu not found'), { statusCode: 404 });
    return qr;
  }
}

export default new QRService();
