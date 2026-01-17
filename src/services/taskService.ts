import { getDBConnection } from './database';
import { addXP } from './gamificationService';

export interface Task {
    id: number;
    title: string;
    description?: string;
    due_date?: string;
    priority: 'Low' | 'Medium' | 'High';
    category_id?: number;
    is_completed: boolean;
    completed_at?: string;
    reminder_time?: string;
    tags?: string[]; // Array of tag IDs
}

export interface Category {
    id: number;
    name: string;
    color: string;
    icon?: string;
}

export const createTask = async (task: Omit<Task, 'id' | 'is_completed'>) => {
    const db = await getDBConnection();
    const tagsJson = task.tags ? JSON.stringify(task.tags) : '[]';
    const result = await db.runAsync(
        `INSERT INTO tasks (title, description, due_date, priority, category_id, is_completed, tags) VALUES (?, ?, ?, ?, ?, 0, ?)`,
        [task.title, task.description ?? '', task.due_date ?? '', task.priority, task.category_id ?? null, tagsJson]
    );
    return result.lastInsertRowId;
};

export const getTasks = async (filter: 'today' | 'upcoming' | 'completed' = 'today') => {
    const db = await getDBConnection();
    const today = new Date().toISOString().split('T')[0];

    // Added LEFT JOIN to fetch category details
    let query = `
        SELECT t.*, c.name as category_name, c.color as category_color 
        FROM tasks t 
        LEFT JOIN categories c ON t.category_id = c.id 
        WHERE t.is_completed = 0
    `;
    let params: any[] = [];

    if (filter === 'completed') {
        query = `
            SELECT t.*, c.name as category_name, c.color as category_color 
            FROM tasks t 
            LEFT JOIN categories c ON t.category_id = c.id 
            WHERE t.is_completed = 1 
            ORDER BY t.completed_at DESC
        `;
    } else if (filter === 'today') {
        query += ' AND t.due_date = ? ORDER BY t.priority DESC';
        params.push(today);
    } else if (filter === 'upcoming') {
        query += ' AND t.due_date > ? ORDER BY t.due_date ASC';
        params.push(today);
    }

    const tasks = await db.getAllAsync<any>(query, params);
    return tasks.map(t => ({
        ...t,
        tags: t.tags ? JSON.parse(t.tags) : []
    })) as (Task & { category_name?: string, category_color?: string })[];
};

export const getTaskById = async (id: number) => {
    const db = await getDBConnection();
    const query = `
        SELECT t.*, c.name as category_name, c.color as category_color 
        FROM tasks t 
        LEFT JOIN categories c ON t.category_id = c.id 
        WHERE t.id = ?
    `;
    const task = await db.getFirstAsync<any>(query, [id]);
    if (!task) return null;
    return {
        ...task,
        tags: task.tags ? JSON.parse(task.tags) : []
    } as (Task & { category_name?: string, category_color?: string });
};

export const searchTasks = async (queryText: string) => {
    const db = await getDBConnection();
    const query = `
        SELECT t.*, c.name as category_name, c.color as category_color 
        FROM tasks t 
        LEFT JOIN categories c ON t.category_id = c.id 
        WHERE t.title LIKE ? OR t.description LIKE ?
    `;
    const searchParam = `%${queryText}%`;
    return await db.getAllAsync<Task & { category_name?: string, category_color?: string }>(query, [searchParam, searchParam]);
};

export const updateTaskStatus = async (id: number, isCompleted: boolean) => {
    const db = await getDBConnection();
    const completedAt = isCompleted ? new Date().toISOString() : null;
    await db.runAsync(
        'UPDATE tasks SET is_completed = ?, completed_at = ? WHERE id = ?',
        [isCompleted ? 1 : 0, completedAt, id]
    );
    if (isCompleted) {
        await addXP(50); // 50 XP per task
    }
};

export const updateTask = async (id: number, task: Partial<Task>) => {
    const db = await getDBConnection();
    const tagsJson = task.tags ? JSON.stringify(task.tags) : undefined;

    // Dynamic query construction
    const updates: string[] = [];
    const params: any[] = [];

    if (task.title !== undefined) { updates.push('title = ?'); params.push(task.title); }
    if (task.description !== undefined) { updates.push('description = ?'); params.push(task.description); }
    if (task.priority !== undefined) { updates.push('priority = ?'); params.push(task.priority); }
    if (task.due_date !== undefined) { updates.push('due_date = ?'); params.push(task.due_date); }
    if (task.category_id !== undefined) { updates.push('category_id = ?'); params.push(task.category_id); }
    if (tagsJson !== undefined) { updates.push('tags = ?'); params.push(tagsJson); }

    if (updates.length === 0) return;

    params.push(id);
    await db.runAsync(
        `UPDATE tasks SET ${updates.join(', ')} WHERE id = ?`,
        params
    );
};

export const deleteTask = async (id: number) => {
    const db = await getDBConnection();
    await db.runAsync('DELETE FROM tasks WHERE id = ?', [id]);
};

// Categories
export const createCategory = async (name: string, color: string, icon?: string) => {
    const db = await getDBConnection();
    const result = await db.runAsync(
        'INSERT INTO categories (name, color, icon) VALUES (?, ?, ?)',
        [name, color, icon ?? '']
    );
    return result.lastInsertRowId;
};

export const getCategories = async () => {
    const db = await getDBConnection();
    const categories = await db.getAllAsync<Category>('SELECT * FROM categories');
    if (categories.length === 0) {
        await seedTaskCategories();
        return await db.getAllAsync<Category>('SELECT * FROM categories');
    }
    return categories;
};

export const seedTaskCategories = async () => {
    const db = await getDBConnection();
    const defaults = [
        { name: 'Work', color: '#2196F3', icon: 'briefcase' },
        { name: 'Personal', color: '#4CAF50', icon: 'person' },
        { name: 'Shopping', color: '#FF9800', icon: 'cart' },
        { name: 'Health', color: '#F44336', icon: 'heart' },
    ];

    for (const cat of defaults) {
        await db.runAsync(
            'INSERT INTO categories (name, color, icon) VALUES (?, ?, ?)',
            [cat.name, cat.color, cat.icon]
        );
    }
};
