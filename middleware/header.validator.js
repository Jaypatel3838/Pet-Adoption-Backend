import en from '../languages/en.js';
import constants from '../config/constants.js';
import CryptoJS from 'crypto-js';
import localizify from 'localizify';
import jwt from 'jsonwebtoken';
const SECRET = CryptoJS.enc.Utf8.parse(process.env.KEY);
const IV = CryptoJS.enc.Utf8.parse(process.env.IV);
import Validator from 'Validator';
import User from '../modules/schemas/User.js';
import error_code from '../error_code.js';

const JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET;

const { default: local } = localizify
const { t } = localizify

const checkApiKey = function (req, res, next) {
  console.log("Test looping ==============================================================", req.body)
  if (req.headers["api-key"]) {
    console.log('req.headers["api-key"]', req.headers["api-key"])
    console.log('SECRET', SECRET)
    console.log('IV', IV)
    let apiKey = CryptoJS.AES.decrypt(req.headers["api-key"], SECRET, {
      iv: IV,
    }).toString(CryptoJS.enc.Utf8);
    console.log('apiKey===========', apiKey)
    apiKey = apiKey.replace(/"/g, "");
    console.log('device type ================================ :', req.headers["device-type"]);
    req.timezone = req.headers["timezone"]
    req.device_type = req.headers["device-type"] || "W";
    console.log('process.env.API_KEY', process.env.API_KEY)
    if (apiKey && apiKey == process.env.API_KEY) {
      next();
    } else {
      sendResponse(req, res, 401, error_code.INVALID_TOKEN_OR_INVALID_API_KEY, {
        keyword: "invalid_api_key",
        components: {},
      });
    }
  } else {
    sendResponse(req, res, 401, error_code.INVALID_TOKEN_OR_INVALID_API_KEY, {
      keyword: "invalid_api_key",
      components: {},
    });
  }
};

const checkUserToken = async (req, res, next) => {
  try {
    const encrypt_token = req.headers["token"];
    const device_type = req.headers["device-type"] || 'W';

    console.log("Received Token:", encrypt_token);
    console.log("Device Type:", device_type);

    if (!encrypt_token) {
      return sendResponse(req, res, 401, error_code.INVALID_TOKEN_OR_INVALID_API_KEY, { keyword: "rest_keywords_token_invalid", components: {} }, {});
    }


    const token = encrypt_token.startsWith("Bearer ")
      ? encrypt_token.slice(7)
      : encrypt_token;

    const decoded = jwt.verify(token, JWT_ACCESS_SECRET);
    console.log("Decoded JWT:", decoded);

    const user = await User.findOne({ _id: decoded.id, is_active: true, is_deleted: false });

    if (!user) {
      return sendResponse(req, res, 401, error_code.INVALID_TOKEN_OR_INVALID_API_KEY, { keyword: "rest_keywords_token_invalid", components: {} }, {}
      );
    }

    if (device_type && user.device_info) {
      const deviceMatch = user.device_info.find(
        (d) => d.device_type === device_type
      );
      console.log('deviceMatch :', deviceMatch);
      if (!deviceMatch) {
        return sendResponse(req, res, 401, error_code.INVALID_TOKEN_OR_INVALID_API_KEY, { keyword: "rest_keywords_token_invalid", components: {} }, {}
        );
      }
    }

    req.user_id = user._id;
    req.loggedInUser = user;

    next();
  } catch (e) {
    console.log("JWT Error:", e.message);

    let keyword = "rest_keywords_token_invalid";
    if (e.name === "TokenExpiredError") keyword = "rest_keywords_token_expired";
    if (e.name === "JsonWebTokenError") keyword = "rest_keywords_token_invalid";

    sendResponse(req, res, 401, error_code.INVALID_TOKEN_OR_INVALID_API_KEY, { keyword, components: {} }, {});
  }
};

const checkAdminToken = async function (req, res, next) {
  try {
    const encrypt_token = req.headers["token"];
    const device_type = req.headers["device-type"];

    console.log("Received Token:", encrypt_token);
    console.log("Device Type:", device_type);

    if (!encrypt_token) {
      return sendResponse(req, res, 401, error_code.INVALID_TOKEN_OR_INVALID_API_KEY, { keyword: "rest_keywords_token_invalid", components: {} }, {});
    }


    const token = encrypt_token.startsWith("Bearer ")
      ? encrypt_token.slice(7)
      : encrypt_token;

    const decoded = jwt.verify(token, JWT_ACCESS_SECRET);
    console.log("Decoded JWT:", decoded);

    const user = await User.findOne({ _id: decoded.id, is_active: true, is_deleted: false, role: "admin" });

    if (!user) {
      return sendResponse(req, res, 401, error_code.INVALID_TOKEN_OR_INVALID_API_KEY, { keyword: "rest_keywords_token_invalid", components: {} }, {}
      );
    }

    if (device_type && user.device_info) {
      const deviceMatch = user.device_info.find(
        (d) => d.device_type === device_type
      );
      if (!deviceMatch) {
        return sendResponse(req, res, 401, error_code.INVALID_TOKEN_OR_INVALID_API_KEY, { keyword: "rest_keywords_token_invalid", components: {} }, {}
        );
      }
    }

    req.admin_id = user._id;
    req.loggedInAdmin = user;

    next();
  } catch (e) {
    console.log("JWT Error:", e.message);

    let keyword = "rest_keywords_token_invalid";
    if (e.name === "TokenExpiredError") keyword = "rest_keywords_token_expired";
    if (e.name === "JsonWebTokenError") keyword = "rest_keywords_token_invalid";

    sendResponse(req, res, 401, error_code.INVALID_TOKEN_OR_INVALID_API_KEY, { keyword, components: {} }, {});
  }
};

const checkBodyInline = (rules, messages = {}, keywords = {}) => {
  return (req, res, next) => {
    console.log('req in validator:', req.body);
    let v = Validator.make(req.body, rules, messages, keywords);
    console.log('v :', v);
    if (v.fails()) {
      let Validator_errors = v.getErrors();

      let errorField;
      for (let key in Validator_errors) {
        errorField = key;
        break;
      }

      const language = req.headers ? req.headers["accept-language"] || "en" : 'en';
      console.log('language :', language);
      const message = getMessage(language, 'rest_keywords_validation_error', { field: errorField });

      res.status(200);
      console.log(message, "validation error");
      res.json(encryption({ code: error_code.OPERATION_FAILED, message }, req));
    } else {
      next();
    }
  };
};

const checkValidationRules = function (req, res, rules) {
  let v = Validator.make(req.body, rules, {}, {});
  if (v.fails()) {
    let Validator_errors = v.getErrors();

    for (let key in Validator_errors) {
      error = Validator_errors[key][0];
      break;
    }

    res.status(200);
    res.json(encryption({ code: error_code.OPERATION_FAILED, message: error }, req));
    return false;
  } else {
    return true;
  }
};

// Function to return response for any api
const sendResponse = function (
  req,
  res,
  statuscode,
  responsecode,
  { keyword, components },
  responsedata
) {
  const language = req.headers ? req.headers["accept-language"] || "en" : 'en';
  let formatmsg = getMessage(language, keyword, components);

  const data = responsecode == error_code.SUCCESS ? { code: responsecode, message: formatmsg, data: responsedata } : { code: responsecode, message: formatmsg }

  let encrypted_data = encryption(data, req);

  res.status(statuscode);
  res.send(encrypted_data);
};

const decryption = function (req, res, next) {
  // console.log('constants.ENCRYPTION_BYPASS :', constants.ENCRYPTION_BYPASS);
  if (!constants.ENCRYPTION_BYPASS) {
    try {
      // console.log('req.body in decryption======================= :', req.body);
      if (req.body != undefined && Object.keys(req.body).length !== 0) {
        req.body = JSON.parse(
          CryptoJS.AES.decrypt(req.body, SECRET, {
            iv: IV,
          }).toString(CryptoJS.enc.Utf8));

        // console.log('req.body :', req.body);
        next();
      } else {
        next();
      }
    } catch (error) {
      console.log("error :", error);
      res.status(200);
      res.json({ code: error_code.OPERATION_FAILED, message: "badEncrypt" });
    }
  } else {
    next();
  }
};

// Function to encrypt the response body before sending response
const encryption = function (response_data) {
  if (!constants.ENCRYPTION_BYPASS) {
    return CryptoJS.AES.encrypt(JSON.stringify(response_data), SECRET, {
      iv: IV,
    }).toString();
  } else {
    return response_data;
  }
};

// Function to  decrypt the data
const decryptData = function (response_data) {
  if (!constants.ENCRYPTION_BYPASS) {
    try {
      return (JSON.parse(
        CryptoJS.AES.decrypt(response_data, SECRET, { iv: IV }).toString(
          CryptoJS.enc.Utf8
        )
      ));
    } catch (error) {
      console.log('error :', error);
    }
  } else {
    return response_data;
  }
};

// Function to send users language from any place
const getMessage = function (requestLanguage, key, value) {
  try {
    local.add("en", en).setLocale(requestLanguage);

    let message = t(key, value);

    return message;
  } catch (e) {
    console.log('e :', e);
    return "Something went wrong";
  }
};

const decryptionjs = (encrypted_text, callback) => {
  try {
    if (
      typeof encrypted_text === "object" &&
      Object.keys(encrypted_text).length === 0
    ) {
      callback({});
    } else if (
      typeof encrypted_text === "object" &&
      Object.keys(encrypted_text).length !== 0
    ) {
      var decrypted = JSON.parse(
        CryptoJS.AES.decrypt(encrypted_text, SECRET, { iv: IV }).toString(
          CryptoJS.enc.Utf8
        )
      );
      callback(decrypted);
    } else if (
      encrypted_text != undefined &&
      encrypted_text != null &&
      encrypted_text != "" &&
      typeof encrypted_text !== "object"
    ) {
      var decrypted = CryptoJS.AES.decrypt(encrypted_text, SECRET, {
        iv: IV,
      }).toString(CryptoJS.enc.Utf8);
      callback(decrypted);
    } else {
      callback({});
    }
  } catch (error) {
    console.log('error :', error);
    callback("encryption is in correct Please check", error);
  }
};

const encryptionjs = (response_data, callback) => {
  console.log('response_data :', response_data);
  var data;
  try {
    console.log(response_data, 'response_dataresponse_dataresponse_data');

    data = response_data;
    // data = JSON.parse(response_data);
    console.log("data is ", data);
    let encrypted = CryptoJS.AES.encrypt(JSON.stringify(data), SECRET, { iv: IV }).toString();
    console.log("enc", encrypted);

    callback(encrypted);
  } catch (error) {
    console.log('error :', error);
    data = response_data;
  }
};

const translateMsg = function (language, message) {
  local.add("en", en).setLocale(language);

  return t(message.keyword, message.content);
};

export {
  checkApiKey,
  checkUserToken,
  checkAdminToken,
  sendResponse,
  checkValidationRules,
  decryption,
  encryption,
  decryptData,
  checkBodyInline,
  decryptionjs,
  encryptionjs,
  translateMsg,
  getMessage
};
