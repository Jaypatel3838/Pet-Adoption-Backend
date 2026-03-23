const rules = {
    "login": {
        "email": "required|string",
        "password": "required|string",
    },
    "user_id": {
        "user_id": "required",
    },
    "growth_chart": {
        "chart_type": "required|string|in:users,posts,groups",
        "period": "required|string|in:daily,weekly,monthly,yearly",
        "start_date": "date",
        "end_date": "date",
    }
}

export default rules;