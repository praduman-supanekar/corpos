export class BaseRepository {
  constructor(model) {
    this.model = model;
  }

  async findById(id, populate = '') {
    let q = this.model.findById(id);
    if (populate) q = q.populate(populate);
    return q.lean();
  }

  async findOne(filter, populate = '') {
    let q = this.model.findOne(filter);
    if (populate) q = q.populate(populate);
    return q.lean();
  }

  async find(filter = {}, { skip = 0, limit = 20, sort = { createdAt: -1 }, populate = '' } = {}) {
    let q = this.model.find(filter).skip(skip).limit(limit).sort(sort);
    if (populate) q = q.populate(populate);
    return q.lean();
  }

  async count(filter = {}) {
    return this.model.countDocuments(filter);
  }

  async create(data) {
    const doc = await this.model.create(data);
    return doc.toObject();
  }

  async updateById(id, data) {
    return this.model.findByIdAndUpdate(id, data, { new: true, runValidators: true }).lean();
  }

  async deleteById(id) {
    return this.model.findByIdAndDelete(id).lean();
  }
}
