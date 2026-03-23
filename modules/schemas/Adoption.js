import mongoose from 'mongoose';

const adoptionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  sr_no: { type: Number },
  pet: { type: mongoose.Schema.Types.ObjectId, ref: 'Pet', required: true },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' }
}, {
  timestamps: true
});

const Adoption = mongoose.model('Adoption', adoptionSchema);
export default Adoption;
