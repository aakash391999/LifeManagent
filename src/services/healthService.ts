import { getDBConnection } from './database';

export interface Medicine {
    id: number;
    name: string;
    dosage: string;
    frequency: string;
    reminder_time?: string;
    is_active: boolean;
}

export interface HealthNote {
    id: number;
    date: string;
    title: string;
    content: string;
    type: 'General' | 'Symptom' | 'Doctor';
}

export interface EmergencyInfo {
    id: number;
    blood_group: string;
    allergies: string;
    contacts: string; // JSON string
}

// Medicines
export const getMedicines = async () => {
    try {
        const db = await getDBConnection();
        return await db.getAllAsync<Medicine>('SELECT * FROM medicines WHERE is_active = 1');
    } catch (e) {
        console.error('getMedicines error:', e);
        throw e;
    }
};

export const addMedicine = async (med: Omit<Medicine, 'id' | 'is_active'>) => {
    const db = await getDBConnection();
    const result = await db.runAsync(
        'INSERT INTO medicines (name, dosage, frequency, reminder_time) VALUES (?, ?, ?, ?)',
        [med.name, med.dosage, med.frequency, med.reminder_time ?? '']
    );
    return result.lastInsertRowId;
};

// Notes
export const getHealthNotes = async () => {
    try {
        const db = await getDBConnection();
        return await db.getAllAsync<HealthNote>('SELECT * FROM health_notes ORDER BY date DESC');
    } catch (e) {
        console.error('getHealthNotes error:', e);
        throw e;
    }
};

export const addHealthNote = async (note: Omit<HealthNote, 'id'>) => {
    const db = await getDBConnection();
    const result = await db.runAsync(
        'INSERT INTO health_notes (date, title, content, type) VALUES (?, ?, ?, ?)',
        [note.date, note.title, note.content, note.type]
    );
    return result.lastInsertRowId;
};

// Emergency
export const getEmergencyInfo = async () => {
    try {
        const db = await getDBConnection();
        return await db.getFirstAsync<EmergencyInfo>('SELECT * FROM emergency_info LIMIT 1');
    } catch (e) {
        console.error('getEmergencyInfo error:', e);
        throw e;
    }
};

export const saveEmergencyInfo = async (info: Omit<EmergencyInfo, 'id'>) => {
    const db = await getDBConnection();
    const existing = await getEmergencyInfo();

    if (existing) {
        await db.runAsync(
            'UPDATE emergency_info SET blood_group = ?, allergies = ?, contacts = ? WHERE id = ?',
            [info.blood_group, info.allergies, info.contacts, existing.id]
        );
        return existing.id;
    } else {
        const result = await db.runAsync(
            'INSERT INTO emergency_info (blood_group, allergies, contacts) VALUES (?, ?, ?)',
            [info.blood_group, info.allergies, info.contacts]
        );
    }
};

// Vitals
export interface Vital {
    id: number;
    type: string;
    value: string;
    unit: string;
    date: string;
    time: string;
    note: string;
}

export const getVitals = async () => {
    try {
        const db = await getDBConnection();
        return await db.getAllAsync<Vital>('SELECT * FROM vitals ORDER BY date DESC, time DESC');
    } catch (e) {
        console.error('getVitals error:', e);
        throw e;
    }
};

export const addVital = async (vital: Omit<Vital, 'id'>) => {
    const db = await getDBConnection();
    const result = await db.runAsync(
        'INSERT INTO vitals (type, value, unit, date, time, note) VALUES (?, ?, ?, ?, ?, ?)',
        [vital.type, vital.value, vital.unit, vital.date, vital.time, vital.note]
    );
    return result.lastInsertRowId;
};

export const deleteVital = async (id: number) => {
    const db = await getDBConnection();
    await db.runAsync('DELETE FROM vitals WHERE id = ?', [id]);
};
