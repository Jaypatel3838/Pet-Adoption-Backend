import { sendResponse } from "../../../../middleware/header.validator.js";
import common from "../../../../utils/common.js";
import error_code from "../../../../error_code.js";
import { getNextSequence } from "../../../../utils/sequence.js";
import FAQ from "../../../schemas/FAQ.js";
import CmsPage from "../../../schemas/CmsPage.js";
import ContactUs from "../../../schemas/ContactUs.js";
import AppContent from "../../../schemas/AppContent.js";

//////////////////////////////////////////////////////////////////////
//                            CMS API                              //
//////////////////////////////////////////////////////////////////////
let CMS = {
    getContactUsList: async (req, res) => {
        try {
            const request = req.body;

            const PER_PAGE = Number(request.per_page) || 10;
            const PAGE = Number(request.page) || 1;
            const SKIP = (PAGE - 1) * PER_PAGE;

            const search = request.search || "";

            // ------------ SEARCH ------------
            let query = { is_deleted: false };

            if (search) {
                query.$or = [
                    { full_name: { $regex: search, $options: "i" } },
                    { email: { $regex: search, $options: "i" } },
                ];
            }

            // ------------ SORTING ------------
            const orderBy = request.order_by || "createdAt";
            const orderType = request.order_type === "ASC" ? 1 : -1;
            const sort = { [orderBy]: orderType };

            const [list, total] = await Promise.all([
                ContactUs.find(query).sort(sort).skip(SKIP).limit(PER_PAGE).lean(),
                ContactUs.countDocuments(query)
            ]);

            const listing = {
                list: list,
                pagination: {
                    total_pages: Math.ceil(total / PER_PAGE),
                    current_page: PAGE,
                    total_data: total
                },
                sort: {
                    order_by: orderBy,
                    order_type: request.order_type || "DESC"
                }
            };

            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.SUCCESS, { keyword: "rest_keywords_data_fetched_success", components: {} }, listing);

        } catch (error) {
            console.log("error :", error);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, [])
        }
    },

    contactUsDetalis: async (req, res) => {
        try {
            const request = req.body;
            const data = await ContactUs.findById(request.contact_us_id).lean();

            if (data) {
                return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.SUCCESS, { keyword: "rest_keywords_data_found_success", components: {} }, data);
            } else {
                return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, [])
            }
        } catch (error) {
            console.log("error :", error);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, [])
        }
    },

    deleteContactUs: async (req, res) => {
        try {
            const request = req.body;
            const result = await ContactUs.findByIdAndUpdate(request.contact_us_id, { is_deleted: true }, { new: true });

            if (result) {
                return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.SUCCESS, { keyword: "rest_keywords_contact_us_delete_success", components: {} }, {});
            } else {
                return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, [])
            }
        } catch (error) {
            console.log("error :", error);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, [])
        }
    },

    updateContactUs: async (req, res) => {
        try {
            const request = req.body;
            const result = await ContactUs.findByIdAndUpdate(request.contact_us_id, { status: request.status }, { new: true });

            if (result) {
                return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.SUCCESS, { keyword: "rest_keywords_contact_us_status_update_success", components: {} }, {});
            } else {
                return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, [])
            }
        } catch (error) {
            console.log("error :", error);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, [])
        }
    },

    addCmsPage: async (req, res) => {
        try {
            const request = req.body;

            const existingPage = await CmsPage.findOne({ slug: request.slug });

            if (existingPage) {
                return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_slug_already_exists", components: {} }, null);
            }

            const sr_no = await getNextSequence('CmsPage');
            const cmsPage = new CmsPage({
                title: request.title,
                slug: request.slug,
                content: request.content,
                is_active: request.is_active ?? true,
                sr_no
            });
            const saved = await cmsPage.save();

            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.SUCCESS, { keyword: "rest_keyword_cms_added_success", components: {} }, saved);

        } catch (error) {
            console.log("CMS Add Error :", error);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, null);
        }
    },

    editAppContent: async (req, res) => {
        try {
            const { title, content } = req.body;
            const updateData = {};

            if (title === "about_us") updateData.about_us = content;
            if (title === "privacy_policy") updateData.privacy_policy = content;
            if (title === "terms_and_conditions") updateData.terms_and_conditions = content;

            // Find first or create if not exists
            let appContent = await AppContent.findOne();
            if (!appContent) {
                const sr_no = await getNextSequence('AppContent');
                appContent = new AppContent({ ...updateData, sr_no });
                await appContent.save();
            } else {
                Object.assign(appContent, updateData);
                await appContent.save();
            }

            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.SUCCESS, { keyword: "rest_keywords_app_content_updated_success", components: {} }, null);

        } catch (error) {
            console.log("Edit App Content Error :", error);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, null);
        }
    },


    getAppContent: async (req, res) => {
        try {
            const content = await AppContent.find().limit(1).lean();

            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.SUCCESS, { keyword: "rest_keyword_content_success", components: {} }, content);

        } catch (error) {
            console.log("Get App Content Error :", error);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, []);
        }
    },

    faqListing: async (req, res) => {
        try {
            const request = req.body;

            const PER_PAGE = Number(request.per_page) || 10;
            const PAGE = Number(request.page) || 1;
            const SKIP = (PAGE - 1) * PER_PAGE;

            const search = request.search || "";

            let query = {};
            if (search) {
                query.$or = [
                    { question: { $regex: search, $options: "i" } },
                    { answer: { $regex: search, $options: "i" } },
                ];
            }

            const orderBy = request.order_by || "createdAt";
            const orderType = request.order_type === "ASC" ? 1 : -1;
            const sort = { [orderBy]: orderType };

            const [list, total] = await Promise.all([
                FAQ.find(query).sort(sort).skip(SKIP).limit(PER_PAGE).lean(),
                FAQ.countDocuments(query)
            ]);

            const listing = {
                list: list,
                pagination: {
                    total_pages: Math.ceil(total / PER_PAGE),
                    current_page: PAGE,
                    total_data: total,
                },
                sort: {
                    order_by: orderBy,
                    order_type: request.order_type || "DESC",
                },
            };

            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.SUCCESS, { keyword: "rest_keyword_faq_list_success", components: {} }, listing);

        } catch (error) {
            console.log("FAQ Listing Error :", error);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, []);
        }
    },

    deleteFaq: async (req, res) => {
        try {
            const { faq_id } = req.body;
            const result = await FAQ.findByIdAndDelete(faq_id);

            if (!result) {
                return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keywords_data_not_found", components: {} }, null);
            }

            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.SUCCESS, { keyword: "rest_keyword_faq_deleted_success", components: {} }, null);

        } catch (error) {
            console.log("Delete FAQ Error :", error);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, null);
        }
    },

    addFaq: async (req, res) => {
        try {
            const { question, answer } = req.body;

            if (!question || !answer) {
                return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_required_fields_missing", components: {} }, null);
            }

            const sr_no = await getNextSequence('FAQ');
            const faq = new FAQ({ question, answer, sr_no });
            const saved = await faq.save();

            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.SUCCESS, { keyword: "rest_keyword_faq_added_success", components: {} }, saved);

        } catch (error) {
            console.log("Add FAQ Error :", error);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, null);
        }
    },
}

export default CMS;
