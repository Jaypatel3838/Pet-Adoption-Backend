const rules = {
    "login": {
        "email": "required|string",
        "password": "required|string",
    },
    "send_verification_otp": {
        "email": "required|string",
        "country_code": "required|string",
        "phone_number": "required|string",
    },
    "verify_otp": {
        "country_code": "required|string",
        "phone_number": "required|string",
        "otp": "required",
    },
    "generate_access_token": {
        "email": "required|string",
    },
    "sign_up": {
        "login_type": "required|string",
        "email": "required_if:login_type,S|string",
        "phone_number": "required_if:login_type,S|string",
        "country_code": "required_if:login_type,S|string",
        "social_id": "required_if:login_type,!S|string",
        "first_name": "required|string",
        "last_name": "required|string",
        "password": "required_if:login_type,S|string",
    },
    "change_password": {
        "current_password": "required|string",
        "new_password": "required|string"
    },
    "edit_profile": {
        "first_name": "required|string",
        "last_name": "required|string",
        "email": "required|string",
        "country_code": "required|string",
        "phone_number": "required|string",
        "profile_picture": "required|string",
    },
    "update_fcm": {
        "device_token": "required"
    },
    "send_forgot_password_otp": {
        "email": "required|string",
    },
    "change_forgot_password": {
        "forgot_password_token": "required",
        "new_password": "required|string",
    }
}

export default rules;