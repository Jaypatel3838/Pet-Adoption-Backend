import mongoose from "mongoose";
import { sendResponse } from "../../../middleware/header.validator.js";
import error_code from "../../../error_code.js";
import PetModel from "../../schemas/Pet.js";
import Species from "../../schemas/Species.js";
import Breed from "../../schemas/Breed.js";

//////////////////////////////////////////////////////////////////////
//                            Pet API                               //
//////////////////////////////////////////////////////////////////////
let Pet = {
    petList: async (req, res) => {
        try {
            const { page = 1, per_page = 6, search = '', species_id = null, breed_id = null, age_range = null } = req.body;
            const PAGE = Number(page);
            const PER_PAGE = Number(per_page);
            const SKIP = (PAGE - 1) * PER_PAGE;

            let query = { is_deleted: false, status: 'available' };
            
            if (search) {
                query.name = { $regex: search, $options: 'i' };
            }
            if (species_id) {
                query.species = species_id;
            }
            if (breed_id) {
                query.breed = breed_id;
            }
            if (age_range) {
                if (age_range === 'Puppy/Kitten') {
                    query.age = { $lte: 1 };
                } else if (age_range === 'Adult') {
                    query.age = { $gt: 1, $lte: 5 };
                } else if (age_range === 'Senior') {
                    query.age = { $gt: 5 };
                }
            }

            const [list, total] = await Promise.all([
                PetModel.find(query)
                    .populate('species', 'name')
                    .populate('breed', 'name')
                    .sort({ createdAt: -1 })
                    .skip(SKIP)
                    .limit(PER_PAGE)
                    .lean(),
                PetModel.countDocuments(query)
            ]);

            if (!list || !list.length) {
                return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.DATA_NOT_FOUND, { keyword: "rest_keywords_data_not_found", components: {} }, []);
            }

            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.SUCCESS, { keyword: "rest_keywords_data_fetched_success", components: {} }, {
                list,
                pagination: {
                    total_data: total,
                    total_pages: Math.ceil(total / PER_PAGE),
                    current_page: PAGE
                }
            });
        } catch (error) {
            console.error('petList error:', error);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, null);
        }
    },

    petDetail: async (req, res) => {
        try {
            const { pet_id } = req.body;
            const pet = await PetModel.findOne({ _id: pet_id, is_deleted: false })
                .populate('species', 'name')
                .populate('breed', 'name')
                .lean();
            
            if (!pet) {
                return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.DATA_NOT_FOUND, { keyword: "rest_keywords_data_not_found", components: {} }, null);
            }
            
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.SUCCESS, { keyword: "rest_keywords_data_fetched_success", components: {} }, pet);
        } catch (error) {
            console.error('petDetail error:', error);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, null);
        }
    },

    speciesList: async (req, res) => {
        try {
            const list = await Species.find({ is_deleted: false, is_active: true }).sort({ name: 1 }).lean();
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.SUCCESS, { keyword: "rest_keywords_data_fetched_success", components: {} }, list);
        } catch (error) {
            console.error('speciesList error:', error);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, null);
        }
    },

    breedsBySpecies: async (req, res) => {
        try {
            const { species_id } = req.body;
            const query = { is_deleted: false, is_active: true };
            if (species_id) {
                query.species = species_id;
            }
            const list = await Breed.find(query).sort({ name: 1 }).lean();
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.SUCCESS, { keyword: "rest_keywords_data_fetched_success", components: {} }, list);
        } catch (error) {
            console.error('breedsBySpecies error:', error);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, null);
        }
    }
}
export default Pet;
