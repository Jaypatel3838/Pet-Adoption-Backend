import mongoose from 'mongoose';

const faqSchema = new mongoose.Schema({
  question: { type: String, required: true },
  sr_no: { type: Number },
  answer: { type: String, required: true },
  is_active: { type: Boolean, default: true }
}, { timestamps: true });

const FAQ = mongoose.model('FAQ', faqSchema);
export default FAQ;
