***

# Expense Tracker Backend

This is the backend API server for the Expense Tracker application.  
Provides a RESTful API for managing transactions: create, read, update, delete, filter, and summary.

***

## 🚀 Features

- Add, edit, delete transactions
- Filter transactions by type, category, and date range
- Calculates total income, expense, and current balance
- Provides summary statistics (with breakdown by category)
- **Prevents overdrafting:** You cannot add or edit an expense that results in a negative balance
- All data is persisted in MongoDB
- All input is validated using Zod and Mongoose
- Friendly error messages and validation for all endpoints

***

## 🛠️ Setup Instructions

### 1. **Clone the repository**

```bash
git clone https://github.com/swami-hai-ham/assignment-backend.git
cd assignment-backend
```

### 2. **Install dependencies**

```bash
npm install
```

### 3. **Environment Variables**

Create a `.env` file in the root folder with the following:

```ini
MONGODB_URI=mongodb://localhost:27017/expense-tracker
PORT=3000
NODE_ENV=development
```
- Update the MongoDB URI if your database is elsewhere.
- `NODE_ENV` will default to `"development"` for dev.  
  Set `NODE_ENV=production` when running in production.

### 4. **Run Seed Scripts (optional)**

To populate the database with example data for testing or to reset data, use:

```bash
npm run seed           # Add sample transactions
npm run seed:clear     # Remove all transactions
```

***

### 5. **Start the server**

```bash
npm run dev
```
or if compiled:
```bash
npm run build
npm start
```
Or, run the compiled file directly:
```bash
node dist/index.js
```

***

## ⚡ API Endpoints

All endpoints are prefixed with `/api/transactions`:

- `GET /`   
  - **Health Check** — Returns `{ message: 'success' }`.
- `GET /api/transactions`   
  - **List all transactions, with filters** (type, category, startDate, endDate)
- `GET /api/transactions/:id`   
  - **Get a single transaction**
- `POST /api/transactions`   
  - **Create a new transaction**
- `PUT /api/transactions/:id`   
  - **Update a transaction**
- `DELETE /api/transactions/:id`   
  - **Delete a transaction**
- `GET /api/transactions/summary`   
  - **Summary** (total income, expenses, balance, income/expense by category)

***

## 🧑‍💻 Development Notes

- **Validation:** Handled by both Zod and the Mongoose model.
- **Overdraft Protection:** The server blocks creating or editing any expense that would make your balance negative.
- **Error Handling:** All error responses are structured and meaningful, for example:

  ```json
  {
    "success": false,
    "message": "Insufficient balance to record this expense.",
    "errors": { "amount": ["Expense cannot exceed available balance"] }
  }
  ```

- **Filtering:** Supports multi-field filtering, date ranges, and category case-insensitivity.

***

## 📦 Tech Stack

- Node.js (Express)
- TypeScript
- MongoDB + Mongoose
- Zod (for API payload validation)

***

## 📝 Scripts

- `npm run dev` – Start server in development mode (nodemon)
- `npm run build` – Compile TypeScript to JS
- `npm start` – Run from compiled JS
- `npm run seed` – Populate DB with demo data (see `/src/scripts/seed.ts`)
- `npm run seed:clear` – Remove all transactions from DB

***

## 🕸️ Project Structure

```
src/
  controllers/
    transaction.controller.ts
  models/
    Transaction.ts
  routes/
    transaction.routes.ts
  middleware/
    errorHandler.ts
  utils/
    AppError.ts
  config/
    database.ts
  scripts/
    seed.ts
  app.ts
  index.ts
```

***
