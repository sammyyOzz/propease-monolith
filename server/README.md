# 🏠 PropEase Server

A modular, scalable, and secure **Property Management API** built with **Node.js**, **Express**, and **TypeScript**.

---

## 🚀 Overview

PropEase Server provides the backend API for the PropEase property management platform. It handles property listings, user authentication, image management via Cloudinary, and tenant operations with a focus on security, performance, and maintainability.

---

## 🧠 Architectural Decisions

### 1. 🧩 Modular Structure

The project follows a modular architecture where each feature groups related files:

```bash
src/
├── modules/
│   ├── auth/               # Authentication module
│   ├── properties/         # Property management module
│   └── users/              # User management module
├── middleware/             # Express middleware
├── services/               # Shared services (Cloudinary, etc.)
├── utils/                  # Utility functions
├── config/                 # Configuration files
├── routes/                 # Route registration
├── app.ts                  # Express app setup
└── index.ts                # Server entry point
```

### 2. ⚙️ Separation of Concerns

- **`app.ts`** – Express app initialization, middleware, and route registration
- **`index.ts`** – Server startup and external service connections (MongoDB, Redis)

### 3. 💪 TypeScript for Reliability

Full TypeScript implementation ensures:
- Static type checking
- Better IDE support
- Self-documenting code
- Reduced runtime errors

### 4. 🧰 Middleware Layer

- **Authentication (`auth.middleware`)** – JWT token verification
- **RBAC (`rbac.middleware`)** – Role-based access control
- **Validation (`validation.middleware`)** – Joi request validation
- **Error Handling (`error.middleware`)** – Consistent error responses
- **Rate Limiting (`rate-limiter.middleware`)** – API abuse protection
- **Security (`helmet`)** – Security headers
- **CORS** – Cross-origin resource sharing

### 5. ⚡ Caching with Redis

Redis caches frequently accessed data:
- User sessions
- Property listings
- Reduces database load and improves response times

### 6. 🖼️ Cloudinary Integration

Property images are uploaded and managed via Cloudinary:
- Image upload handling
- Multiple image support per property
- Automatic image optimization

---

## 🛠️ Tech Stack

| Category       | Technology            |
|----------------|----------------------|
| Language       | TypeScript           |
| Framework      | Express.js           |
| Database       | MongoDB (Mongoose)   |
| Caching        | Redis                |
| Validation     | Joi                  |
| Authentication | JWT (jsonwebtoken)   |
| Image Storage  | Cloudinary           |
| Logging        | Winston              |
| Documentation  | Swagger              |

---

## 📁 Module Structure

Each module follows a consistent pattern:

```
modules/[feature]/
├── [feature].controller.ts    # Request/response handling
├── [feature].service.ts       # Business logic
├── [feature].repository.ts    # Database operations
├── [feature].model.ts         # Mongoose schema
├── [feature].routes.ts        # Route definitions
├── [feature].validation.ts    # Joi validation schemas
└── [feature].types.ts         # TypeScript interfaces
```

---

## 🔒 Security Features

- **Password Hashing** – bcrypt for secure password storage
- **JWT Authentication** – Access and refresh token system
- **Role-Based Access Control** – Admin and user permissions
- **Rate Limiting** – Prevent API abuse
- **Helmet** – Security headers protection
- **Input Validation** – Joi schemas prevent injection attacks
- **CORS** – Configured cross-origin policies

---

## ✨ Key Features

- ✅ User authentication (signup, login, refresh, logout)
- 🏠 Property CRUD operations
- 🖼️ Image upload and management via Cloudinary
- 👥 User profile management
- 🔍 Property search and filtering
- 📄 Swagger API documentation
- 🚨 Centralized error handling
- ⚡ Redis caching layer

---

## 🚀 Getting Started

### Prerequisites

- Node.js 22.x
- MongoDB running locally or cloud instance
- Redis server running

### Installation

```bash
# Install dependencies
yarn install

# Or with npm
npm install
```

### Environment Configuration

Create a `.env` file:

```bash
PORT=5000
MONGODB_URL=mongodb://localhost:27017/propease
HOST=localhost
NODE_ENV=development

# JWT Configuration
JWT_SECRET=your_super_secret_key
JWT_ACCESS_EXPIRATION=30m
JWT_REFRESH_EXPIRATION=7d

# Redis Configuration
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### Running the Server

```bash
# Development mode with hot reload
yarn dev

# Build for production
yarn build

# Run production build
yarn start
```

---

## 📚 API Documentation

Swagger documentation is available at:

```
GET /api-docs
```

---

## 🧪 Testing

```bash
# Run tests
yarn test

# Lint code
yarn lint

# Fix linting issues
yarn lint:fix

# Format code
yarn format
```

---

## 🧭 Future Improvements

- Add comprehensive unit and integration tests (Jest)
- Implement CI/CD pipeline
- Add audit logging for compliance
- Property analytics and reporting
- Tenant payment tracking
- Notification system (email/SMS)

---

## 📄 License

Private – All rights reserved.

---

## 👨‍💻 Author

**Samuel Oziegbe** – Fullstack Developer  
📧 [sammyoziegbe@gmail.com](mailto:sammyoziegbe@gmail.com)
