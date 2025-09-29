# Slate Store - Frontend

A React-based e-commerce frontend with hybrid data source support.

## 🚀 Features

- **Hybrid Data Sources**: Switch between MirageJS mock data and real backend API
- **Responsive Design**: Built with Chakra UI and Tailwind CSS
- **Authentication**: User registration and login
- **Product Management**: Browse, search, and filter products
- **Cart & Wishlist**: Add/remove items with persistent storage
- **Checkout Process**: Complete order flow

## 🔧 Setup

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation
```bash
npm install
```

## 📡 Data Source Configuration

This project supports two data sources that can be switched easily:

### 1. MirageJS Mock Data (Default)
- **Use for**: Development, testing, demos
- **Data**: Static mock data in `/src/backend/db/`
- **No backend required**

### 2. Real Backend API
- **Use for**: Production, real data
- **Data**: MySQL database via Express.js backend
- **Requires**: Backend server running on `http://localhost:5000`

## 🔄 Switching Between Data Sources

### To Use MirageJS Mock Data (Default)
```bash
# In .env file
REACT_APP_USE_MOCK=true
```

### To Use Real Backend API
```bash
# In .env file
REACT_APP_USE_MOCK=false
```

**Note**: When using real backend, ensure the backend server is running on `http://localhost:5000`

## 🏃‍♂️ Running the Application

### Start Development Server
```bash
npm start
```

The app will run on `http://localhost:3000`

### Console Indicators
- 🔧 **MirageJS Mode**: "Using MirageJS mock data"
- 🚀 **Backend Mode**: "Using real backend API"

## 📁 Project Structure

```
src/
├── Components/          # Reusable UI components
├── Context/            # React context providers
├── Pages/              # Page components
├── Services/           # API service functions
├── Utils/              # Utility functions
├── backend/            # MirageJS mock server
│   ├── controllers/    # Mock API handlers
│   └── db/            # Mock data
└── server.js          # MirageJS server configuration
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get single product

### Cart
- `GET /api/cart` - Get user cart
- `POST /api/cart` - Add item to cart
- `PUT /api/cart/:id` - Update cart item
- `DELETE /api/cart/:id` - Remove from cart

### Wishlist
- `GET /api/wishlist` - Get user wishlist
- `POST /api/wishlist` - Add to wishlist
- `DELETE /api/wishlist/:id` - Remove from wishlist

## 🛠️ Development

### Adding New Features
1. Update mock data in `/src/backend/db/` for MirageJS
2. Update backend API for real data
3. Update service functions to handle both formats
4. Test with both data sources

### Environment Variables
- `REACT_APP_USE_MOCK`: Control data source (true/false)
- `REACT_APP_BACKEND_URL`: Backend API URL
- `REACT_APP_JWT_SECRET`: JWT secret for MirageJS

## 🧪 Testing

### Test with Mock Data
1. Set `REACT_APP_USE_MOCK=true`
2. Start frontend: `npm start`
3. Test all features with mock data

### Test with Real Backend
1. Set `REACT_APP_USE_MOCK=false`
2. Start backend server on port 5000
3. Start frontend: `npm start`
4. Test all features with real data

## 🚨 Troubleshooting

### Common Issues
1. **API calls failing**: Check if backend is running when using real API
2. **Mock data not loading**: Ensure MirageJS is enabled
3. **Authentication issues**: Check token format differences between mock/real

### Debug Mode
Check browser console for data source indicators and API call logs.

## 📝 License

This project is part of the Slate Store e-commerce platform.
