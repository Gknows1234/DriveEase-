# DriveEase Smart Vehicle Rental Platform

DriveEase is a comprehensive, full-stack web application designed for managing vehicle rentals. It features a robust dynamic pricing engine, real-time availability tracking, vehicle maintenance logs, role-based access control, and seamless payment integration.

## 🚀 Features

### Frontend (Client)
- **Modern User Interface**: Built with React 19, TypeScript, and Vite.
- **Responsive Design**: Styled with Tailwind CSS v4 and animated using Framer Motion.
- **Component Library**: Accessible UI components powered by Radix UI.
- **State Management**: Fast and lightweight state management using Zustand.
- **Form Handling**: Client-side validation using React Hook Form and Zod.
- **Interactive Dashboards**: Real-time charts powered by Recharts.
- **Real-time Updates**: Socket.io-client for live notifications.
- **Dark/Light Mode**: Full theme support for user preference.
- **Payment Integration**: Secure checkout using Stripe Elements.

### Backend (Server)
- **RESTful API**: Built with Node.js and Express.
- **Database**: MongoDB with Mongoose ODM.
- **Authentication & Authorization**: Secure JWT-based authentication with role-based access control (Superadmin, Manager, Staff, Customer).
- **Dynamic Pricing Engine**: Automated pricing calculations based on holidays, weekends, and real-time vehicle demand/availability.
- **Booking & Reservations**: Comprehensive booking flow with conflict resolution and status tracking.
- **Fleet Maintenance**: Tracking of vehicle maintenance logs and automated status updates.
- **Email Notifications**: Integration with Nodemailer for sending booking confirmations and receipts.
- **PDF Generation**: Automated PDF invoice/receipt generation using PDFKit.
- **Real-time WebSockets**: Socket.io for instant updates across clients.
- **Security**: Rate limiting, Helmet, and CORS configured out of the box.

## 🛠️ Tech Stack

**Frontend**: React, TypeScript, Vite, Tailwind CSS, Zustand, Radix UI, Framer Motion, Recharts
**Backend**: Node.js, Express, MongoDB, Mongoose, JWT, Socket.io, PDFKit, Nodemailer
**Payment Gateway**: Stripe

## 📦 Prerequisites

Before you begin, ensure you have the following installed:
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [MongoDB](https://www.mongodb.com/) (Local or Atlas)
- [Git](https://git-scm.com/)

## ⚙️ Installation & Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd driveease
   ```

2. **Backend Setup**
   ```bash
   cd server
   npm install
   ```
   Create a `.env` file in the `server` directory (see Environment Variables below).
   Start the backend server:
   ```bash
   npm run dev
   ```

3. **Frontend Setup**
   ```bash
   cd client
   npm install
   ```
   Start the development server:
   ```bash
   npm run dev
   ```

## 🔐 Environment Variables

You need to set up the following environment variables in your `server/.env` file:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/driveease
JWT_SECRET=your_jwt_secret_here
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173

# Stripe Payment Keys
STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key_here
STRIPE_SECRET_KEY=your_stripe_secret_key_here

# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_smtp_user_here
SMTP_PASS=your_smtp_password_here
```

## 📂 Project Structure

```
driveease/
├── client/                 # Frontend React Application
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── layouts/        # Page layouts (e.g., DashboardLayout)
│   │   ├── pages/          # Application views
│   │   ├── services/       # API clients and WebSocket services
│   │   ├── store/          # Zustand state stores
│   │   └── index.css       # Tailwind entry and global styles
│   └── vite.config.ts      # Vite configuration
│
└── server/                 # Backend Express Application
    ├── src/
    │   ├── controllers/    # Request handlers (auth, admin, maintenance, etc.)
    │   ├── middleware/     # Custom middleware (auth, rateLimiter, validate)
    │   ├── models/         # Mongoose schemas (User, Vehicle, Booking, Payment, etc.)
    │   ├── routes/         # Express routers
    │   ├── services/       # Business logic (pricing, email, etc.)
    │   └── index.js        # Server entry point
    └── .env                # Environment configurations
```

## 📝 License

This project is licensed under the MIT License.
