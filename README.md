# Library Management System - MEAN Stack

A complete library management system built with the MEAN stack (MongoDB, Express, Angular, Node.js) featuring separate admin and user panels.

## Features

### 👥 User Panel
- **Browse Books**: View all available books with filters and search
- **Book Categories**: Filter books by category
- **Borrow Books**: Issue books with configurable due dates
- **View Borrow History**: Track borrowed and returned books
- **Check Status**: Monitor book status (borrowed, returned, overdue)
- **User Profile**: Manage personal information and view member ID
- **Overdue Tracking**: View overdue books and fines

### 🔧 Admin Panel
- **Dashboard**: Overview of system statistics
  - Total books in library
  - Total registered users
  - Active borrow records
  - Overdue records
- **Manage Books**: Add, edit, delete books with complete details
- **Manage Categories**: Create and manage book categories
- **Manage Users**: View all users and deactivate accounts
- **View Borrowing Records**: Track all borrow transactions
  - Filter by status (borrowed, returned, overdue)
  - Manage fine payments
- **User Management**: Deactivate users for policy violations

## Project Structure

```
library-management/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Book.js
│   │   ├── BorrowRecord.js
│   │   └── Category.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── bookController.js
│   │   ├── borrowController.js
│   │   └── categoryController.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── bookRoutes.js
│   │   ├── borrowRoutes.js
│   │   └── categoryRoutes.js
│   ├── middleware/
│   │   └── auth.js
│   ├── .env
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── services/
│   │   │   │   ├── auth.service.ts
│   │   │   │   ├── book.service.ts
│   │   │   │   ├── borrow.service.ts
│   │   │   │   └── category.service.ts
│   │   │   ├── components/
│   │   │   │   ├── login.component.ts
│   │   │   │   ├── register.component.ts
│   │   │   │   └── navbar.component.ts
│   │   │   ├── user/
│   │   │   │   ├── user-books.component.ts
│   │   │   │   ├── user-borrows.component.ts
│   │   │   │   └── user-profile.component.ts
│   │   │   ├── admin/
│   │   │   │   ├── admin-dashboard.component.ts
│   │   │   │   ├── admin-books.component.ts
│   │   │   │   ├── admin-users.component.ts
│   │   │   │   ├── admin-borrows.component.ts
│   │   │   │   └── admin-categories.component.ts
│   │   │   ├── guards/
│   │   │   │   └── auth.guard.ts
│   │   │   ├── app-routing.module.ts
│   │   │   ├── app.module.ts
│   │   │   └── app.component.ts
│   │   ├── index.html
│   │   ├── main.ts
│   │   └── styles.css
│   ├── angular.json
│   ├── tsconfig.json
│   ├── package.json
│   └── .gitignore
```

## Prerequisites

- **Node.js** (v14 or higher)
- **MongoDB** (running locally or Atlas connection string)
- **npm** or **yarn**

## Installation

### 1. Backend Setup

```bash
cd backend
npm install
```

**Configure Environment Variables** (.env):
```
MONGODB_URI=mongodb://localhost:27017/library-management
JWT_SECRET=your_secret_key_change_this_in_production
JWT_EXPIRE=7d
PORT=5000
NODE_ENV=development
```

**Start MongoDB**:
```bash
mongod
```

**Run Backend Server**:
```bash
npm start
# Or for development with auto-reload
npm run dev
```

Backend will run on `http://localhost:5000`

### 2. Frontend Setup

```bash
cd frontend
npm install
```

**Start Angular Development Server**:
```bash
npm start
```

Frontend will run on `http://localhost:4200`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile

### Books
- `GET /api/books` - Get all books (public)
- `GET /api/books/:id` - Get book details (public)
- `POST /api/books` - Add book (admin only)
- `PUT /api/books/:id` - Update book (admin only)
- `DELETE /api/books/:id` - Delete book (admin only)

### Categories
- `GET /api/categories` - Get all categories (public)
- `POST /api/categories` - Add category (admin only)
- `PUT /api/categories/:id` - Update category (admin only)
- `DELETE /api/categories/:id` - Delete category (admin only)

### Borrowing
- `POST /api/borrow/borrow` - Borrow book
- `POST /api/borrow/return` - Return book
- `GET /api/borrow/my-records` - Get user's borrow records
- `GET /api/borrow` - Get all borrow records (admin only)
- `POST /api/borrow/pay-fine` - Pay fine (admin only)
- `GET /api/borrow/dashboard/stats` - Get dashboard stats (admin only)

### Users (Admin)
- `GET /api/auth/users` - Get all users
- `PUT /api/auth/users/:id/deactivate` - Deactivate user

## Default Admin Account

To create an admin account, use the register endpoint with:
```json
{
  "name": "Admin",
  "email": "admin@example.com",
  "phone": "1234567890",
  "password": "admin123",
  "role": "admin"
}
```

Or manually set the role to "admin" in MongoDB after user registration.

## Database Models

### User Schema
- name, email, phone, password
- role (user/admin)
- memberId (auto-generated)
- totalBooksIssued
- isActive

### Book Schema
- title, author, isbn
- category (reference)
- publisher, publicationYear
- totalCopies, availableCopies
- description, location

### BorrowRecord Schema
- user (reference)
- book (reference)
- borrowDate, dueDate, returnDate
- status (borrowed/returned/overdue)
- fine, finePaid

### Category Schema
- name, description
- isActive

## Features Implemented

✅ User Authentication & Authorization
✅ JWT-based token authentication
✅ Role-based access control (Admin/User)
✅ Book browsing and search
✅ Category filtering
✅ Book borrowing system
✅ Return book functionality
✅ Fine calculation for overdue books
✅ User profile management
✅ Admin dashboard with statistics
✅ Book management (CRUD)
✅ Category management (CRUD)
✅ User management (view, deactivate)
✅ Borrow record tracking
✅ Fine payment management
✅ Responsive Bootstrap UI
✅ Form validation

## Security Features

- Password hashing with bcryptjs
- JWT authentication tokens
- Role-based authorization guards
- Input validation
- CORS protection
- Protected API endpoints

## Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running: `mongod`
- Check connection string in `.env`
- Verify MongoDB port (default: 27017)

### CORS Issues
- Frontend and backend are pre-configured for development
- Update CORS settings in `server.js` if needed

### Port Already in Use
- Backend: Change `PORT` in `.env`
- Frontend: Use `ng serve --port 4300`

## Future Enhancements

- Email notifications for due/overdue books
- Book reservation system
- Book ratings and reviews
- Advanced search filters
- PDF report generation
- SMS notifications
- Multi-language support
- Dark mode UI
- Mobile app

## Technologies Used

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose ODM
- JSON Web Tokens (JWT)
- bcryptjs

### Frontend
- Angular 15+
- Bootstrap 5
- RxJS
- TypeScript
- Reactive Forms

## License

MIT

## Author

Created for Library Management System Mini Project

## Support

For issues and questions, please refer to the documentation or contact support.

---

**Happy Learning!** 📚
