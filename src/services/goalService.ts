import { getDBConnection } from './database';

export interface Goal {
    id: number;
    title: string;
    description: string;
    deadline: string;
    progress: number;
    is_completed: boolean;
    milestones?: Milestone[];
}

export interface Milestone {
    id: number;
    goal_id: number;
    title: string;
    is_completed: boolean;
}

export const getGoals = async () => {
    const db = await getDBConnection();
    const goals = await db.getAllAsync<Goal>('SELECT * FROM goals ORDER BY is_completed ASC, deadline ASC');
    // We could eager load milestones, but standard list might not need them all.
    // For detail view, we fetch them.
    return goals;
};

export const getGoalDetails = async (id: number) => {
    const db = await getDBConnection();
    const goal = await db.getFirstAsync<Goal>('SELECT * FROM goals WHERE id = ?', [id]);
    if (!goal) return null;

    const milestones = await db.getAllAsync<Milestone>('SELECT * FROM milestones WHERE goal_id = ?', [id]);
    const completedCount = milestones.filter(m => m.is_completed).length;
    const progress = milestones.length > 0 ? Math.round((completedCount / milestones.length) * 100) : goal.progress;

    return { ...goal, milestones, progress }; // Return calculated progress
};

export const createGoal = async (goal: Omit<Goal, 'id' | 'progress' | 'is_completed'>, milestoneTitles: string[]) => {
    const db = await getDBConnection();

    // Transaction ideally
    const res = await db.runAsync(
        'INSERT INTO goals (title, description, deadline, progress) VALUES (?, ?, ?, 0)',
        [goal.title, goal.description, goal.deadline]
    );
    const goalId = res.lastInsertRowId;

    for (const title of milestoneTitles) {
        await db.runAsync('INSERT INTO milestones (goal_id, title, is_completed) VALUES (?, ?, 0)', [goalId, title]);
    }

    return goalId;
};

export const toggleMilestone = async (milestoneId: number, currentStatus: boolean, goalId: number) => {
    const db = await getDBConnection();
    // Toggle
    await db.runAsync('UPDATE milestones SET is_completed = ? WHERE id = ?', [!currentStatus ? 1 : 0, milestoneId]);

    // Recalculate Goal Progress
    const milestones = await db.getAllAsync<Milestone>('SELECT * FROM milestones WHERE goal_id = ?', [goalId]);
    const completedCount = milestones.filter(m => m.is_completed).length;
    const progress = milestones.length > 0 ? Math.round((completedCount / milestones.length) * 100) : 0;

    // Update Goal
    const isCompleted = progress === 100;
    await db.runAsync('UPDATE goals SET progress = ?, is_completed = ? WHERE id = ?', [progress, isCompleted ? 1 : 0, goalId]);
};

export const deleteGoal = async (id: number) => {
    const db = await getDBConnection();
    await db.runAsync('DELETE FROM milestones WHERE goal_id = ?', [id]);
    await db.runAsync('DELETE FROM goals WHERE id = ?', [id]);
};
