import dotenv from 'dotenv';
import { connectDB } from '../config/database.js';
import { Transaction } from '../models/Transaction.js';

dotenv.config();


const sampleTransactions = [
  
  {
    type: 'income',
    amount: 50000,
    description: 'Monthly salary',
    category: 'salary',
    date: new Date('2025-10-01')
  },
  {
    type: 'income',
    amount: 5000,
    description: 'Freelance project payment',
    category: 'freelance',
    date: new Date('2025-10-15')
  },
  {
    type: 'income',
    amount: 2000,
    description: 'Investment dividend',
    category: 'investment',
    date: new Date('2025-10-20')
  },
  {
    type: 'income',
    amount: 3500,
    description: 'Bonus payment',
    category: 'bonus',
    date: new Date('2025-10-25')
  },
  {
    type: 'income',
    amount: 1500,
    description: 'Side hustle earnings',
    category: 'freelance',
    date: new Date('2025-10-28')
  },
  
  
  {
    type: 'expense',
    amount: 15000,
    description: 'Monthly rent payment',
    category: 'rent',
    date: new Date('2025-10-05')
  },
  {
    type: 'expense',
    amount: 8500,
    description: 'Grocery shopping at Big Bazaar',
    category: 'groceries',
    date: new Date('2025-10-08')
  },
  {
    type: 'expense',
    amount: 3200,
    description: 'Electricity and water bills',
    category: 'utilities',
    date: new Date('2025-10-10')
  },
  {
    type: 'expense',
    amount: 2500,
    description: 'Movie and dinner date',
    category: 'entertainment',
    date: new Date('2025-10-12')
  },
  {
    type: 'expense',
    amount: 5000,
    description: 'Car fuel and maintenance',
    category: 'transportation',
    date: new Date('2025-10-14')
  },
  {
    type: 'expense',
    amount: 1200,
    description: 'Netflix and Spotify subscriptions',
    category: 'entertainment',
    date: new Date('2025-10-16')
  },
  {
    type: 'expense',
    amount: 4500,
    description: 'Weekly groceries',
    category: 'groceries',
    date: new Date('2025-10-18')
  },
  {
    type: 'expense',
    amount: 2800,
    description: 'Restaurant dining',
    category: 'food',
    date: new Date('2025-10-19')
  },
  {
    type: 'expense',
    amount: 6000,
    description: 'New shoes and clothing',
    category: 'shopping',
    date: new Date('2025-10-22')
  },
  {
    type: 'expense',
    amount: 1500,
    description: 'Gym membership',
    category: 'health',
    date: new Date('2025-10-23')
  },
  {
    type: 'expense',
    amount: 3000,
    description: 'Medical checkup',
    category: 'health',
    date: new Date('2025-10-24')
  },
  {
    type: 'expense',
    amount: 2000,
    description: 'Mobile recharge and internet',
    category: 'utilities',
    date: new Date('2025-10-26')
  },
  {
    type: 'expense',
    amount: 4000,
    description: 'Birthday gift for friend',
    category: 'shopping',
    date: new Date('2025-10-27')
  },
  {
    type: 'expense',
    amount: 1800,
    description: 'Coffee shop visits',
    category: 'food',
    date: new Date('2025-10-29')
  },
  {
    type: 'expense',
    amount: 3500,
    description: 'Online course subscription',
    category: 'education',
    date: new Date('2025-10-30')
  },

  
  {
    type: 'income',
    amount: 50000,
    description: 'Monthly salary',
    category: 'salary',
    date: new Date('2025-09-01')
  },
  {
    type: 'income',
    amount: 4000,
    description: 'Freelance work',
    category: 'freelance',
    date: new Date('2025-09-20')
  },
  {
    type: 'expense',
    amount: 15000,
    description: 'Monthly rent',
    category: 'rent',
    date: new Date('2025-09-05')
  },
  {
    type: 'expense',
    amount: 12000,
    description: 'Groceries and household',
    category: 'groceries',
    date: new Date('2025-09-15')
  },
  {
    type: 'expense',
    amount: 5000,
    description: 'Utilities and bills',
    category: 'utilities',
    date: new Date('2025-09-10')
  },
  {
    type: 'expense',
    amount: 8000,
    description: 'Shopping and entertainment',
    category: 'shopping',
    date: new Date('2025-09-25')
  }
];

async function seedDatabase(clearExisting: boolean = false): Promise<void> {
  try {
    console.log('🌱 Starting database seeding...\n');

    
    await connectDB();

    
    if (clearExisting) {
      console.log('🗑️  Clearing existing transactions...');
      const deleteResult = await Transaction.deleteMany({});
      console.log(`✅ Deleted ${deleteResult.deletedCount} existing transactions\n`);
    }

    
    console.log('📝 Inserting sample transactions...');
    const insertedTransactions = await Transaction.insertMany(sampleTransactions);
    console.log(`✅ Successfully inserted ${insertedTransactions.length} transactions\n`);

    
    const incomeTransactions = await Transaction.find({ type: 'income' });
    const expenseTransactions = await Transaction.find({ type: 'expense' });

    const totalIncome = incomeTransactions.reduce((sum, t) => sum + t.amount, 0);
    const totalExpense = expenseTransactions.reduce((sum, t) => sum + t.amount, 0);
    const balance = totalIncome - totalExpense;

    console.log('📊 Summary:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`💰 Total Income:    ₹${totalIncome.toLocaleString('en-IN')}`);
    console.log(`💸 Total Expense:   ₹${totalExpense.toLocaleString('en-IN')}`);
    console.log(`💵 Balance:         ₹${balance.toLocaleString('en-IN')}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    
    console.log('📈 Expense Categories:');
    const categoryTotals: Record<string, number> = {};
    expenseTransactions.forEach(t => {
      categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
    });

    Object.entries(categoryTotals)
      .sort((a, b) => b[1] - a[1])
      .forEach(([category, amount]) => {
        console.log(`   • ${category.padEnd(15)} ₹${amount.toLocaleString('en-IN')}`);
      });

    console.log('\n✨ Database seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}


const args = process.argv.slice(2);
const clearExisting = args.includes('--clear') || args.includes('-c');


seedDatabase(clearExisting);
