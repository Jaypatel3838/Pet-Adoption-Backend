import express from 'express';
const router = express.Router()
import userModel from './user.model.js';
import { checkApiKey, checkBodyInline, checkUserToken, decryption } from '../../../../middleware/header.validator.js';
import user_rules from './rules/user.rules.js'

//////////////////////////////////////////////////////////////////////
//                              User                                //
//////////////////////////////////////////////////////////////////////

router.post("/user_list", checkApiKey, checkUserToken, decryption, checkBodyInline(user_rules["pagination"]), userModel?.getUsersList);

router.post("/update_user_status", checkApiKey, checkUserToken, decryption, checkBodyInline(user_rules["user_id"]), userModel?.updateUserStatus);


export default router;
