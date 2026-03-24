const rules = {
    "login": {
        "password": "required|string",
        "role": "required|string"
    },
    "sign_up": {
        "first_name": "required|string",
        "last_name": "required|string",
        "email": "required|string",
        "password": "required|string",
        "mobile_number": "required|string",
        "country_code": "required|string",
        "role": "required|string",
        "verify_by": "required|string|in:email,mobile"
    },
    "change_password": {
        "current_password": "required|string",
        "new_password": "required|string"
    },
    "edit_profile": {
        "first_name": "required|string",
        "last_name": "required|string",
        "email": "required|string",
        "phone": "required|string",
        "country_code": "required|string"
    },
    "complete_profile": {
        "email": "required|string"
    },
    "forgot_password_mail": {
        "recover_by": "required|string"
    },
    "generate_access_token": {
        "email": "required|string",
    },
    "create_pin": {
        "email": "required|string",
        "new_pin": "required|string"
    },
    "verify_pin": {
        "pin": "required|string"
    },
    "update_pin": {
        "email": "required|string",
        "current_pin": "required|string",
        "new_pin": "required|string"
    },
    "forgot_password": {
        "reset_by": "required|string",
        "new_password": "required|string"
    },
    "forgot_pin": {
        "forgot_pin_token": "required|string",
        "new_pin": "required|string"
    },
    "verify_user": {
        "verify_by": "required|string"
    },
    "verify_forgot_pass_otp": {
        "mobile_number": "required|string",
        "country_code": "required|string",
        "otp": "required"
    },
    "verify_email": {
        "token": "required|string"
    },
    "resend_verification": {
        "email": "required|string"
    },
    "forgot_password_user": {
        "email": "required|string"
    },
    "reset_password_user": {
        "token": "required|string",
        "password": "required|string"
    }
}

export default rules