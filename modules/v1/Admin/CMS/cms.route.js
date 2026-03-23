import express from 'express';
const router = express.Router()
import cmsModel from './cms.model.js';
import { checkAdminToken, checkApiKey, checkBodyInline, decryption } from '../../../../middleware/header.validator.js';
import cmsRules from './rules/cms.rules.js'

//////////////////////////////////////////////////////////////////////
//                              CMS Pages                           //
//////////////////////////////////////////////////////////////////////

// router.post("/contact_us_listing", checkApiKey, checkAdminToken, decryption, checkBodyInline(cmsRules["pagination"]), cmsModel?.getContactUsList);

// router.post("/contact_us_details", checkApiKey, checkAdminToken, decryption, cmsModel?.contactUsDetalis);

// router.post("/delete_contact_us", checkApiKey, checkAdminToken, decryption, cmsModel?.deleteContactUs);

// router.post("/update_contact_us_status", checkApiKey, checkAdminToken, decryption, cmsModel?.updateContactUs);

// router.post("/add_cms_page", checkApiKey, checkAdminToken, decryption, checkBodyInline(cmsRules["add_content"]), cmsModel?.addCmsPage);

// router.post("/edit_app_content", checkApiKey, checkAdminToken, decryption, checkBodyInline(cmsRules["add_content"]), cmsModel?.editAppContent);

// router.post("/get_content_pages", checkApiKey, checkAdminToken, decryption, cmsModel?.getAppContent);

// router.post("/faq_listing", checkApiKey, checkAdminToken, decryption, cmsModel?.faqListing);

// router.post("/delete_faq", checkApiKey, checkAdminToken, decryption, cmsModel?.deleteFaq);

// router.post("/add_faq", checkApiKey, checkAdminToken, decryption, cmsModel?.addFaq);

export default router;