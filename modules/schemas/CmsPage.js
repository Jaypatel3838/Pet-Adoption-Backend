import mongoose from 'mongoose';

const cmsPageSchema = new mongoose.Schema({
  title: { type: String, required: true },
  sr_no: { type: Number },
  slug: { type: String, required: true, unique: true },
  content: { type: String, required: true },
  is_active: { type: Boolean, default: true }
}, { timestamps: true });

const CmsPage = mongoose.model('CmsPage', cmsPageSchema);
export default CmsPage;
