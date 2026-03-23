import mongoose from 'mongoose';

const petSchema = new mongoose.Schema({
  name: { type: String, required: true },
  sr_no: { type: Number },
  gender: { type: String, enum: ['male', 'female'], required: true },
  age: { type: Number, required: true },
  species: { type: mongoose.Schema.Types.ObjectId, ref: 'Species', required: true },
  breed: { type: mongoose.Schema.Types.ObjectId, ref: 'Breed', required: true },
  status: { type: String, enum: ['available', 'adopted', 'pending'], default: 'available' },
  image: { type: String, default: '' },
  is_active: { type: Boolean, default: true },
  is_deleted: { type: Boolean, default: false },
}, {
  timestamps: true
});

const Pet = mongoose.model('Pet', petSchema);
export default Pet;