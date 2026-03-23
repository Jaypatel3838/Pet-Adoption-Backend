import mongoose from 'mongoose';

const contactUsSchema = new mongoose.Schema({
    full_name: { type: String, required: true },
    sr_no: { type: Number },
    email: { type: String, required: true },
    subject: { type: String },
    message: { type: String },
    status: { type: String, default: 'pending' },
    is_deleted: { type: Boolean, default: false }
}, { timestamps: true });

const ContactUs = mongoose.model('ContactUs', contactUsSchema);
export default ContactUs;
