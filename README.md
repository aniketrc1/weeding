# Wedding Guest App

A full-stack web application for managing wedding guest RSVPs and attendance tracking.

## Project Overview

This application provides a user-friendly platform for wedding guests to:

- Register and log in securely
- RSVP for the wedding
- Manage their guest information
- Admin dashboard for event coordinators to track responses

## Tech Stack

### Backend

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB with Mongoose
- **Authentication:** JWT (JSON Web Tokens)
- **Security:** bcryptjs for password hashing, CORS for cross-origin requests

### Frontend

- **Framework:** React 19
- **Build Tool:** Vite
- **Routing:** React Router DOM
- **HTTP Client:** Axios (for API calls)

## Project Structure

```
wedding-guest-app/
├── backend/
│   ├── server.js                 # Express server entry point
│   ├── package.json
│   ├── middleware/
│   │   └── auth.js              # JWT authentication middleware
│   ├── models/
│   │   ├── User.js              # User schema
│   │   └── Guest.js             # Guest schema
│   └── routes/
│       ├── auth.js              # Authentication routes
│       ├── guests.js            # Guest management routes
│       └── admin.js             # Admin dashboard routes
└── frontend/
    ├── src/
    │   ├── main.jsx             # React entry point
    │   ├── App.jsx              # Main App component
    │   ├── api.js               # API client setup
    │   ├── index.css            # Global styles
    │   ├── context/
    │   │   └── AuthContext.jsx  # Authentication context
    │   └── pages/
    │       ├── Login.jsx
    │       ├── Register.jsx
    │       ├── UserPage.jsx
    │       └── AdminDashboard.jsx
    ├── package.json
    └── vite.config.js
```

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- MongoDB instance (local or Atlas)

### Installation

1. **Clone the repository**

```bash
git clone https://github.com/aniketrc1/wedding-guest-app.git
cd wedding-guest-app
```

2. **Backend Setup**

```bash
cd backend
npm install
```

3. **Frontend Setup**

```bash
cd ../frontend
npm install
```

### Running the Application

#### Backend

```bash
cd backend
npm start
```

The server will run on `http://localhost:3000` (or your configured port)

#### Frontend

```bash
cd frontend
npm run dev
```

The frontend will run on `http://localhost:5173` (Vite default)

### Environment Variables

Create a `.env` file in the backend directory:

```
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
PORT=3000
```

## Features

- ✅ User Authentication (Register/Login)
- ✅ Guest RSVP Management
- ✅ Admin Dashboard for response tracking
- ✅ JWT-based security
- ✅ Password encryption with bcryptjs
- ✅ Responsive UI with React

## Available Scripts

### Backend

- `npm start` - Start the server
- `npm run dev` - Run the server with nodemon (if configured)

### Frontend

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run lint` - Run ESLint
- `npm run preview` - Preview production build

## Contributing

Feel free to fork and submit pull requests for any improvements.

## License

ISC

---

**Created:** April 2026
