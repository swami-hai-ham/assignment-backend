import type { Request, Response, NextFunction } from 'express';
import { Transaction } from '../models/Transaction.js';
import type { TransactionFilters } from '../types/index.js';
import { AppError } from '../utils/AppError.js';


export async function createTransaction(req: Request, res:Response, next: NextFunction) {
  try {
    const { type, amount, description, category, date } = req.body;

    
    const [summary] = await Transaction.aggregate([
      {
        $group: {
          _id: null,
          totalIncome: {
            $sum: {
              $cond: [{ $eq: ["$type", "income"] }, "$amount", 0],
            },
          },
          totalExpense: {
            $sum: {
              $cond: [{ $eq: ["$type", "expense"] }, "$amount", 0],
            },
          },
        },
      }
    ]);

    const currentBalance =
      (summary?.totalIncome || 0) - (summary?.totalExpense || 0);

    
    if (type === "expense" && amount > currentBalance) {
      return next(
        new AppError(
          "Insufficient balance to record this expense. You cannot record an expense greater than your available balance.",
          400,
          {
            errors: { amount: ["Expense cannot exceed available balance"] },
          }
        )
      );
    }

    
    const transaction = await Transaction.create({
      type,
      amount,
      description,
      category,
      date,
    });

    res.status(201).json({
      success: true,
      data: transaction,
    });
  } catch (error: any) {
    if (error.name === "ValidationError") {
      return next(
        new AppError("Database validation error", 400, {
          errors: Object.values(error.errors).map((e: any) => e.message),
        })
      );
    }
    next(error);
  }
}



export async function getTransactions(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { type, category, startDate, endDate } = req.query as TransactionFilters;
    
    const filter: any = {};
    
    if (type) {
      filter.type = type;
    }
    
    if (category) {
      filter.category = category.toLowerCase();
    }
    
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) {
        filter.date.$gte = new Date(startDate);
      }
      if (endDate) {
        filter.date.$lte = new Date(endDate);
      }
    }

    const transactions = await Transaction.find(filter).sort({ date: -1 });

    const summary = {
      totalIncome: 0,
      totalExpense: 0,
      balance: 0
    };

    transactions.forEach(transaction => {
      if (transaction.type === 'income') {
        summary.totalIncome += transaction.amount;
      } else {
        summary.totalExpense += transaction.amount;
      }
    });

    summary.balance = summary.totalIncome - summary.totalExpense;

    res.status(200).json({
      success: true,
      count: transactions.length,
      summary,
      data: transactions
    });
  } catch (error) {
    next(error);
  }
}


export async function getTransactionById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const transaction = await Transaction.findById(req.params.id);

    if (!transaction) {
      return next(new AppError('Transaction not found', 404));
    }

    res.status(200).json({
      success: true,
      data: transaction
    });
  } catch (error: any) {
    if (error.name === 'CastError') {
      return next(new AppError('Invalid transaction ID', 400));
    }
    next(error);
  }
}


export async function updateTransaction(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const origTx = await Transaction.findById(req.params.id);

    if (!origTx) {
      return next(new AppError('Transaction not found', 404));
    }


    const [summary] = await Transaction.aggregate([
      { $match: { _id: { $ne: origTx._id } } }, 
      {
        $group: {
          _id: null,
          totalIncome: {
            $sum: {
              $cond: [{ $eq: ["$type", "income"] }, "$amount", 0],
            },
          },
          totalExpense: {
            $sum: {
              $cond: [{ $eq: ["$type", "expense"] }, "$amount", 0],
            },
          },
        },
      }
    ]);

    let totalIncome = summary?.totalIncome || 0;
    let totalExpense = summary?.totalExpense || 0;


    const { type = origTx.type, amount = origTx.amount } = req.body;

    if (type === "income") {
      totalIncome += Number(amount);
    } else if (type === "expense") {
      totalExpense += Number(amount);
    }

    const newBalance = totalIncome - totalExpense;


    if (type === "expense" && newBalance < 0) {
      return next(
        new AppError(
          "Insufficient balance to record this expense. You cannot record an expense greater than your available balance.",
          400,
          {
            errors: { amount: ["Expense cannot exceed available balance"] },
          }
        )
      );
    }

    const transaction = await Transaction.findByIdAndUpdate(
      req.params.id,
      req.body,
      { 
        new: true, 
        runValidators: true 
      }
    );

    if (!transaction) {
      return next(new AppError('Transaction not found', 404));
    }

    res.status(200).json({
      success: true,
      data: transaction
    });
  } catch (error: any) {
    if (error.name === 'ValidationError') {
      return next(new AppError('Database validation error', 400, {
        errors: Object.values(error.errors).map((e: any) => e.message)
      }));
    }
    if (error.name === 'CastError') {
      return next(new AppError('Invalid transaction ID', 400));
    }
    next(error);
  }
}


export async function deleteTransaction(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const transaction = await Transaction.findByIdAndDelete(req.params.id);

    if (!transaction) {
      return next(new AppError('Transaction not found', 404));
    }

    res.status(200).json({
      success: true,
      message: 'Transaction deleted successfully',
      data: transaction
    });
  } catch (error: any) {
    if (error.name === 'CastError') {
      return next(new AppError('Invalid transaction ID', 400));
    }
    next(error);
  }
}


export async function getSummary(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { startDate, endDate } = req.query;
    
    const filter: any = {};
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate as string);
      if (endDate) filter.date.$lte = new Date(endDate as string);
    }

    const transactions = await Transaction.find(filter);
    
    const summary = {
      totalIncome: 0,
      totalExpense: 0,
      balance: 0,
      incomeByCategory: {} as Record<string, number>,
      expenseByCategory: {} as Record<string, number>
    };

    transactions.forEach(transaction => {
      if (transaction.type === 'income') {
        summary.totalIncome += transaction.amount;
        summary.incomeByCategory[transaction.category] = 
          (summary.incomeByCategory[transaction.category] || 0) + transaction.amount;
      } else {
        summary.totalExpense += transaction.amount;
        summary.expenseByCategory[transaction.category] = 
          (summary.expenseByCategory[transaction.category] || 0) + transaction.amount;
      }
    });

    summary.balance = summary.totalIncome - summary.totalExpense;

    res.status(200).json({
      success: true,
      data: summary
    });
  } catch (error) {
    next(error);
  }
}
