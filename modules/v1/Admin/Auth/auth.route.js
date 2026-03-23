import express from 'express';
const router = express.Router()
import authModel from './auth.model.js';
import { checkApiKey, checkBodyInline, checkAdminToken, decryption } from '../../../../middleware/header.validator.js';
import auth_rules from './rules/auth.rules.js'
import { checkUserExists, checkUserMobileExists } from '../../../../utils/unique.middleware.js';

//////////////////////////////////////////////////////////////////////
//                              Auth                                //
//////////////////////////////////////////////////////////////////////

router.post("/login", checkApiKey, decryption, checkBodyInline(auth_rules["login"]), authModel?.login);

router.post("/get_dashboard_data", checkApiKey, checkAdminToken, decryption, authModel?.getDashboardData);

router.post("/generate_access_token", checkApiKey, decryption, checkBodyInline(auth_rules["generate_access_token"]), authModel?.refreshAccessToken);

router.post("/forgot_password", checkApiKey, decryption, checkBodyInline(auth_rules["send_forgot_password_otp"]), authModel?.forgotPassword);

router.post("/change_forgot_password", checkApiKey, decryption, checkBodyInline(auth_rules["change_forgot_password"]), authModel?.changeForgotPassword);

router.post("/change_password", checkApiKey, checkAdminToken, decryption, checkBodyInline(auth_rules["change_password"]), authModel?.changePassword);

router.post("/logout", checkApiKey, checkAdminToken, decryption, authModel?.logout);


// router.post("/forgot_password", checkApiKey, decryption, authModel?.forgotPassword);

// router.post("/change_password", checkApiKey, checkAdminToken, decryption, checkBodyInline(auth_rules["change_password"]), authModel?.changePassword);

// router.post("/change_forgot_password", checkApiKey, decryption, checkBodyInline(auth_rules["forgot_password"]), authModel?.changeForgotPassword);

export default router;
