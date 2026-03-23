import express from 'express';
var router = express.Router();
import authRouter from './Auth/auth.route.js';
import petRouter from './Pet/pet.route.js';
import adminUserRouter from './Admin/User/user.route.js';
import adminAuthRouter from './Admin/Auth/auth.route.js'
import petManagementRouter from './Admin/PetManagement/petmanagement.route.js';
import adoptionRouter from './Adoption/adoption.route.js';

router.use('/auth', authRouter);
router.use('/pet', petRouter);
router.use('/adoption', adoptionRouter);
router.use('/admin/auth', adminAuthRouter);
router.use('/admin/user', adminUserRouter);
router.use('/admin/pet_management', petManagementRouter);

export default router;