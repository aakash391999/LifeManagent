import { getDBConnection } from './database';

export interface Subject {
    id?: number;
    name: string;
    code?: string;
    color?: string;
    icon?: string;
    professor?: string;
    room?: string;
}

export interface Assignment {
    id?: number;
    subject_id: number;
    title: string;
    description?: string;
    due_date?: string; // ISO string
    priority?: 'Low' | 'Medium' | 'High';
    status?: 'Pending' | 'Completed';
    grade?: string;
}

export interface Exam {
    id?: number;
    subject_id: number;
    title: string;
    date?: string; // ISO string
    time?: string;
    location?: string;
    syllabus?: string;
    study_status?: 'Not Started' | 'Studying' | 'Ready';
}

export interface TimetableEntry {
    id?: number;
    subject_id: number;
    day_of_week: string; // Monday, Tuesday...
    start_time: string; // HH:mm
    end_time: string; // HH:mm
    type?: 'Lecture' | 'Lab' | 'Tutorial';
    room?: string;
}

// --- Subjects ---

export const addSubject = async (subject: Subject): Promise<number> => {
    const db = await getDBConnection();
    const result = await db.runAsync(
        `INSERT INTO subjects (name, code, color, icon, professor, room) VALUES (?, ?, ?, ?, ?, ?)`,
        [subject.name, subject.code || '', subject.color || '#4A90E2', subject.icon || 'book', subject.professor || '', subject.room || '']
    );
    return result.lastInsertRowId;
};

export const getSubjects = async (): Promise<Subject[]> => {
    const db = await getDBConnection();
    const results = await db.getAllAsync<Subject>('SELECT * FROM subjects ORDER BY name ASC');
    return results;
};

export const updateSubject = async (subject: Subject): Promise<void> => {
    const db = await getDBConnection();
    await db.runAsync(
        `UPDATE subjects SET name = ?, code = ?, color = ?, icon = ?, professor = ?, room = ? WHERE id = ?`,
        [subject.name, subject.code || '', subject.color || '#4A90E2', subject.icon || 'book', subject.professor || '', subject.room || '', subject.id!]
    );
};

export const deleteSubject = async (id: number): Promise<void> => {
    const db = await getDBConnection();
    // Clean up related data
    await db.runAsync('DELETE FROM assignments WHERE subject_id = ?', [id]);
    await db.runAsync('DELETE FROM exams WHERE subject_id = ?', [id]);
    await db.runAsync('DELETE FROM timetable WHERE subject_id = ?', [id]);
    await db.runAsync('DELETE FROM subjects WHERE id = ?', [id]);
};

// --- Assignments ---

export const addAssignment = async (assignment: Assignment): Promise<number> => {
    const db = await getDBConnection();
    const result = await db.runAsync(
        `INSERT INTO assignments (subject_id, title, description, due_date, priority, status, grade) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [assignment.subject_id, assignment.title, assignment.description || '', assignment.due_date || '', assignment.priority || 'Medium', assignment.status || 'Pending', assignment.grade || '']
    );
    return result.lastInsertRowId;
};

export const getAssignments = async (): Promise<Assignment[]> => {
    const db = await getDBConnection();
    // Join with subjects to get color/name if needed, but for now just simple select
    return await db.getAllAsync<Assignment>('SELECT * FROM assignments ORDER BY due_date ASC');
};

export const getAssignmentsBySubject = async (subjectId: number): Promise<Assignment[]> => {
    const db = await getDBConnection();
    return await db.getAllAsync<Assignment>('SELECT * FROM assignments WHERE subject_id = ? ORDER BY due_date ASC', [subjectId]);
};

export const updateAssignmentStatus = async (id: number, status: 'Pending' | 'Completed'): Promise<void> => {
    const db = await getDBConnection();
    await db.runAsync('UPDATE assignments SET status = ? WHERE id = ?', [status, id]);
};

export const deleteAssignment = async (id: number): Promise<void> => {
    const db = await getDBConnection();
    await db.runAsync('DELETE FROM assignments WHERE id = ?', [id]);
};

// --- Exams ---

export const addExam = async (exam: Exam): Promise<number> => {
    const db = await getDBConnection();
    const result = await db.runAsync(
        `INSERT INTO exams (subject_id, title, date, time, location, syllabus, study_status) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [exam.subject_id, exam.title, exam.date || '', exam.time || '', exam.location || '', exam.syllabus || '', exam.study_status || 'Not Started']
    );
    return result.lastInsertRowId;
};

export const getExamsBySubject = async (subjectId: number): Promise<Exam[]> => {
    const db = await getDBConnection();
    const result = await db.getAllAsync<Exam>('SELECT * FROM exams WHERE subject_id = ? ORDER BY date ASC', [subjectId]);
    return result;
};

export const deleteExam = async (id: number): Promise<void> => {
    const db = await getDBConnection();
    await db.runAsync('DELETE FROM exams WHERE id = ?', [id]);
};

export const getExams = async (): Promise<Exam[]> => {
    const db = await getDBConnection();
    return await db.getAllAsync<Exam>('SELECT * FROM exams ORDER BY date ASC');
};


// --- Timetable ---

export const addTimetableEntry = async (entry: TimetableEntry): Promise<number> => {
    const db = await getDBConnection();
    const result = await db.runAsync(
        `INSERT INTO timetable (subject_id, day_of_week, start_time, end_time, type, room) VALUES (?, ?, ?, ?, ?, ?)`,
        [entry.subject_id, entry.day_of_week, entry.start_time, entry.end_time, entry.type || 'Lecture', entry.room || '']
    );
    return result.lastInsertRowId;
};

export const getTimetableForDay = async (day: string): Promise<TimetableEntry[]> => {
    const db = await getDBConnection();
    // Join with subjects to get subject name/color
    return await db.getAllAsync<TimetableEntry>(`
        SELECT t.*, s.name as subject_name, s.color as subject_color 
        FROM timetable t 
        JOIN subjects s ON t.subject_id = s.id 
        WHERE t.day_of_week = ? 
        ORDER BY t.start_time ASC
    `, [day]);
};

export const deleteTimetableEntry = async (id: number): Promise<void> => {
    const db = await getDBConnection();
    await db.runAsync('DELETE FROM timetable WHERE id = ?', [id]);
};

// --- Focus Sessions ---

export interface FocusSession {
    id?: number;
    date: string; // YYYY-MM-DD
    duration: number; // in minutes
    subject_id?: number;
    note?: string;
}

export const addFocusSession = async (session: FocusSession): Promise<number> => {
    const db = await getDBConnection();
    const result = await db.runAsync(
        `INSERT INTO focus_sessions (date, duration, subject_id, note) VALUES (?, ?, ?, ?)`,
        [session.date, session.duration, session.subject_id || null, session.note || '']
    );
    return result.lastInsertRowId;
};

export const getFocusSessionsForDate = async (date: string): Promise<FocusSession[]> => {
    const db = await getDBConnection();
    return await db.getAllAsync<FocusSession>('SELECT * FROM focus_sessions WHERE date = ?', [date]);
};

export const getFocusSessionsForSubject = async (subjectId: number): Promise<FocusSession[]> => {
    const db = await getDBConnection();
    return await db.getAllAsync<FocusSession>('SELECT * FROM focus_sessions WHERE subject_id = ? ORDER BY date DESC', [subjectId]);
};
