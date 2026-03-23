import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    sr_no: { type: Number },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: { type: String },
    is_read: { type: Boolean, default: false },
    is_deleted: { type: Boolean, default: false }
}, { timestamps: true });

const Notification = mongoose.model('Notification', notificationSchema);
export default Notification;
