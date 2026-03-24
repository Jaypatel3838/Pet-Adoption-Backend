import { encryption, sendResponse } from "../../../middleware/header.validator.js";
import common from "../../../utils/common.js";
import error_code from "../../../error_code.js";
import User from "../../schemas/User.js";
import { getNextSequence } from "../../../utils/sequence.js";
import crypto from 'crypto';
import verification_email from "../../../templates/verification_email.js";
import forgot_password from "../../../templates/forgot_password.js";
//////////////////////////////////////////////////////////////////////
//                            Auth API                              //
//////////////////////////////////////////////////////////////////////
let Auth = {
    login: async (req, res) => {
        try {
            const { country_code, phone_number, password, login_type, social_id } = req.body;

            const encryptedPassword = await encryption(password);

            const query = login_type == 'S'
                ? { country_code: country_code, phone_number: phone_number, is_active: true, is_deleted: false }
                : { social_id: social_id, login_type: login_type, is_active: true, is_deleted: false };

            console.log('query :', query);
            const userData = await User.find(query);
            console.log('userData :', userData);

            if (userData && userData.length > 0) {
                const user = userData[0];

                // Check if email is verified
                if (!user.is_verified) {
                    // Resend verification email
                    const verificationToken = user.verification_token || crypto.randomBytes(32).toString('hex');
                    if (!user.verification_token) {
                        await User.findByIdAndUpdate(user._id, { verification_token: verificationToken });
                    }
                    const emailHtml = verification_email(`${user.first_name} ${user.last_name}`, verificationToken);
                    await common.sendEmail(user.email, 'Verify Your Email - PetAdopt', emailHtml, (isSend) => {
                        console.log(isSend)
                    });

                    return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.EMAIL_NOT_VERIFIED, { keyword: "rest_keywords_user_email_not_verified", components: {} }, { email: user.email, token: verificationToken });
                }

                if (login_type == 'S') {
                    if (user?.password === encryptedPassword) {
                        const userDevice = await common.updateDeviceInfo(req?.body, user)
                        if (userDevice) {
                            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.SUCCESS, { keyword: "rest_keywords_user_login_success", components: {} }, userDevice);
                        } else {
                            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, []);
                        }
                    } else {
                        return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.DATA_NOT_FOUND, { keyword: "rest_keywords_user_invalid_credentials", components: {} }, []);
                    }
                } else {
                    const userDevice = await common.updateDeviceInfo(req, user)
                    if (userDevice) {
                        return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.SUCCESS, { keyword: "rest_keywords_user_login_success", components: {} }, userDevice);
                    } else {
                        return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, []);
                    }
                }
            } else {
                return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.DATA_NOT_FOUND, { keyword: "rest_keywords_user_does_not_exists", components: {} }, null);
            }
        } catch (error) {
            console.log('error :', error);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, []);
        }
    },

    signUp: async (req, res) => {
        try {
            const { first_name, last_name, email, password, phone, country_code } = req.body;
            const encryptedPassword = await encryption(password);

            const existingUser = await User.findOne({ email: email, is_deleted: false });
            if (existingUser) {
                return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keywords_user_already_exists", components: {} }, null);
            }

            const sr_no = await getNextSequence('User');
            const verificationToken = crypto.randomBytes(32).toString('hex');

            const user = new User({
                first_name,
                last_name,
                email,
                password: encryptedPassword,
                phone_number: phone,
                country_code,
                role: 'user',
                sr_no,
                is_verified: false,
                verification_token: verificationToken
            });

            const saved = await user.save();

            // Send verification email
            const emailHtml = verification_email(`${first_name} ${last_name}`, verificationToken);
            await common.sendEmail(email, 'Verify Your Email - PetAdopt', emailHtml);

            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.SUCCESS, { keyword: "rest_keywords_verification_email_sent", components: {} }, { email: saved.email });
        } catch (error) {
            console.error('signUp error:', error);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, null);
        }
    },

    getProfile: async (req, res) => {
        try {
            const user = await User.findOne({ _id: req.user_id, is_deleted: false }).select('-password').lean();
            if (!user) {
                return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.DATA_NOT_FOUND, { keyword: "rest_keywords_user_does_not_exists", components: {} }, null);
            }
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.SUCCESS, { keyword: "rest_keywords_data_fetched_success", components: {} }, user);
        } catch (error) {
            console.error('getProfile error:', error);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, null);
        }
    },

    updateProfile: async (req, res) => {
        try {
            const { first_name, last_name, phone, country_code } = req.body;
            const updated = await User.findByIdAndUpdate(req.user_id, {
                first_name,
                last_name,
                phone_number: phone,
                country_code
            }, { new: true }).select('-password').lean();

            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.SUCCESS, { keyword: "rest_keywords_profile_update_success", components: {} }, updated);
        } catch (error) {
            console.error('updateProfile error:', error);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, null);
        }
    },

    refreshAccessToken: async (req, res) => {
        try {
            const { email } = req.body;
            const deviceType = req.headers["device-type"] || "W";

            const user = await User.findOne({ email: email, is_active: true, is_deleted: false, role: 'user' });

            if (!user) {
                return sendResponse(req, res, 401, error_code.INVALID_TOKEN_OR_INVALID_API_KEY, { keyword: "rest_keywords_token_invalid", components: {} }, {});
            }

            const deviceMatch = user.device_info.find(d => d.device_type === deviceType);

            if (!deviceMatch || !deviceMatch.refresh_token) {
                return sendResponse(req, res, 401, error_code.INVALID_TOKEN_OR_INVALID_API_KEY, { keyword: "rest_keywords_token_invalid", components: {} }, {});
            }

            try {
                jwt.verify(deviceMatch.refresh_token, JWT_REFRESH_SECRET);
            } catch (err) {
                const keyword = err.name === "TokenExpiredError" ? "rest_keywords_refresh_expired" : "rest_keywords_token_invalid";
                return sendResponse(req, res, 401, error_code.INVALID_TOKEN_OR_INVALID_API_KEY, { keyword, components: {} }, {});
            }

            const accessToken = jwt.sign(
                { id: user._id, email: user.email },
                process.env.JWT_ACCESS_SECRET,
                { expiresIn: "45m" }
            );

            // Update token in device_info
            const deviceIndex = user.device_info.findIndex(d => d.device_type === deviceType);
            user.device_info[deviceIndex].device_token = accessToken; // Note: original code updated 'token', but schema has 'device_token'
            await user.save();

            return sendResponse(req, res, 200, error_code.SUCCESS, { keyword: "rest_keywords_access_token_generated", components: {} }, { ...user.toObject(), accessToken, expires_in: process.env.ACCESS_TOKEN_EXPIRES_IN || "45m", });
        } catch (error) {
            console.error("refreshAccessToken error:", error);
            return sendResponse(req, res, 500, error_code.INVALID_TOKEN_OR_INVALID_API_KEY, { keyword: "rest_keywords_internal_error", components: {} }, {});
        }
    },

    verifyEmail: async (req, res) => {
        try {
            const { token } = req.body;
            const user = await User.findOne({ verification_token: token, is_deleted: false });

            if (!user) {
                return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keywords_invalid_verification_token", components: {} }, null);
            }

            user.is_verified = true;
            user.verification_token = undefined;
            await user.save();

            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.SUCCESS, { keyword: "rest_keywords_user_verification_success", components: {} }, null);
        } catch (error) {
            console.error('verifyEmail error:', error);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, null);
        }
    },

    resendVerification: async (req, res) => {
        try {
            const { email } = req.body;
            const user = await User.findOne({ email, is_deleted: false });
            console.log('user :', user);

            if (!user) {
                return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.DATA_NOT_FOUND, { keyword: "rest_keywords_user_does_not_exists", components: {} }, null);
            }

            if (user.is_verified) {
                return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keywords_user_already_verified", components: {} }, null);
            }

            const verificationToken = crypto.randomBytes(32).toString('hex');
            user.verification_token = verificationToken;
            await user.save();

            console.log('user.emai :', user.emai);
            const emailHtml = verification_email(`${user.first_name} ${user.last_name}`, verificationToken);
            await common.sendEmail(user.email, 'Verify Your Email - PetAdopt', emailHtml, (isSend) => {
                console.log("isSend", isSend)
            });

            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.SUCCESS, { keyword: "rest_keywords_verification_email_sent", components: {} }, null);
        } catch (error) {
            console.error('resendVerification error:', error);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, null);
        }
    },

    forgotPassword: async (req, res) => {
        try {
            const { email } = req.body;
            const user = await User.findOne({ email, is_deleted: false });

            if (!user) {
                return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.DATA_NOT_FOUND, { keyword: "rest_keywords_user_does_not_exists", components: {} }, null);
            }

            const resetToken = crypto.randomBytes(32).toString('hex');
            user.forgot_password_token = resetToken;
            await user.save();

            const emailHtml = forgot_password(`${user.first_name} ${user.last_name}`, resetToken);
            await common.sendEmail(user.email, 'Reset Your Password - PetAdopt', emailHtml);

            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.SUCCESS, { keyword: "rest_keywords_forgot_password_email_sent", components: {} }, null);
        } catch (error) {
            console.error('forgotPassword error:', error);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, null);
        }
    },

    resetPassword: async (req, res) => {
        try {
            const { token, password } = req.body;
            const user = await User.findOne({ forgot_password_token: token, is_deleted: false });

            if (!user) {
                return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keywords_invalid_verification_token", components: {} }, null);
            }

            const encryptedPassword = await encryption(password);
            user.password = encryptedPassword;
            user.forgot_password_token = undefined;
            await user.save();

            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.SUCCESS, { keyword: "rest_keywords_password_reset_success", components: {} }, null);
        } catch (error) {
            console.error('resetPassword error:', error);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, null);
        }
    }
}
export default Auth;
