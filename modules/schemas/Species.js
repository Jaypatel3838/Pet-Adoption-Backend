import mongoose from 'mongoose';

const speciesSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  sr_no: { type: Number },
  is_active: { type: Boolean, default: true },
  is_deleted: { type: Boolean, default: false },
}, {
  timestamps: true
});

const Species = mongoose.model('Species', speciesSchema);
export default Species;
