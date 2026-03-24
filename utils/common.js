import dotenv from 'dotenv';
dotenv.config();
import jwt from 'jsonwebtoken';
import { sendResponse } from '../middleware/header.validator.js';
const JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET;
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;
import nodemailer from 'nodemailer';
import admin from 'firebase-admin';
import User from '../modules/schemas/User.js';

const common = {
    generateTokens: async (user) => {
        const accessToken = jwt.sign(
            { id: user._id || user.id, email: user.email },
            JWT_ACCESS_SECRET,
            { expiresIn: "30m" }
        );

        const refreshToken = jwt.sign(
            { id: user._id || user.id, email: user.email },
            JWT_REFRESH_SECRET,
            { expiresIn: "15d" }
        );

        return { accessToken, refreshToken };
    },

    generateForgotPasswordToken: async (user) => {
        return jwt.sign(
            {
                id: user._id || user.id,
                email: user.email,
                type: "FORGOT_PASSWORD"
            },
            JWT_ACCESS_SECRET,
            { expiresIn: "30m" }
        );
    },

    jwt_validate: async (token) => {
        try {
            const verified = jwt.verify(token, process.env.JWT_SECRET_KEY);

            if (verified) {
                return verified;
            } else {
                throw new Error("token_invalid");
            }
        } catch (error) {
            throw new Error("token_invalid");
        }
    },

    jwt_sign: (user_id, expiresIn = "30days") => {
        const enc_data = {
            expiresIn,
            data: { user_id }
        }

        const token = jwt.sign(enc_data, process.env.JWT_SECRET_KEY);
        return token;
    },

    sendEmail: function (to_email, subject, message, callback) {
        const transporter = nodemailer.createTransport({
            host: "smtp.gmail.com",
            port: 587,
            secure: false, // STARTTLS
            auth: {
                user: process.env.EMAIL,
                pass: process.env.PASSWORD,
            },
        });

        const mailOptions = {
            from: process.env.EMAIL,
            to: to_email,
            subject: subject,
            html: message,
        };

        transporter.sendMail(mailOptions, (error, info) => {
            if (error) {
                console.error("Email error:", error);
                callback(false);
            } else {
                callback(true);
            }
        });
    },

    capitalizeFirstLetter: (name) => {
        if (typeof name !== 'string' || name.length === 0) return '';
        return name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
    },

    userDetails: async (condition) => {
        try {
            const userDetails = await User.findOne(condition);
            return userDetails;
        } catch (error) {
            console.log('error :', error);
            return null;
        }
    },

    updateDeviceInfo: async (req, data) => {
        try {
            const deviceType = req.device_type || "A";

            const { refreshToken, accessToken } = await common.generateTokens({
                id: data._id || data.id,
                email: data.email,
            });

            const deviceInfo = {
                device_type: deviceType,
                refresh_token: refreshToken,
                device_token: req.device_token || "",
                ip: req.ip || "",
            };

            const user = await User.findById(data._id);
            console.log('user----------', user)
            if (!user) return null;

            const existingDeviceIndex = user.device_info.findIndex(d => d.device_type === deviceType);

            if (existingDeviceIndex > -1) {
                user.device_info[existingDeviceIndex] = { ...user.device_info[existingDeviceIndex].toObject(), ...deviceInfo };
            } else {
                user.device_info.push(deviceInfo);
            }

            await user.save();

            const userObject = {
                ...user.toObject(),
                accessToken,
                token: accessToken
            };

            return userObject;
        } catch (error) {
            console.error("updateDeviceInfo error:", error);
            return null;
        }
    },

    toMinutes: (time) => {
        if (!time) return 0;
        const [h, m] = time.split(":").map(Number);
        return h * 60 + m;
    },

    toHHMM: (minutes) => {
        const hrs = String(Math.floor(minutes / 60)).padStart(2, "0");
        const mins = String(minutes % 60).padStart(2, "0");
        return `${hrs}:${mins}:00`;
    },

    formatTime12Hour: (time) => {
        if (!time) return "";
        const [hour, minute] = time.split(":");
        const h = Number(hour);
        const ampm = h >= 12 ? "PM" : "AM";
        const formattedHour = h % 12 || 12;
        return `${formattedHour}:${minute} ${ampm}`;
    },

    sendNotification: async (notificationData) => {
        try {
            const { receiver_id } = notificationData;
            const user = await User.findById(receiver_id);
            if (!user || !user.device_info || user.device_info.length === 0) return false;

            const deviceMatch = user.device_info[user.device_info.length - 1];
            const deviceToken = deviceMatch?.device_token || null;

            if (deviceToken) {
                console.log('Push notification logic pending (send_push missing)');
                return true;
            }
            return false;
        } catch (error) {
            console.log('sendNotification error:', error);
            return false;
        }
    },
};

export default common;



