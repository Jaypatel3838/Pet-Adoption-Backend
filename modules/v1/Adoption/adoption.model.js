import mongoose from "mongoose";
import { sendResponse } from "../../../middleware/header.validator.js";
import error_code from "../../../error_code.js";
import Adoption from "../../schemas/Adoption.js";
import Pet from "../../schemas/Pet.js";
import { getNextSequence } from "../../../utils/sequence.js";

const AdoptionModel = {
    applyAdoption: async (req, res) => {
        try {
            const { pet_id } = req.body;
            const user_id = req.user_id;

            // Check if pet is available
            const pet = await Pet.findOne({ _id: pet_id, is_deleted: false, status: 'available' });
            if (!pet) {
                return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keywords_pet_not_available", components: {} }, null);
            }

            // Check if already applied
            const existing = await Adoption.findOne({ user: user_id, pet: pet_id });
            if (existing) {
                return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keywords_already_applied", components: {} }, null);
            }

            const sr_no = await getNextSequence('Adoption');
            const adoption = new Adoption({
                user: user_id,
                pet: pet_id,
                status: 'pending',
                sr_no
            });

            await adoption.save();
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.SUCCESS, { keyword: "rest_keywords_adoption_applied_success", components: {} }, adoption);
        } catch (error) {
            console.error('applyAdoption error:', error);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, null);
        }
    },

    myAdoptions: async (req, res) => {
        try {
            const user_id = req.user_id;
            const list = await Adoption.find({ user: user_id })
                .populate({
                    path: 'pet',
                    populate: [
                        { path: 'species', select: 'name' },
                        { path: 'breed', select: 'name' }
                    ]
                })
                .sort({ createdAt: -1 })
                .lean();
            
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.SUCCESS, { keyword: "rest_keywords_data_fetched_success", components: {} }, list);
        } catch (error) {
            console.error('myAdoptions error:', error);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, null);
        }
    },

    // ─── Admin APIs ───────────────────────────────────────────────────────────────

    getAdoptionList: async (req, res) => {
        try {
            const { page = 1, limit = 10, status, search } = req.body;
            const skip = (page - 1) * limit;

            const matchStage = {};
            if (status && status !== 'all') {
                matchStage.status = status;
            }

            let list = await Adoption.find(matchStage)
                .populate({
                    path: 'user',
                    select: 'first_name last_name email sr_no profile_picture phone country_code'
                })
                .populate({
                    path: 'pet',
                    select: 'name image status',
                    populate: [
                        { path: 'species', select: 'name' },
                        { path: 'breed', select: 'name' }
                    ]
                })
                .sort({ createdAt: -1 })
                .lean();

            // Optional search filter by user name or pet name
            if (search) {
                const q = search.toLowerCase();
                list = list.filter(a =>
                    (a.user?.first_name + ' ' + a.user?.last_name).toLowerCase().includes(q) ||
                    a.user?.email?.toLowerCase().includes(q) ||
                    a.pet?.name?.toLowerCase().includes(q)
                );
            }

            const total = list.length;
            const paginated = list.slice(skip, skip + Number(limit));

            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.SUCCESS, { keyword: "rest_keywords_data_fetched_success", components: {} }, { list: paginated, total, page: Number(page), limit: Number(limit) });
        } catch (error) {
            console.error('getAdoptionList error:', error);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, null);
        }
    },

    updateAdoptionStatus: async (req, res) => {
        try {
            const { adoption_id, status } = req.body;

            if (!['approved', 'rejected', 'pending'].includes(status)) {
                return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keywords_invalid_status", components: {} }, null);
            }

            const adoption = await Adoption.findById(adoption_id);
            if (!adoption) {
                return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keywords_not_found", components: {} }, null);
            }

            adoption.status = status;
            await adoption.save();

            // If approved, mark the pet as adopted; if rejected/pending, revert to available
            if (status === 'approved') {
                await Pet.findByIdAndUpdate(adoption.pet, { status: 'adopted' });
            } else if (status === 'rejected' || status === 'pending') {
                await Pet.findByIdAndUpdate(adoption.pet, { status: 'available' });
            }

            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.SUCCESS, { keyword: "rest_keywords_status_updated_success", components: {} }, adoption);
        } catch (error) {
            console.error('updateAdoptionStatus error:', error);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, null);
        }
    },

    getUserAdoptionList: async (req, res) => {
        try {
            const { user_id } = req.body;
            if (!user_id) {
                return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keywords_user_id_required", components: {} }, null);
            }

            const list = await Adoption.find({ user: user_id })
                .populate({
                    path: 'pet',
                    select: 'name image',
                    populate: [
                        { path: 'species', select: 'name' },
                        { path: 'breed', select: 'name' }
                    ]
                })
                .sort({ createdAt: -1 })
                .lean();

            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.SUCCESS, { keyword: "rest_keywords_data_fetched_success", components: {} }, list);
        } catch (error) {
            console.error('getUserAdoptionList error:', error);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, null);
        }
    }
};

export default AdoptionModel;
