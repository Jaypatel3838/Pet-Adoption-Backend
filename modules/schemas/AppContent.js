import mongoose from 'mongoose';

const appContentSchema = new mongoose.Schema({
    about_us: { type: String },
    privacy_policy: { type: String },
    terms_and_conditions: { type: String },
    sr_no: { type: Number },
}, { timestamps: true });

const AppContent = mongoose.model('AppContent', appContentSchema);
export default AppContent;
