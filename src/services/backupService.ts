import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import { getDBConnection } from './database';
import { Alert } from 'react-native';

const BACKUP_VERSION = 1;

interface BackupData {
    version: number;
    timestamp: string;
    data: {
        tasks: any[];
        habits: any[];
        expenses: any[];
        notes: any[];
        medicines: any[];
        medicine_intake_history: any[];
        goals: any[];
        subjects: any[];
        assignments: any[];
        exams: any[];
        timetable: any[];
        focus_sessions: any[];
        user_stats: any[];
        mood_entries: any[];
        user_unlocks: any[];
    };
}

export const exportData = async (): Promise<boolean> => {
    try {
        const db = await getDBConnection();

        // Fetch data from all tables
        const tasks = await db.getAllAsync('SELECT * FROM tasks');
        const habits = await db.getAllAsync('SELECT * FROM habits');
        const expenses = await db.getAllAsync('SELECT * FROM expenses');
        const notes = await db.getAllAsync('SELECT * FROM notes');
        const medicines = await db.getAllAsync('SELECT * FROM medicines');
        const medicine_intake_history = await db.getAllAsync('SELECT * FROM medicine_intake_history');
        const goals = await db.getAllAsync('SELECT * FROM goals');
        const subjects = await db.getAllAsync('SELECT * FROM subjects');
        const assignments = await db.getAllAsync('SELECT * FROM assignments');
        const exams = await db.getAllAsync('SELECT * FROM exams');
        const timetable = await db.getAllAsync('SELECT * FROM timetable');
        const focus_sessions = await db.getAllAsync('SELECT * FROM focus_sessions');
        const user_stats = await db.getAllAsync('SELECT * FROM user_stats');
        const mood_entries = await db.getAllAsync('SELECT * FROM mood_entries');
        const user_unlocks = await db.getAllAsync('SELECT * FROM user_unlocks');

        const backupData: BackupData = {
            version: BACKUP_VERSION,
            timestamp: new Date().toISOString(),
            data: {
                tasks,
                habits,
                expenses,
                notes,
                medicines,
                medicine_intake_history,
                goals,
                subjects,
                assignments,
                exams,
                timetable,
                focus_sessions,
                user_stats,
                mood_entries,
                user_unlocks
            }
        };

        const fileName = `offline_life_manager_backup_${new Date().getTime()}.json`;
        const filePath = `${FileSystem.documentDirectory}${fileName}`;

        await FileSystem.writeAsStringAsync(filePath, JSON.stringify(backupData, null, 2));

        if (await Sharing.isAvailableAsync()) {
            await Sharing.shareAsync(filePath, {
                mimeType: 'application/json',
                dialogTitle: 'Export Backup'
            });
            return true;
        } else {
            Alert.alert('Success', `Backup saved to ${filePath}`);
            return true;
        }

    } catch (error) {
        console.error('Export failed:', error);
        Alert.alert('Export Failed', 'An error occurred while creating the backup.');
        return false;
    }
};

export const importData = async (): Promise<boolean> => {
    try {
        const result = await DocumentPicker.getDocumentAsync({
            type: 'application/json',
            copyToCacheDirectory: true
        });

        if (result.canceled) return false;

        const fileUri = result.assets[0].uri;
        const fileContent = await FileSystem.readAsStringAsync(fileUri);
        const backupData: BackupData = JSON.parse(fileContent);

        if (!backupData.version || !backupData.data) {
            Alert.alert('Invalid Backup', 'The selected file is not a valid backup.');
            return false;
        }

        const db = await getDBConnection();

        // Transaction manually by clearing and inserting. 
        // Note: expo-sqlite's execAsync is good for batch, but we might need more control.
        // For robustness, we will delete all and re-insert. 
        // WARNING: This is destructive.

        // 1. Clear existing data
        await db.execAsync(`
            DELETE FROM tasks;
            DELETE FROM habits;
            DELETE FROM expenses;
            DELETE FROM notes;
            DELETE FROM medicines;
            DELETE FROM medicine_intake_history;
            DELETE FROM goals;
            DELETE FROM subjects;
            DELETE FROM assignments;
            DELETE FROM exams;
            DELETE FROM timetable;
            DELETE FROM focus_sessions;
            DELETE FROM user_stats;
            DELETE FROM mood_entries;
            DELETE FROM user_unlocks;
        `);

        // 2. Insert new data
        // Helper to batch insert. 
        // We will loop through each table in the backup.

        const insertTableData = async (table: string, rows: any[]) => {
            if (!rows || rows.length === 0) return;

            // Build placeholders (?, ?, ?)
            // keys must match table columns
            // This assumes the backup has exactly the columns we expect.
            // A safer way is to check keys for the first item.

            for (const row of rows) {
                const keys = Object.keys(row);
                const values = Object.values(row);
                const placeholders = keys.map(() => '?').join(',');
                const columns = keys.join(',');

                await db.runAsync(
                    `INSERT INTO ${table} (${columns}) VALUES (${placeholders})`,
                    values as any[] // cast for expo-sqlite type
                );
            }
        };

        await insertTableData('tasks', backupData.data.tasks);
        await insertTableData('habits', backupData.data.habits);
        await insertTableData('expenses', backupData.data.expenses);
        await insertTableData('notes', backupData.data.notes);
        await insertTableData('medicines', backupData.data.medicines);
        await insertTableData('medicine_intake_history', backupData.data.medicine_intake_history);
        await insertTableData('goals', backupData.data.goals);
        await insertTableData('subjects', backupData.data.subjects);
        await insertTableData('assignments', backupData.data.assignments);
        await insertTableData('exams', backupData.data.exams);
        await insertTableData('timetable', backupData.data.timetable);
        await insertTableData('focus_sessions', backupData.data.focus_sessions);
        await insertTableData('user_stats', backupData.data.user_stats);
        if (backupData.data.mood_entries) await insertTableData('mood_entries', backupData.data.mood_entries);
        if (backupData.data.user_unlocks) await insertTableData('user_unlocks', backupData.data.user_unlocks);

        Alert.alert('Success', 'Data restored successfully. Please restart the app for best results.');
        return true;

    } catch (error) {
        console.error('Import failed:', error);
        Alert.alert('Import Failed', 'Could not restore data from this file.');
        return false;
    }
};
