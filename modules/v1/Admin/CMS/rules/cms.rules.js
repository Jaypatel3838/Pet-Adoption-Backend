const rules = {
    "login": {
        "email": "required|string",
        "password": "required|string",
    },
    "add_consultant": {
        "full_name": "required",
        "email": "required",
        "password": "required",
        "country_code": "required",
        "phone_number": "required",
        "expertise": "required",
        "availability": "required",
    },
    "edit_consultant": {
        "consultant_id": "required",
        "full_name": "required",
        "email": "required",
        "password": "required",
        "country_code": "required",
        "phone_number": "required",
        "expertise": "required",
        "availability": "required",
    },
    "month_data": {
        "start_date": "required",
        "end_date": "required",
    },
    "status": {
        "booking_id": "required",
        "status": "required",
    },
    "add_content": {
        "title": "required",
        "content": "required",
    },
    
}

export default rules;