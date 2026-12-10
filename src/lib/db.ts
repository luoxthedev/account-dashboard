import Database from "better-sqlite3";
import fs from "fs";
import path from "path";
import type { AccountProfile, PlatformId } from "./platforms/types";

export type StoredAccount = {
  id: string;
  platform: PlatformId;
  label: string;
  secret: string;
  profileJson: string | null;
  lastSyncedAt: number | null;
  lastError: string | null;
  createdAt: number;
};

export type PublicAccount = {
  id: string;
  platform: PlatformId;
  label: string;
  profile: AccountProfile | null;
  lastSyncedAt: number | null;
  lastError: string | null;
  createdAt: number;
};

const globalForDb = globalThis as unknown as {
  __accountVaultDb?: Database.Database;
};

function resolveDatabaseDir(): string {
  if (process.env.DATABASE_DIR?.trim()) {
    return process.env.DATABASE_DIR.trim();
  }
  // Vercel (serverless) : seul /tmp est inscriptible ; les données peuvent être réinitialisées au redéploiement.
  if (process.env.VERCEL) {
    return "/tmp/account-vault/data";
  }
  return path.join(process.cwd(), "data");
}

function databasePath(): string {
  const dir = resolveDatabaseDir();
  fs.mkdirSync(dir, { recursive: true });
  return path.join(dir, "accounts.db");
}

function initialize(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS accounts (
      id TEXT PRIMARY KEY,
      platform TEXT NOT NULL,
      label TEXT NOT NULL,
      secret TEXT NOT NULL,
      profile_json TEXT,
      last_synced_at INTEGER,
      last_error TEXT,
      created_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_accounts_platform ON accounts(platform);
  `);
}

export function getDb(): Database.Database {
  if (globalForDb.__accountVaultDb) {
    return globalForDb.__accountVaultDb;
  }
  const db = new Database(databasePath());
  db.pragma("journal_mode = WAL");
  initialize(db);
  globalForDb.__accountVaultDb = db;
  return db;
}

export function rowToPublic(row: StoredAccount): PublicAccount {
  let profile: AccountProfile | null = null;
  if (row.profileJson) {
    try {
      profile = JSON.parse(row.profileJson) as AccountProfile;
    } catch {
      profile = null;
    }
  }
  return {
    id: row.id,
    platform: row.platform,
    label: row.label,
    profile,
    lastSyncedAt: row.lastSyncedAt,
    lastError: row.lastError,
    createdAt: row.createdAt,
  };
}