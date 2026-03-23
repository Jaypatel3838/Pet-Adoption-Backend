import express from 'express';
const router = express.Router();
import adoptionModel from './adoption.model.js';
import { checkApiKey, checkUserToken, checkAdminToken, decryption } from '../../../middleware/header.validator.js';

// User routes
router.post("/apply", checkApiKey, checkUserToken, decryption, adoptionModel.applyAdoption);
router.post("/my_list", checkApiKey, checkUserToken, decryption, adoptionModel.myAdoptions);

// Admin routes
router.post("/admin/list", checkApiKey, checkAdminToken, decryption, adoptionModel.getAdoptionList);
router.post("/admin/update_status", checkApiKey, checkAdminToken, decryption, adoptionModel.updateAdoptionStatus);
router.post("/admin/user_adoptions", checkApiKey, checkAdminToken, decryption, adoptionModel.getUserAdoptionList);

export default router;
