import * as SQLite from 'expo-sqlite';

const DB_NAME = 'offline_life_manager.db';

let dbInstance: SQLite.SQLiteDatabase | null = null;
let dbConnectionPromise: Promise<SQLite.SQLiteDatabase> | null = null;

export const getDBConnection = async () => {
    if (dbInstance) {
        return dbInstance;
    }

    if (dbConnectionPromise) {
        return dbConnectionPromise;
    }

    dbConnectionPromise = (async () => {
        try {
            const db = await SQLite.openDatabaseAsync(DB_NAME);
            dbInstance = db;
            return db;
        } catch (error) {
            console.error('Error opening database', error);
            dbConnectionPromise = null; // Allow retrying
            throw error;
        }
    })();

    return dbConnectionPromise;
};

export const resetDatabaseConnection = async () => {
    if (dbInstance) {
        try {
            await dbInstance.closeAsync();
        } catch (e) {
            console.warn('Error closing database connection', e);
        }
        dbInstance = null;
        dbConnectionPromise = null;
    }
};

export const initDatabase = async () => {
    try {
        console.log('[DB] Initializing database...');
        const db = await getDBConnection();
        // Create tables
        await db.execAsync(`
      PRAGMA journal_mode = WAL;
      
      CREATE TABLE IF NOT EXISTS categories (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          color TEXT NOT NULL,
          icon TEXT
      );
  
      CREATE TABLE IF NOT EXISTS tasks (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL,
          description TEXT,
          due_date TEXT,
          priority TEXT CHECK(priority IN ('Low', 'Medium', 'High')) DEFAULT 'Medium',
          category_id INTEGER,
          is_completed BOOLEAN DEFAULT 0,
          completed_at TEXT,
          reminder_time TEXT,
          tags TEXT, -- JSON array of tag IDs
          FOREIGN KEY (category_id) REFERENCES categories (id)
      );



      -- ... (rest of tables)
      
      -- Ensure expenses exists
       CREATE TABLE IF NOT EXISTS expense_categories (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          color TEXT NOT NULL,
          icon TEXT,
          budget_limit REAL DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS expenses (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          amount REAL NOT NULL,
          category_id INTEGER,
          date TEXT NOT NULL,
          note TEXT,
          payment_mode TEXT,
          FOREIGN KEY (category_id) REFERENCES expense_categories (id)
      );
      
      -- Ensure others exist
      CREATE TABLE IF NOT EXISTS habits (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          frequency TEXT DEFAULT 'Daily',
          reminder_time TEXT,
          color TEXT,
          archived BOOLEAN DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS habit_logs (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          habit_id INTEGER,
          date TEXT NOT NULL,
          status TEXT DEFAULT 'completed',
          FOREIGN KEY (habit_id) REFERENCES habits (id)
      );

      CREATE TABLE IF NOT EXISTS medicines (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          dosage TEXT,
          frequency TEXT,
          reminder_time TEXT,
          is_active BOOLEAN DEFAULT 1
      );

      CREATE TABLE IF NOT EXISTS medicine_intake_history (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          medicine_id INTEGER,
          taken_at TEXT,
          status TEXT DEFAULT 'Taken', 
          FOREIGN KEY (medicine_id) REFERENCES medicines (id)
      );

      CREATE TABLE IF NOT EXISTS health_notes (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          date TEXT NOT NULL,
          title TEXT,
          content TEXT,
          type TEXT DEFAULT 'General'
      );

      CREATE TABLE IF NOT EXISTS emergency_info (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          blood_group TEXT,
          allergies TEXT,
          contacts TEXT
      );

      CREATE TABLE IF NOT EXISTS vitals (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          type TEXT NOT NULL, -- 'Blood Pressure', 'Weight', 'Glucose', etc.
          value TEXT NOT NULL,
          unit TEXT,
          date TEXT NOT NULL,
          time TEXT,
          note TEXT
      );
      
      CREATE TABLE IF NOT EXISTS goals (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL,
          description TEXT,
          deadline TEXT,
          progress INTEGER DEFAULT 0,
          is_completed BOOLEAN DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS milestones (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          goal_id INTEGER,
          title TEXT NOT NULL,
          is_completed BOOLEAN DEFAULT 0,
          FOREIGN KEY (goal_id) REFERENCES goals (id)
      );
      
       CREATE TABLE IF NOT EXISTS folders (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          type TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS notes (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT,
          content TEXT,
          folder_id INTEGER,
          is_pinned BOOLEAN DEFAULT 0,
          updated_at TEXT,
          tags TEXT, -- JSON array of tag IDs
          FOREIGN KEY (folder_id) REFERENCES folders (id)
      );

      CREATE TABLE IF NOT EXISTS documents (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          uri TEXT NOT NULL,
          type TEXT,
          size INTEGER,
          folder_id INTEGER,
          created_at TEXT,
          FOREIGN KEY (folder_id) REFERENCES folders (id)
      );

      -- STUDENT LIFE MANAGEMENT TABLES
      
      CREATE TABLE IF NOT EXISTS subjects (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          code TEXT,
          color TEXT,
          icon TEXT,
          professor TEXT,
          room TEXT
      );

      CREATE TABLE IF NOT EXISTS assignments (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          subject_id INTEGER,
          title TEXT NOT NULL,
          description TEXT,
          due_date TEXT,
          priority TEXT DEFAULT 'Medium', -- Low, Medium, High
          status TEXT DEFAULT 'Pending', -- Pending, Completed
          grade TEXT,
          FOREIGN KEY (subject_id) REFERENCES subjects (id)
      );

      CREATE TABLE IF NOT EXISTS exams (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          subject_id INTEGER,
          title TEXT NOT NULL,
          date TEXT,
          time TEXT,
          location TEXT,
          syllabus TEXT,
          study_status TEXT DEFAULT 'Not Started', -- Not Started, Studying, Ready
          FOREIGN KEY (subject_id) REFERENCES subjects (id)
      );

      CREATE TABLE IF NOT EXISTS timetable (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          subject_id INTEGER,
          day_of_week TEXT NOT NULL, -- Monday, Tuesday...
          start_time TEXT NOT NULL,
          end_time TEXT NOT NULL,
          type TEXT DEFAULT 'Lecture', -- Lecture, Lab, Tutorial
          room TEXT,
          FOREIGN KEY (subject_id) REFERENCES subjects (id)
      );

      CREATE TABLE IF NOT EXISTS focus_sessions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          date TEXT NOT NULL,
          duration INTEGER NOT NULL, -- in minutes
          subject_id INTEGER,
          note TEXT,
          FOREIGN KEY (subject_id) REFERENCES subjects (id)
      );

       CREATE TABLE IF NOT EXISTS user_stats (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          level INTEGER DEFAULT 1,
          current_xp INTEGER DEFAULT 0,
          total_xp INTEGER DEFAULT 0,
          current_streak INTEGER DEFAULT 0,
          last_activity_date TEXT
      );

      CREATE TABLE IF NOT EXISTS mood_entries (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          date TEXT NOT NULL,
          rating INTEGER NOT NULL,
          tags TEXT, -- JSON array
          note TEXT
      );

      CREATE TABLE IF NOT EXISTS user_unlocks (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          item_id TEXT NOT NULL,
          item_type TEXT NOT NULL, -- 'theme', 'badge'
          unlocked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          UNIQUE(item_id)
      );
    `);

        // Migrations
        try {
            await db.execAsync('ALTER TABLE tasks ADD COLUMN tags TEXT;');
        } catch (e) {
            // Column likely exists
        }

        try {
            await db.execAsync('ALTER TABLE notes ADD COLUMN tags TEXT;');
        } catch (e) {
            // Column likely exists
        }

        try {
            await db.execAsync('ALTER TABLE notes ADD COLUMN type TEXT DEFAULT "text";');
        } catch (e) { }

        try {
            await db.execAsync('ALTER TABLE notes ADD COLUMN media_uri TEXT;');
        } catch (e) { }

        try {
            await db.execAsync('ALTER TABLE habits ADD COLUMN category TEXT;');
        } catch (e) { }

        try {
            await db.execAsync('ALTER TABLE habits ADD COLUMN icon TEXT;');
        } catch (e) { }

        console.log('[DB] Database initialized successfully');
        return db;
    } catch (error) {
        console.error('[DB] Database initialization failed:', error);
        throw error;
    }
};
