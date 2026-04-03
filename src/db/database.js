import * as SQLite from 'expo-sqlite';

const db = SQLite.openDatabaseSync('finance.db');

export const initDatabase = () => {
  
  db.execSync(`
    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      amount REAL,
      type TEXT,
      category TEXT,
      note TEXT,
      date TEXT
    );
  `);

  
  db.execSync(`
    CREATE TABLE IF NOT EXISTS goals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      target REAL,
      saved REAL DEFAULT 0,
      icon TEXT
    );
  `);

  
  try {
    db.execSync(`ALTER TABLE transactions ADD COLUMN note TEXT;`);
  } catch (e) {
    
  }
};



export const insertGoal = (name, target, icon) => {
  return db.runSync(
    'INSERT INTO goals (name, target, icon, saved) VALUES (?, ?, ?, ?)',
    [name, target, icon, 0]
  );
};

export const fetchGoals = () => {
  return db.getAllSync('SELECT * FROM goals ORDER BY id DESC');
};

export const deleteGoalDb = (id) => {
  return db.runSync('DELETE FROM goals WHERE id = ?', [id]);
};


export const updateGoalSaving = (id, amount) => {
  return db.runSync(
    'UPDATE goals SET saved = saved + ? WHERE id = ?',
    [amount, id]
  );
};

export const insertTransaction = (amount, type, category, note, date) => {
  return db.runSync(
    'INSERT INTO transactions (amount, type, category, note, date) VALUES (?, ?, ?, ?, ?)',
    [amount, type, category, note, date]
  );
};

export const fetchTransactions = () => {
  return db.getAllSync('SELECT * FROM transactions ORDER BY id DESC');
};

export const deleteTransactionDb = (id) => {
  return db.runSync('DELETE FROM transactions WHERE id = ?', [id]);
};

export const clearAllTransactionsDb = () => {
  db.runSync('DELETE FROM transactions');
  db.runSync('DELETE FROM goals'); 
};