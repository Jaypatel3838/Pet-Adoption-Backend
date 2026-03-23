import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

const userSchema = new mongoose.Schema({
  role: { type: String, enum: ['admin', 'user'], default: 'user' },
  first_name: { type: String, required: true },
  last_name: { type: String, required: true },
  sr_no: { type: Number },
  email: { type: String, required: true, unique: true, index: true },
  password: { type: String, required: true },
  country_code: { type: String, required: false },
  phone_number: { type: String, required: true, unique: true },
  address: { type: String, required: false },
  device_info: [{
    device_type: { type: String, enum: ['A', 'W', 'I'] },
    refresh_token: { type: String },
    device_token: { type: String },
    ip: { type: String }
  }],
  is_active: { type: Boolean, default: true },
  is_deleted: { type: Boolean, default: false },
  is_verified: { type: Boolean, default: false },
  verification_token: { type: String },
  forgot_password_token: { type: String },
}, {
  timestamps: true
});

const User = mongoose.model('User', userSchema);
export default User;
