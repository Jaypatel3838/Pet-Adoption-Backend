import express from 'express';
const router = express.Router()
import authModel from './auth.model.js';
import { checkApiKey, checkBodyInline, checkUserToken, decryption } from '../../../middleware/header.validator.js';
import authRules from './rules/auth.rules.js'
import { checkUserExists, checkUserMobileExists } from '../../../utils/unique.middleware.js';

//////////////////////////////////////////////////////////////////////
//                              Auth                                //
//////////////////////////////////////////////////////////////////////

router.post("/sign_up", checkApiKey, decryption, authModel?.signUp);
router.post("/login", checkApiKey, decryption, authModel?.login);
router.post("/get_profile", checkApiKey, checkUserToken, decryption, authModel?.getProfile);
router.post("/update_profile", checkApiKey, checkUserToken, decryption, authModel?.updateProfile);
router.post("/generate_access_token", checkApiKey, decryption, checkBodyInline(authRules["generate_access_token"]), authModel?.refreshAccessToken);

router.post("/verify-email", checkApiKey, decryption, checkBodyInline(authRules["verify_email"]), authModel?.verifyEmail);
router.post("/resend-verification", checkApiKey, decryption, checkBodyInline(authRules["resend_verification"]), authModel?.resendVerification);
router.post("/forgot-password", checkApiKey, decryption, checkBodyInline(authRules.forgot_password_user), authModel?.forgotPassword);
router.post("/reset-password", checkApiKey, decryption, checkBodyInline(authRules.reset_password_user), authModel?.resetPassword);

export default router;