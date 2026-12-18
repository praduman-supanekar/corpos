import User from '../models/User.js';
import { BaseRepository } from './BaseRepository.js';

class UserRepository extends BaseRepository {
  constructor() {
    super(User);
  }

  async findByEmail(email) {
    return User.findOne({ email }).select('+password');
  }

  async findByEmailWithReset(email) {
    return User.findOne({ email }).select('+resetPasswordToken +resetPasswordExpires');
  }

  async findByIdWithPassword(id) {
    return User.findById(id).select('+password');
  }
}

export default new UserRepository();
