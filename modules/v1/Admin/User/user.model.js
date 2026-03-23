import { sendResponse } from "../../../../middleware/header.validator.js";
import User from "../../../schemas/User.js";
import error_code from "../../../../error_code.js";
import moment from "moment";

let UserFn = {
    getUsersList: async (req, res) => {
        try {
            const request = req.body;

            const PER_PAGE = Number(request.per_page) || 10;
            const PAGE = Number(request.page) || 1;
            const SKIP = (PAGE - 1) * PER_PAGE;

            const search = request.search || "";

            // ------------ SEARCH ------------
            let query = { role: 'user', is_deleted: false };

            if (search) {
                query.$or = [
                    { first_name: { $regex: search, $options: "i" } },
                    { last_name: { $regex: search, $options: "i" } },
                    { email: { $regex: search, $options: "i" } },
                    { phone_number: { $regex: search, $options: "i" } }
                ];
            }

            // ------------ SORTING ------------
            const orderBy = request.order_by || "createdAt";
            const orderType = request.order_type === "ASC" ? 1 : -1;
            const sort = { [orderBy]: orderType };

            // ------------ QUERY ------------
            const [users, total] = await Promise.all([
                User.find(query).sort(sort).skip(SKIP).limit(PER_PAGE).lean(),
                User.countDocuments(query)
            ]);

            const listing = {
                list: users,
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
            console.error("error :", error);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, []);
        }
    },

    updateUserStatus: async (req, res) => {
        try {
            const { user_id, status } = req.body;

            const updated = await User.findByIdAndUpdate(
                user_id,
                { is_active: status },
                { new: true }
            );

            if (!updated) {
                return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keywords_user_not_found", components: {} }, {});
            }

            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.SUCCESS, { keyword: "rest_keywords_update_status_success", components: {} }, null);
        } catch (error) {
            console.error("error :", error);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, []);
        }
    },

    viewUserDetails: async (req, res) => {
        try {
            const { user_id } = req.body;
            const user = await User.findOne({ _id: user_id, is_deleted: false }).lean();

            if (!user) {
                return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keywords_user_not_found", components: {} }, {});
            }

            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.SUCCESS, { keyword: "rest_keywords_user_details_success", components: {} }, user);
        } catch (error) {
            console.error("viewUserDetails error:", error);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, []);
        }
    },

    deleteUser: async (req, res) => {
        try {
            const { user_id } = req.body;
            const result = await User.findByIdAndUpdate(user_id, { is_deleted: true });

            if (!result) {
                return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keywords_user_not_found", components: {} }, {});
            }

            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.SUCCESS, { keyword: "rest_keywords_user_delete_success", components: {} }, null);
        } catch (error) {
            console.error("deleteUser error:", error);
            return sendResponse(req, res, error_code.SUCCESS_STATUS, error_code.OPERATION_FAILED, { keyword: "rest_keyword_something_went_wrong", components: {} }, []);
        }
    },

};

export default UserFn;