import { getDBConnection } from './database';
import { Task } from './taskService';
import { Habit } from './habitService';

export interface DailyPlanItem {

    time?: string;
    description?: string;
    id: string; // Composite ID: 'task-1', 'habit-2'
    type: 'task' | 'habit' | 'medicine';
    title: string;
    subtitle?: string;
    isCompleted: boolean;
    color?: string;
    originalId: number;
}

export const getDailyOverview = async (date: string) => {
    const db = await getDBConnection();
    const items: DailyPlanItem[] = [];

    // 1. Tasks due on this date or overdue (simplified to due_date <= date for now)
    // Actually user wants "Daily Planner", usually implies Today.
    // Let's fetch tasks due exactly on this date.
    const tasks = await db.getAllAsync<Task>(
        'SELECT * FROM tasks WHERE (due_date < ? AND is_completed = 0) OR (due_date = ?)',
        [date, date]
    );
    tasks.forEach(t => {
        items.push({
            id: `task-${t.id}`,
            type: 'task',
            title: t.title,
            subtitle: (t.due_date && t.due_date < date ? '⚠️ Overdue • ' : '') + t.priority + ' Priority',
            isCompleted: !!t.is_completed,
            originalId: t.id,
            color: '#2196F3' // Blue
        });
    });

    // 2. Habits (All active habits are "due" daily for MVP)
    // We need to check if they are already done for this date
    const habits = await db.getAllAsync<Habit>('SELECT * FROM habits WHERE archived = 0');
    for (const h of habits) {
        const log = await db.getFirstAsync('SELECT * FROM habit_logs WHERE habit_id = ? AND date = ?', [h.id, date]);
        items.push({
            id: `habit-${h.id}`,
            type: 'habit',
            title: h.name,
            subtitle: 'Daily Habit',
            isCompleted: !!log,
            originalId: h.id,
            color: h.color || '#4CAF50'
        });
    }

    // 3. Medicines (All active meds)
    // Medicine tracking table for logs isn't fully specced in schema yet, assuming simple checklist for now using local state or we'd need a medicine_logs table.
    // For MVP, we'll list them but maybe not persist "done" state unless we add a table.
    // Let's check schema... only `medicines` table exists.
    // Let's just list them as reminders.
    const meds = await db.getAllAsync<{ id: number, name: string, dosage: string, frequency: string }>('SELECT * FROM medicines WHERE is_active = 1');
    meds.forEach(m => {
        items.push({
            id: `med-${m.id}`,
            type: 'medicine',
            title: m.name,
            subtitle: `${m.dosage} - ${m.frequency}`,
            isCompleted: false, // No tracking table yet
            originalId: m.id,
            color: '#E91E63' // Pink
        });
    });

    return items;
};
