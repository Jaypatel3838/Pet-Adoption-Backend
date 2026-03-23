import Species from '../../../schemas/Species.js';
import Breed from '../../../schemas/Breed.js';
import Pet from '../../../schemas/Pet.js';
import { sendResponse } from "../../../../middleware/header.validator.js";
import { getNextSequence } from "../../../../utils/sequence.js";
import error_code from "../../../../error_code.js";

const PetManagement = {
    // Species
    createSpecies: async (req, res) => {
        try {
            const { name } = req.body;
            const existing = await Species.findOne({ name: { $regex: new RegExp(`^${name}$`, 'i') }, is_deleted: false });
            if (existing) {
                return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keywords_species_already_exists", components: {} }, null);
            }
            const sr_no = await getNextSequence('Species');
            const species = new Species({ name, sr_no });
            const saved = await species.save();
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.SUCCESS, { keyword: "rest_keywords_species_add_success", components: {} }, saved);
        } catch (error) {
            console.error('createSpecies error:', error);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, null);
        }
    },

    updateSpecies: async (req, res) => {
        try {
            const { species_id, name } = req.body;
            const existing = await Species.findOne({
                name: { $regex: new RegExp(`^${name}$`, 'i') },
                _id: { $ne: species_id },
                is_deleted: false
            });
            if (existing) {
                return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keywords_species_already_exists", components: {} }, null);
            }
            const updated = await Species.findByIdAndUpdate(species_id, { name }, { new: true });
            if (!updated) return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keywords_data_not_found", components: {} }, null);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.SUCCESS, { keyword: "rest_keywords_species_update_success", components: {} }, updated);
        } catch (error) {
            console.error('updateSpecies error:', error);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, null);
        }
    },

    deleteSpecies: async (req, res) => {
        try {
            const { species_id } = req.body;
            const speciesInUse = await Breed.findOne({ species: species_id, is_deleted: false });
            if (speciesInUse) {
                return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keywords_species_in_use_breed", components: {} }, null);
            }
            const petInUse = await Pet.findOne({ species: species_id, is_deleted: false });
            if (petInUse) {
                return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keywords_species_in_use_pet", components: {} }, null);
            }
            const deleted = await Species.findByIdAndUpdate(species_id, { is_deleted: true });
            if (!deleted) return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keywords_data_not_found", components: {} }, null);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.SUCCESS, { keyword: "rest_keywords_species_delete_success", components: {} }, null);
        } catch (error) {
            console.error('deleteSpecies error:', error);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, null);
        }
    },

    speciesList: async (req, res) => {
        try {
            const { page = 1, per_page = 10, search = '' } = req.body;
            console.log('req.body :', req.body);
            const PAGE = Number(page);
            const PER_PAGE = Number(per_page);
            const SKIP = (PAGE - 1) * PER_PAGE;

            const searchQuery = { is_deleted: false };
            if (search) {
                searchQuery.name = { $regex: search, $options: 'i' };
            }

            const [list, total] = await Promise.all([
                Species.find(searchQuery).sort({ createdAt: -1 }).skip(SKIP).limit(PER_PAGE).lean(),
                Species.countDocuments(searchQuery)
            ]);
            console.log('list :', list);

            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.SUCCESS, { keyword: "rest_keywords_data_fetched_success", components: {} }, {
                list,
                pagination: {
                    total_data: total,
                    total_pages: Math.ceil(total / PER_PAGE),
                    current_page: PAGE
                }
            });
        } catch (error) {
            console.error('speciesList error:', error);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, null);
        }
    },

    speciesDetail: async (req, res) => {
        try {
            const { species_id } = req.body;
            const species = await Species.findOne({ _id: species_id, is_deleted: false }).lean();
            if (!species) return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keywords_data_not_found", components: {} }, null);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.SUCCESS, { keyword: "rest_keywords_data_fetched_success", components: {} }, species);
        } catch (error) {
            console.error('speciesDetail error:', error);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, null);
        }
    },

    allSpecies: async (req, res) => {
        try {
            const list = await Species.find({ is_deleted: false }).sort({ name: 1 }).lean();
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.SUCCESS, { keyword: "rest_keywords_data_fetched_success", components: {} }, list);
        } catch (error) {
            console.error('allSpecies error:', error);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, null);
        }
    },

    // Breed
    createBreed: async (req, res) => {
        try {
            const { name, species } = req.body;
            const existing = await Breed.findOne({
                name: { $regex: new RegExp(`^${name}$`, 'i') },
                species,
                is_deleted: false
            });
            if (existing) {
                return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keywords_breed_already_exists", components: {} }, null);
            }
            const sr_no = await getNextSequence('Breed');
            const breedRecord = new Breed({ name, species, sr_no });
            const saved = await breedRecord.save();
            await saved.populate('species', 'name');
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.SUCCESS, { keyword: "rest_keywords_breed_add_success", components: {} }, saved);
        } catch (error) {
            console.error('createBreed error:', error);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, null);
        }
    },

    updateBreed: async (req, res) => {
        try {
            const { breed_id, name, species } = req.body;
            const existing = await Breed.findOne({
                name: { $regex: new RegExp(`^${name}$`, 'i') },
                species,
                _id: { $ne: breed_id },
                is_deleted: false
            });
            if (existing) {
                return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keywords_breed_already_exists", components: {} }, null);
            }
            const updated = await Breed.findByIdAndUpdate(
                breed_id,
                { name, ...(species && { species }) },
                { new: true }
            ).populate('species', 'name');
            if (!updated) return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keywords_data_not_found", components: {} }, null);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.SUCCESS, { keyword: "rest_keywords_breed_update_success", components: {} }, updated);
        } catch (error) {
            console.error('updateBreed error:', error);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, null);
        }
    },

    deleteBreed: async (req, res) => {
        try {
            const { breed_id } = req.body;
            const petInUse = await Pet.findOne({ breed: breed_id, is_deleted: false });
            if (petInUse) {
                return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keywords_breed_in_use", components: {} }, null);
            }
            const deleted = await Breed.findByIdAndUpdate(breed_id, { is_deleted: true });
            if (!deleted) return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keywords_data_not_found", components: {} }, null);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.SUCCESS, { keyword: "rest_keywords_breed_delete_success", components: {} }, null);
        } catch (error) {
            console.error('deleteBreed error:', error);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, null);
        }
    },

    breedList: async (req, res) => {
        try {
            const { page = 1, per_page = 10, search = '', species_id = null } = req.body;
            const PAGE = Number(page);
            const PER_PAGE = Number(per_page);
            const SKIP = (PAGE - 1) * PER_PAGE;

            let searchQuery = { is_deleted: false };
            if (search) {
                searchQuery.name = { $regex: search, $options: 'i' };
            }
            if (species_id) {
                searchQuery.species = species_id;
            }

            const [list, total] = await Promise.all([
                Breed.find(searchQuery).populate('species', 'name').sort({ createdAt: -1 }).skip(SKIP).limit(PER_PAGE).lean(),
                Breed.countDocuments(searchQuery)
            ]);

            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.SUCCESS, { keyword: "rest_keywords_data_fetched_success", components: {} }, {
                list,
                pagination: {
                    total_data: total,
                    total_pages: Math.ceil(total / PER_PAGE),
                    current_page: PAGE
                }
            });
        } catch (error) {
            console.error('breedList error:', error);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, null);
        }
    },

    breedDetail: async (req, res) => {
        try {
            const { breed_id } = req.body;
            const breed = await Breed.findOne({ _id: breed_id, is_deleted: false }).populate('species', 'name').lean();
            if (!breed) return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keywords_data_not_found", components: {} }, null);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.SUCCESS, { keyword: "rest_keywords_data_fetched_success", components: {} }, breed);
        } catch (error) {
            console.error('breedDetail error:', error);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, null);
        }
    },

    breedsBySpecies: async (req, res) => {
        try {
            const { species_id } = req.body;
            const query = { is_deleted: false };
            if (species_id) {
                query.species = species_id;
            }
            const list = await Breed.find(query).sort({ name: 1 }).lean();
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.SUCCESS, { keyword: "rest_keywords_data_fetched_success", components: {} }, list);
        } catch (error) {
            console.error('breedsBySpecies error:', error);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, null);
        }
    },

    // Pet
    createPet: async (req, res) => {
        try {
            const { name, gender, age, species, breed, status } = req.body;
            let pet_image = '';
            console.log('req.files :', req.files);
            if (req.files && req.files.pet_image && req.files.pet_image[0]) {
                pet_image = req.files.pet_image[0].filename;
            }
            console.log('pet_image============= :', pet_image);
            const sr_no = await getNextSequence('Pet');
            const pet = new Pet({ name, gender, age, species, breed, status: status || 'available', image: pet_image, sr_no });
            const saved = await pet.save();
            await saved.populate([
                { path: 'species', select: 'name' },
                { path: 'breed', select: 'name' }
            ]);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.SUCCESS, { keyword: "rest_keywords_pet_add_success", components: {} }, saved);
        } catch (error) {
            console.error('createPet error:', error);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, null);
        }
    },

    updatePet: async (req, res) => {
        try {
            const { pet_id, name, gender, age, species, breed, status } = req.body;
            const updateData = { name, gender, age, species, breed };
            if (status) updateData.status = status;

            console.log('req.files.pet_image :', req.files.pet_image);
            if (req.files && req.files.pet_image && req.files.pet_image[0]) {
                updateData.image = req.files.pet_image[0].filename;
            }

            const updated = await Pet.findByIdAndUpdate(pet_id, updateData, { new: true })
                .populate([
                    { path: 'species', select: 'name' },
                    { path: 'breed', select: 'name' }
                ]);
            if (!updated) return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keywords_data_not_found", components: {} }, null);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.SUCCESS, { keyword: "rest_keywords_pet_update_success", components: {} }, updated);
        } catch (error) {
            console.error('updatePet error:', error);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, null);
        }
    },

    deletePet: async (req, res) => {
        try {
            const { pet_id } = req.body;
            const deleted = await Pet.findByIdAndUpdate(pet_id, { is_deleted: true });
            if (!deleted) return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keywords_data_not_found", components: {} }, null);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.SUCCESS, { keyword: "rest_keywords_pet_delete_success", components: {} }, null);
        } catch (error) {
            console.error('deletePet error:', error);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, null);
        }
    },

    petList: async (req, res) => {
        try {
            const { page = 1, per_page = 10, search = '', species_id = null, status = null } = req.body;
            const PAGE = Number(page);
            const PER_PAGE = Number(per_page);
            const SKIP = (PAGE - 1) * PER_PAGE;

            let searchQuery = { is_deleted: false };
            if (search) {
                searchQuery.name = { $regex: search, $options: 'i' };
            }
            if (species_id) {
                searchQuery.species = species_id;
            }
            if (status) {
                searchQuery.status = status;
            }

            const [list, total] = await Promise.all([
                Pet.find(searchQuery)
                    .populate('species', 'name')
                    .populate('breed', 'name')
                    .sort({ createdAt: -1 })
                    .skip(SKIP)
                    .limit(PER_PAGE)
                    .lean(),
                Pet.countDocuments(searchQuery)
            ]);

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
            const pet = await Pet.findOne({ _id: pet_id, is_deleted: false })
                .populate('species', 'name')
                .populate('breed', 'name')
                .lean();
            if (!pet) return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keywords_data_not_found", components: {} }, null);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.SUCCESS, { keyword: "rest_keywords_data_fetched_success", components: {} }, pet);
        } catch (error) {
            console.error('petDetail error:', error);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, null);
        }
    },

    getUserAdoptions: async (req, res) => {
        try {
            const { user_id } = req.body;
            const Adoption = (await import('../../../schemas/Adoption.js')).default;
            const list = await Adoption.find({ user: user_id, status: 'approved' })
                .populate({
                    path: 'pet',
                    populate: [
                        { path: 'species', select: 'name' },
                        { path: 'breed', select: 'name' }
                    ]
                })
                .lean();
            
            const pets = list.map(item => item.pet).filter(pet => pet !== null);
            
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.SUCCESS, { keyword: "rest_keywords_data_fetched_success", components: {} }, pets);
        } catch (error) {
            console.error('getUserAdoptions error:', error);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, []);
        }
    }
};

export default PetManagement;
