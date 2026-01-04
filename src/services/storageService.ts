import * as FileSystem from 'expo-file-system/legacy';
import * as DocumentPicker from 'expo-document-picker';
import { getDBConnection } from './database';

export interface Note {
    id: number;
    title: string;
    content: string;
    folder_id?: number;
    is_pinned: boolean;
    updated_at: string;
    tags?: string[];
    media_uri?: string;
    type?: 'text' | 'audio' | 'image';
}

export interface DocumentFile {
    id: number;
    name: string;
    uri: string;
    type: string;
    size: number;
    folder_id?: number;
    created_at: string;
}

// Ensure local directory exists
const DOCS_DIR = (FileSystem.documentDirectory || '') + 'documents/';

const ensureDirExists = async () => {
    const dirInfo = await FileSystem.getInfoAsync(DOCS_DIR);
    if (!dirInfo.exists) {
        await FileSystem.makeDirectoryAsync(DOCS_DIR, { intermediates: true });
    }
};

// --- Notes ---
export const getNotes = async () => {
    const db = await getDBConnection();
    const notes = await db.getAllAsync<any>('SELECT * FROM notes ORDER BY is_pinned DESC, updated_at DESC');
    return notes.map(n => ({
        ...n,
        tags: n.tags ? JSON.parse(n.tags) : []
    })) as Note[];
};

export const saveNote = async (note: Omit<Note, 'id' | 'updated_at'>, id?: number) => {
    const db = await getDBConnection();
    const now = new Date().toISOString();

    // Ensure safe values to prevent NPE in native layer
    const safeTitle = note.title || 'Untitled';
    const safeContent = note.content || '';
    const safePinned = note.is_pinned ? 1 : 0;
    const safeTags = (note.tags && Array.isArray(note.tags)) ? JSON.stringify(note.tags) : '[]';

    console.log('[DEBUG] Saving note:', { safeTitle, safeTags, id });

    if (id) {
        await db.runAsync('UPDATE notes SET title=?, content=?, is_pinned=?, updated_at=?, tags=?, media_uri=?, type=? WHERE id=?',
            [safeTitle, safeContent, safePinned, now, safeTags, note.media_uri || null, note.type || 'text', id]);
        return id;
    } else {
        const result = await db.runAsync('INSERT INTO notes (title, content, is_pinned, updated_at, tags, media_uri, type) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [safeTitle, safeContent, safePinned, now, safeTags, note.media_uri || null, note.type || 'text']);
        return result.lastInsertRowId;
    }
};

export const deleteNote = async (id: number) => {
    const db = await getDBConnection();
    await db.runAsync('DELETE FROM notes WHERE id = ?', [id]);
};


// --- Documents ---
export const getDocuments = async () => {
    const db = await getDBConnection();
    return await db.getAllAsync<DocumentFile>('SELECT * FROM documents ORDER BY created_at DESC');
};

export const importDocument = async () => {
    try {
        const result = await DocumentPicker.getDocumentAsync({
            copyToCacheDirectory: true,
            type: '*/*'
        });

        if (result.canceled) return null;

        const asset = result.assets[0];
        await ensureDirExists();

        // Copy to internal storage
        const fileName = `${Date.now()}_${asset.name}`;
        const newPath = DOCS_DIR + fileName;

        await FileSystem.copyAsync({
            from: asset.uri,
            to: newPath
        });

        // Save metadata to DB
        const db = await getDBConnection();
        const now = new Date().toISOString();
        const res = await db.runAsync(
            'INSERT INTO documents (name, uri, type, size, created_at) VALUES (?, ?, ?, ?, ?)',
            [asset.name, newPath, asset.mimeType || 'unknown', asset.size || 0, now]
        );

        return {
            id: res.lastInsertRowId,
            name: asset.name,
            uri: newPath,
            size: asset.size
        };

    } catch (e) {
        console.error("Import failed", e);
        throw e;
    }
};

export const deleteDocument = async (id: number, uri: string) => {
    try {
        const db = await getDBConnection();
        // 1. Delete from DB
        await db.runAsync('DELETE FROM documents WHERE id = ?', [id]);

        // 2. Delete file from storage
        const info = await FileSystem.getInfoAsync(uri);
        if (info.exists) {
            await FileSystem.deleteAsync(uri, { idempotent: true });
        }
    } catch (e) {
        console.error("Error deleting document:", e);
        // We generally allow it to fail silently if file is missing, but DB delete is key
    }
};
