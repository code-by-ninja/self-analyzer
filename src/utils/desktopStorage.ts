
import { isTauri } from '@tauri-apps/api/core';
import Database from '@tauri-apps/plugin-sql';
import type { LifeOSData } from '../types';

const DATABASE_URL = 'sqlite:personal_trainer.db';

let databasePromise: Promise<Database> | null = null;
let saveQueue: Promise<void> = Promise.resolve();

async function getDatabase(): Promise<Database> {
  if (!databasePromise) {
    databasePromise = Database.load(DATABASE_URL).catch((error) => {
      databasePromise = null;
      throw error;
    });
  }

  return databasePromise;
}

export function isDesktopApp(): boolean {
  return isTauri();
}

export async function initializeDesktopStorage(): Promise<void> {
  if (!isDesktopApp()) return;

  const db = await getDatabase();

  await db.execute(`
    CREATE TABLE IF NOT EXISTS app_state (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      data TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);
}

export async function loadDesktopData(): Promise<LifeOSData | null> {
  if (!isDesktopApp()) {
    throw new Error('SQLite storage is only available in the desktop application.');
  }

  await initializeDesktopStorage();

  const db = await getDatabase();

  const rows = await db.select<Array<{ data: string }>>(
    'SELECT data FROM app_state WHERE id = 1'
  );

  if (rows.length === 0) return null;

  const parsed: unknown = JSON.parse(rows[0].data);

  return parsed as LifeOSData;
}

export async function saveDesktopData(data: LifeOSData): Promise<void> {
  if (!isDesktopApp()) {
    throw new Error('SQLite storage is only available in the desktop application.');
  }

  const snapshot = JSON.stringify(data);

  const saveOperation = saveQueue.then(async () => {
    await initializeDesktopStorage();

    const db = await getDatabase();

    await db.execute(
      `INSERT INTO app_state (id, data, updated_at)
       VALUES (1, $1, $2)
       ON CONFLICT(id) DO UPDATE SET
         data = excluded.data,
         updated_at = excluded.updated_at`,
      [snapshot, new Date().toISOString()]
    );
  });

  saveQueue = saveOperation.catch((error) => {
    console.error('SQLite save operation failed.', error);
  });

  return saveOperation;
}