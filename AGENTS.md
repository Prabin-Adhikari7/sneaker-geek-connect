# AGENTS.md - Development Guide

## Build/Lint/Test Commands
- **Frontend**: `cd frontend && npm start` (dev), `npm run build` (production), `npm test` (single test)
- **Backend**: `cd backend && npm run server` (dev), `npm start` (production), `npm test` (single test)
- **Full stack dev**: `cd backend && npm run dev` (runs both frontend/backend)
- **Database**: `cd backend && npm run db:setup && npm run db:seed`

## Architecture
- **Structure**: Monorepo with `frontend/` (React) and `backend/` (Express.js) directories
- **Frontend**: React 18, Chakra UI, React Router v6, Context API + useReducer for state management
- **Backend**: Express.js, MySQL with Sequelize/Prisma, JWT auth, Razorpay payments, Cloudinary uploads
- **Database**: MySQL with user accounts, products, cart, wishlist, orders, addresses, reviews
- **Key APIs**: `/api/auth`, `/api/products`, `/api/cart`, `/api/addresses`, `/api/orders`

## Code Style Guidelines
- **Imports**: Use ES6 modules, import React hooks from custom utils, group imports (React, external libs, internal)
- **Components**: PascalCase naming, function declarations, destructure props/context at top
- **Services**: Named exports for API functions, consistent error handling with try/catch
- **State**: Use Context API + useReducer pattern, dispatch actions with type/payload structure
- **Error Handling**: Console.error + user-friendly messages, handle 401 errors gracefully
- **Formatting**: camelCase variables, destructuring, template literals for strings
- **Files**: Services in `/Services/`, Components in `/Components/`, Context in `/Context/`
