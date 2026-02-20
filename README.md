# CampusMart - Student Marketplace 🎓

A full-stack MERN marketplace application where college students can buy and sell used items like books, gadgets, furniture, and more.

## Features ✨

- **User Authentication**: Secure signup/login with JWT tokens
- **Item Listings**: Post items for sale with images, descriptions, and prices
- **Search & Filter**: Find items by category, search terms
- **Dashboard**: Manage your own listings (edit/delete)
- **Item Details**: View full item information with seller contact
- **Responsive Design**: Works on desktop, tablet, and mobile devices

## Tech Stack 🛠️

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT for authentication
- Multer for image uploads
- bcryptjs for password hashing

### Frontend
- React 18
- Vite
- React Router DOM
- Bootstrap 5
- React Bootstrap
- Axios

## Installation & Setup 🚀

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (running locally or connection URI)
- npm or yarn

### Backend Setup

1. Navigate to the server directory:
```bash
cd server
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the server directory (already created, update if needed):
```
MONGODB_URI=mongodb://localhost:27017/campusmart
JWT_SECRET=your-secret-key-change-this-in-production
PORT=5000
```

4. Start the server:
```bash
npm run dev
```

The server will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the client directory:
```bash
cd client
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The app will run on `http://localhost:5173`

## Usage 📖

1. **Sign Up**: Create a new account with your details
2. **Login**: Access your account
3. **Browse Items**: View all available items on the home page
4. **Search & Filter**: Use the search bar and category filter
5. **Add Item**: Click "Sell Item" to list a new item
6. **Manage Items**: Go to "My Items" to edit or delete your listings
7. **View Details**: Click on any item to see full details and contact the seller

## API Endpoints 🔌

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile (protected)

### Items
- `GET /api/items` - Get all items (with optional filters)
- `GET /api/items/:id` - Get item by ID
- `GET /api/items/user/:userId` - Get items by user
- `POST /api/items` - Create new item (protected)
- `PUT /api/items/:id` - Update item (protected, owner only)
- `DELETE /api/items/:id` - Delete item (protected, owner only)

## Project Structure 📁

```
Student_Marketplace/
├── server/
│   ├── models/
│   │   ├── User.js
│   │   └── Item.js
│   ├── routes/
│   │   ├── auth.js
│   │   └── items.js
│   ├── middleware/
│   │   └── auth.js
│   ├── uploads/ (created automatically)
│   ├── server.js
│   ├── package.json
│   └── .env
└── client/
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.jsx
    │   │   └── Footer.jsx
    │   ├── pages/
    │   │   ├── Home.jsx
    │   │   ├── Login.jsx
    │   │   ├── Signup.jsx
    │   │   ├── Dashboard.jsx
    │   │   ├── AddItem.jsx
    │   │   ├── ItemDetail.jsx
    │   │   └── Profile.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── api/
    │   │   └── axios.js
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── App.css
    ├── index.html
    ├── package.json
    └── vite.config.js
```

## Screenshots 📸

(Screenshots will be available after running the application)

## Future Enhancements 🔮

- Wishlist functionality
- Real-time chat between buyers and sellers
- Payment integration
- User ratings and reviews
- Advanced search with price range filters
- Email notifications
- Admin panel

## License 📄

MIT License

## Author ✍️

Created for student marketplace needs
