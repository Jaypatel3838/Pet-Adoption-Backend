import express from 'express';
const router = express.Router();
import PetManagement from './petmanagement.model.js';
import { checkApiKey, checkAdminToken, checkBodyInline, decryption } from '../../../../middleware/header.validator.js';
import rules from './rules/petmanagement.rules.js';
import path from 'path'
import fs from 'fs'
import multer from 'multer'
const uploadDir = path.resolve(process.cwd(), 'uploads');

// Create uploads folder if missing
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const unique =
            Date.now() +
            '-' +
            Math.round(Math.random() * 1e9);

        cb(null, `${file.fieldname}-${unique}${path.extname(file.originalname)}`);
    }
    // filename: function (req, file, cb) {
    //     cb(null, Date.now() + path.extname(file.originalname));
    // }
});

const upload = multer({ storage });

//////////////////////////////////////////////////////////////////////
//                          SPECIES ROUTES                          //
//////////////////////////////////////////////////////////////////////

router.post('/create_species', checkApiKey, checkAdminToken, decryption, checkBodyInline(rules["species_create"]), PetManagement.createSpecies);

router.post('/update_species', checkApiKey, checkAdminToken, decryption, checkBodyInline(rules["species_update"]), PetManagement.updateSpecies);

router.post('/delete_species', checkApiKey, checkAdminToken, decryption, checkBodyInline(rules["species_id"]), PetManagement.deleteSpecies);

router.post('/list_species', checkApiKey, checkAdminToken, decryption, checkBodyInline(rules["pagination"]), PetManagement.speciesList);

router.post('/all_species', checkApiKey, checkAdminToken, decryption, PetManagement.allSpecies);

//////////////////////////////////////////////////////////////////////
//                          BREED ROUTES                            //
//////////////////////////////////////////////////////////////////////

router.post('/create_breed', checkApiKey, checkAdminToken, decryption, checkBodyInline(rules["breed_create"]), PetManagement.createBreed);

router.post('/update_breed', checkApiKey, checkAdminToken, decryption, checkBodyInline(rules["breed_update"]), PetManagement.updateBreed);

router.post('/delete_breed', checkApiKey, checkAdminToken, decryption, checkBodyInline(rules["breed_id"]), PetManagement.deleteBreed);

router.post('/list_breed', checkApiKey, checkAdminToken, decryption, checkBodyInline(rules["pagination"]), PetManagement.breedList);

router.post('/detail_breed', checkApiKey, checkAdminToken, decryption, checkBodyInline(rules["breed_id"]), PetManagement.breedDetail);

router.post('/by_species_breed', checkApiKey, checkAdminToken, decryption, checkBodyInline(rules["species_id"]), PetManagement.breedsBySpecies);

//////////////////////////////////////////////////////////////////////
//                          PET ROUTES                              //
//////////////////////////////////////////////////////////////////////

router.post('/create_pet', checkApiKey, checkAdminToken, upload.fields([
    { name: "pet_image", maxCount: 1 },
]), checkBodyInline(rules["pet_create"]), PetManagement.createPet);

router.post('/update_pet', checkApiKey, checkAdminToken, upload.fields([
    { name: "pet_image", maxCount: 1 },
]), checkBodyInline(rules["pet_update"]), PetManagement.updatePet);

router.post('/delete_pet', checkApiKey, checkAdminToken, decryption, checkBodyInline(rules["pet_id"]), PetManagement.deletePet);

router.post('/list_pet', checkApiKey, checkAdminToken, decryption, checkBodyInline(rules["pagination"]), PetManagement.petList);

router.post('/detail_pet', checkApiKey, checkAdminToken, decryption, checkBodyInline(rules["pet_id"]), PetManagement.petDetail);

export default router;
