import { v4 as uuidv4 } from "uuid";
import { getDb, rowToPublic, type PublicAccount, type StoredAccount } from "./db";
import { fetchPlatformProfile } from "./platforms";
import type { AccountProfile, PlatformId } from "./platforms/types";

function selectAll(): StoredAccount[] {
  const db = getDb();
  return db
    .prepare(
      `SELECT id, platform, label, secret, profile_json as profileJson,
        last_synced_at as lastSyncedAt, last_error as lastError, created_at as createdAt
       FROM accounts ORDER BY platform, label`,
    )
    .all() as StoredAccount[];
}

function selectById(id: string): StoredAccount | undefined {
  const db = getDb();
  return db
    .prepare(
      `SELECT id, platform, label, secret, profile_json as profileJson,
        last_synced_at as lastSyncedAt, last_error as lastError, created_at as createdAt
       FROM accounts WHERE id = ?`,
    )
    .get(id) as StoredAccount | undefined;
}

export function listPublicAccounts(): PublicAccount[] {
  return selectAll().map(rowToPublic);
}

export function createAccount(input: {
  platform: PlatformId;
  label: string;
  secret: string;
  profile: AccountProfile;
}): PublicAccount {
  const db = getDb();
  const id = uuidv4();
  const now = Date.now();
  db.prepare(
    `INSERT INTO accounts (id, platform, label, secret, profile_json, last_synced_at, last_error, created_at)
     VALUES (?, ?, ?, ?, ?, ?, NULL, ?)`,
  ).run(
    id,
    input.platform,
    input.label.trim(),
    input.secret.trim(),
    JSON.stringify(input.profile),
    now,
    now,
  );
  return rowToPublic(selectById(id)!);
}

export async function refreshAccount(id: string): Promise<PublicAccount> {
  const row = selectById(id);
  if (!row) {
    throw new Error("Compte introuvable.");
  }

  const db = getDb();
  try {
    const profile = await fetchPlatformProfile(row.platform, row.secret);
    const now = Date.now();
    db.prepare(
      `UPDATE accounts SET profile_json = ?, last_synced_at = ?, last_error = NULL WHERE id = ?`,
    ).run(JSON.stringify(profile), now, id);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Synchronisation impossible.";
    db.prepare(`UPDATE accounts SET last_error = ? WHERE id = ?`).run(
      message,
      id,
    );
    throw error;
  }

  return rowToPublic(selectById(id)!);
}

export async function refreshAllAccounts(): Promise<PublicAccount[]> {
  const rows = selectAll();
  for (const row of rows) {
    try {
      await refreshAccount(row.id);
    } catch {
      /* erreur déjà enregistrée sur la ligne */
    }
  }
  return listPublicAccounts();
}

export function deleteAccount(id: string): boolean {
  const db = getDb();
  const result = db.prepare(`DELETE FROM accounts WHERE id = ?`).run(id);
  return result.changes > 0;
}

export async function verifyAndPreview(
  platform: PlatformId,
  secret: string,
): Promise<AccountProfile> {
  return fetchPlatformProfile(platform, secret);
}