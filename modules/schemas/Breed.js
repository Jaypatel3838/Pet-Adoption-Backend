import mongoose from 'mongoose';

const breedSchema = new mongoose.Schema({
  name: { type: String, required: true },
  sr_no: { type: Number },
  species: { type: mongoose.Schema.Types.ObjectId, ref: 'Species', required: true },
  is_active: { type: Boolean, default: true },
  is_deleted: { type: Boolean, default: false },
}, {
  timestamps: true
});

const Breed = mongoose.model('Breed', breedSchema);
export default Breed;
