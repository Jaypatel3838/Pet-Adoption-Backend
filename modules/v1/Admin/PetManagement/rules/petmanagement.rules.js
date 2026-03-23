const rules = {
    "species_create": {
        "name": "required|string"
    },
    "species_update": {
        "species_id": "required",
        "name": "required|string"
    },
    "species_id": {
        "species_id": "required"
    },
    "breed_create": {
        "name": "required|string",
        "species": "required"
    },
    "breed_update": {
        "breed_id": "required",
        "name": "required|string"
    },
    "breed_id": {
        "breed_id": "required"
    },
    "pet_create": {
        "name": "required|string",
        "gender": "required|in:male,female",
        "age": "required|numeric",
        "species": "required",
        "breed": "required",
        "status": "in:available,adopted,pending"
    },
    "pet_update": {
        "pet_id": "required",
        "name": "required|string",
        "gender": "required|in:male,female",
        "age": "required|numeric",
        "species": "required",
        "breed": "required"
    },
    "pet_id": {
        "pet_id": "required"
    },
    "pagination": {
        "page": "numeric",
        "per_page": "numeric"
    }
};

export default rules;
