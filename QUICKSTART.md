# Quick Start Guide

## Running the Application

### Step 1: Start MongoDB
Make sure MongoDB is running on your system:
```bash
mongod
```

### Step 2: Start Backend Server
```bash
cd backend
npm install  # First time only
npm start
```
Backend will run on: `http://localhost:5000`

### Step 3: Start Frontend Server
In a new terminal:
```bash
cd frontend
npm install  # First time only
npm start
```
Frontend will run on: `http://localhost:4200`

## Accessing the Application

1. Open browser: `http://localhost:4200`
2. You'll be redirected to login page
3. Register a new account or login

## Test Credentials (After Registration)

Create an account with any email/password combination.

## Sample Data to Add

### Add Book Categories (Admin Only)
1. Login as admin
2. Go to "Manage Categories"
3. Add categories like:
   - Fiction
   - Non-Fiction
   - Science
   - History
   - Technology

### Add Books (Admin Only)
1. Login as admin
2. Go to "Manage Books"
3. Add books with details like:
   - Title: "The Great Gatsby"
   - Author: "F. Scott Fitzgerald"
   - Category: Fiction
   - Total Copies: 5
   - Location: Shelf A-1

## User Workflow

1. **Register** → Create account
2. **Browse Books** → View available books
3. **Borrow Book** → Select due date (default 14 days)
4. **View My Borrows** → Track borrowed books
5. **Return Book** → Return when done
6. **Check Fine** → Pay if overdue

## Admin Workflow

1. **Dashboard** → View statistics
2. **Manage Books** → Add/Edit/Delete books
3. **Manage Categories** → Organize book categories
4. **Manage Users** → Monitor and deactivate users
5. **View Borrowing Records** → Track all transactions
6. **Manage Fines** → Collect overdue payments

## Important Notes

- Each user gets a unique Member ID upon registration
- Fine is ₹10 per day for overdue books
- Default borrow period is 14 days
- Admins can deactivate user accounts
- Only one admin account needed initially

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Can't connect to MongoDB | Make sure `mongod` is running |
| Backend not responding | Check if server is on port 5000 |
| Frontend not loading | Check if Angular server is running on 4200 |
| Login fails | Verify email/password and check browser console |
| Can't add books | Ensure you're logged in as admin |

## Next Steps

- Customize the UI with your branding
- Add email notifications
- Implement book reservations
- Add advanced reporting
- Deploy to production

Happy coding! 🚀
