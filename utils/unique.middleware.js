import { sendResponse } from '../middleware/header.validator.js';
import error_code from '../error_code.js';
import User from '../modules/schemas/User.js';

const uniqueCheck = {

    checkUserExists: async (req, res, next) => {
        try {
            if (req.body.login_type && req.body.login_type !== 'S') {
                next();
            } else {
                const query = { email: req.body.email.toLowerCase(), is_active: true, is_deleted: false, login_type: 'S' };

                const userData = await User.find(query);
                console.log('userData :', userData);

                if (userData && userData.length > 0) {
                    sendResponse(req, res, 200, error_code.OPERATION_FAILED, { keyword: "rest_keywords_user_already_registered", components: {} }, null)
                } else {
                    next()
                }
            }
        } catch (error) {
            console.error('checkUserExists error:', error);
            sendResponse(req, res, 500, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, null);
        }
    },

    checkUserMobileExists: async (req, res, next) => {
        try {
            if (req.body.login_type && req.body.login_type !== 'S') {
                next();
            } else {
                const phone = req.body.phone || req.body.phone_number || req.body.mobile_number;
                const query = { phone_number: phone, country_code: req.body.country_code, is_active: true, is_deleted: false, login_type: 'S' };
                const userData = await User.find(query);
                if (userData && userData.length > 0) {
                    sendResponse(req, res, 200, error_code.OPERATION_FAILED, { keyword: "rest_keywords_user_mobile_number_already_registered", components: {} }, null)
                } else {
                    next()
                }
            }
        } catch (error) {
            console.error('checkUserMobileExists error:', error);
            sendResponse(req, res, 500, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, null);
        }
    },
}

export const checkUserExists = uniqueCheck.checkUserExists;
export const checkUserMobileExists = uniqueCheck.checkUserMobileExists;
