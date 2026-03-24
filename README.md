# Pet Adoption Management — Backend API

A RESTful backend for managing pet adoptions, built with **Node.js**, **Express**, and **MongoDB**.

---

## Tech Stack

- Node.js + Express
- MongoDB + Mongoose
- JWT Authentication
- Nodemailer (email)
- Multer (file uploads)

---

## Getting Started

**1. Install dependencies**
```bash
npm install
```

**2. Set up environment variables**

Create a `.env` file in the root:
```env
PORT=5101
MONGO_URI=mongodb://localhost:27017/pet_adoption_management

API_KEY=your_api_key
KEY=your_encryption_key
IV=your_encryption_iv

JWT_ACCESS_SECRET=your_access_secret
JWT_REFRESH_SECRET=your_refresh_secret

EMAIL=your_email@gmail.com
PASSWORD=your_email_app_password

WEBSITE_URL=http://localhost:5173
```

**3. Create the first admin user**
```bash
node site.admin.js
```
Default credentials: `admin@petadoption.com` / `Admin@123`

**4. Start the server**
```bash
npm start
```

Server runs at: `http://localhost:5101`

---

## API Base URL

```
http://localhost:5101/api/v1
```

> All requests require the `API_KEY` header.

---

## API Routes

### User Auth — `/auth`
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/sign_up` | Register a new user |
| POST | `/auth/login` | User login |
| POST | `/auth/verify-email` | Verify email with token |
| POST | `/auth/resend-verification` | Resend verification email |
| POST | `/auth/forgot-password` | Send password reset email |
| POST | `/auth/reset-password` | Reset password |
| POST | `/auth/get_profile` | Get logged-in user profile 🔒 |
| POST | `/auth/update_profile` | Update user profile 🔒 |
| POST | `/auth/generate_access_token` | Refresh access token |

### Pets — `/pet`
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/pet/list` | List all pets |
| POST | `/pet/detail` | Get pet details |
| POST | `/pet/species` | List all species |
| POST | `/pet/breeds` | Get breeds by species |

### Adoption — `/adoption`
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/adoption/apply` | Apply for adoption 🔒 |
| POST | `/adoption/my_list` | My adoption requests 🔒 |

---

## Admin API Routes

> All admin routes require admin token 🔐

### Admin Auth — `/admin/auth`
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/admin/auth/login` | Admin login |
| POST | `/admin/auth/get_dashboard_data` | Dashboard stats |
| POST | `/admin/auth/forgot_password` | Send reset email |
| POST | `/admin/auth/change_forgot_password` | Reset password |
| POST | `/admin/auth/change_password` | Change password |
| POST | `/admin/auth/generate_access_token` | Refresh token |
| POST | `/admin/auth/logout` | Logout |

### Admin — User Management — `/admin/user`
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/admin/user/user_list` | List all users |
| POST | `/admin/user/update_user_status` | Activate / deactivate user |

### Admin — Pet Management — `/admin/pet_management`
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/admin/pet_management/create_species` | Create species |
| POST | `/admin/pet_management/update_species` | Update species |
| POST | `/admin/pet_management/delete_species` | Delete species |
| POST | `/admin/pet_management/list_species` | List species |
| POST | `/admin/pet_management/all_species` | All species (no pagination) |
| POST | `/admin/pet_management/create_breed` | Create breed |
| POST | `/admin/pet_management/update_breed` | Update breed |
| POST | `/admin/pet_management/delete_breed` | Delete breed |
| POST | `/admin/pet_management/list_breed` | List breeds |
| POST | `/admin/pet_management/detail_breed` | Breed detail |
| POST | `/admin/pet_management/by_species_breed` | Breeds by species |
| POST | `/admin/pet_management/create_pet` | Create pet (with image) |
| POST | `/admin/pet_management/update_pet` | Update pet (with image) |
| POST | `/admin/pet_management/delete_pet` | Delete pet |
| POST | `/admin/pet_management/list_pet` | List pets |
| POST | `/admin/pet_management/detail_pet` | Pet detail |

### Admin — Adoption — `/adoption/admin`
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/adoption/admin/list` | All adoption requests |
| POST | `/adoption/admin/update_status` | Approve / reject adoption |
| POST | `/adoption/admin/user_adoptions` | Adoptions by user |

---

## Project Structure

```
api/
├── config/         # DB connection, constants
├── middleware/      # API key, token, decryption checks
├── modules/
│   ├── schemas/    # Mongoose models (User, Pet, Breed, etc.)
│   └── v1/
│       ├── Admin/  # Admin routes & logic
│       ├── Auth/   # User auth
│       ├── Pet/    # Pet browsing
│       └── Adoption/
├── templates/      # Email templates
├── uploads/        # Uploaded pet images
├── utils/          # Helpers (JWT, email, notifications)
├── server.js       # App entry point
└── site.admin.js   # Admin seeder script
```

---

🔒 = Requires user token &nbsp;&nbsp; 🔐 = Requires admin token
