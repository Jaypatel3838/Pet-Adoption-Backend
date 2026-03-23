import express from 'express';
const router = express.Router()
import petModel from './pet.model.js';
import { checkApiKey, checkBodyInline, checkUserToken, decryption } from '../../../middleware/header.validator.js';
import petRules from './rules/pet.rules.js'
import { checkUserExists, checkUserMobileExists } from '../../../utils/unique.middleware.js';

//////////////////////////////////////////////////////////////////////
//                              Pet                                 //
//////////////////////////////////////////////////////////////////////

router.post("/list", checkApiKey, decryption, petModel?.petList);
router.post("/detail", checkApiKey, decryption, petModel?.petDetail);
router.post("/species", checkApiKey, decryption, petModel?.speciesList);
router.post("/breeds", checkApiKey, decryption, petModel?.breedsBySpecies);

export default router;