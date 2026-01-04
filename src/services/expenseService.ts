import { getDBConnection } from './database';

export interface ExpenseCategory {
    id: number;
    name: string;
    color: string;
    icon?: string;
    budget_limit: number;
}

export interface Expense {
    id: number;
    amount: number;
    category_id: number;
    date: string;
    note?: string;
    payment_mode?: string;
    category_name?: string; // For UI convenience
    category_color?: string; // For UI convenience
}

// Categories
export const getExpenseCategories = async () => {
    const db = await getDBConnection();
    const categories = await db.getAllAsync<ExpenseCategory>('SELECT * FROM expense_categories', []);
    if (categories.length === 0) {
        await seedExpenseCategories();
        return await db.getAllAsync<ExpenseCategory>('SELECT * FROM expense_categories', []);
    }
    return categories;
};

export const createExpenseCategory = async (name: string, color: string, limit: number = 0) => {
    const db = await getDBConnection();
    const result = await db.runAsync(
        'INSERT INTO expense_categories (name, color, budget_limit) VALUES (?, ?, ?)',
        [name, color, limit]
    );
    return result.lastInsertRowId;
};

// Expenses
export const createExpense = async (expense: Omit<Expense, 'id' | 'category_name' | 'category_color'>) => {
    const db = await getDBConnection();
    const result = await db.runAsync(
        'INSERT INTO expenses (amount, category_id, date, note, payment_mode) VALUES (?, ?, ?, ?, ?)',
        [expense.amount, expense.category_id, expense.date, expense.note || '', expense.payment_mode || 'Cash']
    );
    return result.lastInsertRowId;
};

export const updateExpense = async (expense: Expense) => {
    const db = await getDBConnection();
    await db.runAsync(
        'UPDATE expenses SET amount=?, category_id=?, date=?, note=?, payment_mode=? WHERE id=?',
        [expense.amount, expense.category_id, expense.date, expense.note || '', expense.payment_mode || 'Cash', expense.id]
    );
};

export const deleteExpense = async (id: number) => {
    const db = await getDBConnection();
    await db.runAsync('DELETE FROM expenses WHERE id = ?', [id]);
};

export const getExpenses = async (month?: string) => {
    const db = await getDBConnection();
    // Join for category details
    const query = `
    SELECT e.*, c.name as category_name, c.color as category_color 
    FROM expenses e 
    LEFT JOIN expense_categories c ON e.category_id = c.id
    ${month ? `WHERE e.date LIKE '${month}%'` : ''}
    ORDER BY e.date DESC
  `;
    return await db.getAllAsync<Expense>(query, []);
};

export const searchExpenses = async (queryText: string) => {
    const db = await getDBConnection();
    const query = `
    SELECT e.*, c.name as category_name, c.color as category_color 
    FROM expenses e 
    LEFT JOIN expense_categories c ON e.category_id = c.id
    WHERE e.note LIKE ? OR c.name LIKE ?
    ORDER BY e.date DESC
  `;
    const searchParam = `%${queryText}%`;
    return await db.getAllAsync<Expense>(query, [searchParam, searchParam]);
};

export const getExpenseStats = async (month: string) => {
    const db = await getDBConnection();
    // Group by category
    const query = `
    SELECT c.name, c.color, SUM(e.amount) as total
    FROM expenses e
    JOIN expense_categories c ON e.category_id = c.id
    WHERE e.date LIKE ?
    GROUP BY c.id
    ORDER BY total DESC
  `;
    const report = await db.getAllAsync<{ name: string, color: string, total: number }>(query, [`${month}%`]);

    const totalQuery = `SELECT SUM(amount) as total FROM expenses WHERE date LIKE ?`;
    const overall = await db.getFirstAsync<{ total: number }>(totalQuery, [`${month}%`]);

    return {
        byCategory: report,
        total: overall?.total || 0
    };
};

export const seedExpenseCategories = async () => {
    // Helper to add default cats if empty
    const db = await getDBConnection();
    const existing = await db.getFirstAsync('SELECT count(*) as count FROM expense_categories');
    if ((existing as any).count === 0) {
        await createExpenseCategory('Food', '#FF9800');
        await createExpenseCategory('Transport', '#2196F3');
        await createExpenseCategory('Bills', '#F44336');
        await createExpenseCategory('Shopping', '#E91E63');
        await createExpenseCategory('Health', '#4CAF50');
    }
};
