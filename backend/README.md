# Sneaker-Connect Backend

A comprehensive Express.js backend for the Sneaker-Connect e-commerce application with MySQL database integration.

## 🚀 Features

- **Authentication & Authorization**: JWT-based authentication with role-based access control
- **Product Management**: CRUD operations for products with search, filtering, and pagination
- **Shopping Cart**: Add, update, remove items with stock validation
- **Wishlist**: Add/remove products to wishlist
- **Order Management**: Complete order lifecycle with status tracking
- **Payment Integration**: Razorpay payment gateway integration
- **User Management**: Profile management, address management
- **Database**: MySQL with Sequelize ORM
- **Security**: Input validation, rate limiting, CORS, Helmet
- **Error Handling**: Comprehensive error handling and logging

## 🛠️ Tech Stack

- **Runtime**: Node.js (v18+)
- **Framework**: Express.js
- **Database**: MySQL
- **ORM**: Sequelize
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcryptjs
- **Validation**: express-validator
- **Payment**: Razorpay
- **Security**: Helmet, CORS, Rate Limiting
- **File Upload**: Multer
- **Email**: Nodemailer
- **Cloud Storage**: Cloudinary

## 📋 Prerequisites

- Node.js (v18 or higher)
- MySQL (v8.0 or higher)
- MySQL Workbench (for database management)

## 🚀 Installation & Setup

### 1. Clone the Repository

```bash
cd Slate-Store-development/backend
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Configuration

1. Copy the environment example file:
```bash
cp env.example .env
```

2. Update the `.env` file with your configuration:
```env
# Server Configuration
PORT=5000
NODE_ENV=development

# MySQL Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your-mysql-password
DB_NAME=sneaker_connect
DB_DIALECT=mysql

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d

# Cloudinary Configuration (for image uploads)
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Email Configuration (for password reset, etc.)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# Razorpay Configuration (for payments)
RAZORPAY_KEY_ID=your-razorpay-key-id
RAZORPAY_KEY_SECRET=your-razorpay-secret

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# CORS Configuration
FRONTEND_URL=http://localhost:3000
```

### 4. Database Setup

1. **Create MySQL Database**:
   - Open MySQL Workbench
   - Create a new database named `sneaker_connect`
   - Or use command line:
   ```sql
   CREATE DATABASE sneaker_connect;
   ```

2. **Setup Database Tables**:
   ```bash
   npm run db:setup
   ```

3. **Seed Sample Data** (Optional):
   ```bash
   npm run db:seed
   ```

### 5. Start the Server

```bash
# Development mode
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:5000`

## 📊 Database Schema

### Tables Created:

1. **users** - User accounts and profiles
2. **products** - Product catalog with detailed information
3. **cart** - Shopping cart items
4. **orders** - Order management with status tracking
5. **wishlist** - User wishlist items

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile
- `PUT /api/auth/change-password` - Change password
- `POST /api/auth/logout` - Logout

### Products
- `GET /api/products` - Get all products with filtering
- `GET /api/products/:id` - Get single product
- `GET /api/products/featured` - Get featured products
- `GET /api/products/new-arrivals` - Get new arrivals
- `GET /api/products/sale` - Get sale products
- `GET /api/products/category/:category` - Get products by category
- `GET /api/products/brand/:brand` - Get products by brand
- `GET /api/products/brands` - Get all brands
- `GET /api/products/categories` - Get all categories

### Cart
- `GET /api/cart` - Get user cart
- `POST /api/cart` - Add item to cart
- `PUT /api/cart/:id` - Update cart item
- `DELETE /api/cart/:id` - Remove item from cart
- `DELETE /api/cart` - Clear cart
- `GET /api/cart/count` - Get cart count

### Wishlist
- `GET /api/wishlist` - Get user wishlist
- `POST /api/wishlist` - Add item to wishlist
- `DELETE /api/wishlist/:id` - Remove item from wishlist
- `GET /api/wishlist/check/:productId` - Check if product in wishlist
- `GET /api/wishlist/count` - Get wishlist count

### Orders
- `GET /api/orders` - Get user orders
- `GET /api/orders/:id` - Get single order
- `POST /api/orders` - Create new order
- `PUT /api/orders/:id/status` - Update order status (Admin)
- `PUT /api/orders/:id/cancel` - Cancel order
- `GET /api/orders/number/:orderNumber` - Get order by number

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile
- `POST /api/users/addresses` - Add address
- `PUT /api/users/addresses/:index` - Update address
- `DELETE /api/users/addresses/:index` - Delete address
- `GET /api/users` - Get all users (Admin)
- `GET /api/users/:id` - Get user by ID (Admin)

### Payments
- `POST /api/payments/create-order` - Create Razorpay order
- `POST /api/payments/verify` - Verify payment signature
- `GET /api/payments/:paymentId` - Get payment details
- `GET /api/payments/key` - Get Razorpay key

## 🔐 Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## 📝 Sample API Requests

### Register User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "password": "password123",
    "phone": "9876543210"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Get Products
```bash
curl -X GET "http://localhost:5000/api/products?page=1&limit=10&category=men"
```

### Add to Cart
```bash
curl -X POST http://localhost:5000/api/cart \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your-token>" \
  -d '{
    "productId": 1,
    "quantity": 2,
    "size": "8",
    "color": "Black"
  }'
```

## 🧪 Testing

```bash
# Run tests
npm test
```

## 📦 Scripts

- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm test` - Run tests
- `npm run db:setup` - Setup database tables
- `npm run db:seed` - Seed sample data

## 🔧 Configuration

### Database Configuration
The database configuration is in `database/config.js`. You can modify:
- Connection pool settings
- Logging options
- Character set and collation

### Security Settings
- Rate limiting: Configure in `server.js`
- CORS: Configure allowed origins in `server.js`
- JWT: Configure expiration in `.env`

## 🚨 Error Handling

The API includes comprehensive error handling:
- Validation errors
- Database errors
- Authentication errors
- Payment errors
- File upload errors

All errors return consistent JSON responses with appropriate HTTP status codes.

## 📈 Performance

- Database connection pooling
- Response compression
- Rate limiting
- Efficient queries with Sequelize
- Image optimization with Cloudinary

## 🔒 Security Features

- JWT authentication
- Password hashing with bcrypt
- Input validation and sanitization
- CORS protection
- Helmet security headers
- Rate limiting
- SQL injection prevention (Sequelize)

## 📞 Support

For support and questions:
- Check the API documentation
- Review error logs
- Test with sample data
- Verify database connection

## 📄 License

This project is licensed under the MIT License.

---

**Happy Coding! 🎉** 