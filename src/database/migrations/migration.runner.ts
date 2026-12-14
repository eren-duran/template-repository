import { Logging } from 'erdis-toolkit';
import { Db } from 'mongodb';
import { AppliedMigration, Migration } from './migration';

const MIGRATIONS_COLLECTION = 'migrations';

export async function runMigrations(
  db: Db,
  definitions: Migration[],
): Promise<string[]> {
  const ids = definitions.map((migration) => migration.id);
  if (new Set(ids).size !== ids.length) {
    throw new Error('Duplicate migration id');
  }

  const collection = db.collection<AppliedMigration>(MIGRATIONS_COLLECTION);
  await collection.createIndex({ id: 1 }, { name: 'id_1', unique: true });

  const applied = await collection.find().toArray();
  const appliedIds = new Set(applied.map((row) => row.id));
  const ordered = [...definitions].sort((left, right) =>
    left.id.localeCompare(right.id),
  );
  const ran: string[] = [];

  for (const migration of ordered) {
    if (appliedIds.has(migration.id)) {
      continue;
    }

    await migration.up(db);
    await collection.insertOne({
      id: migration.id,
      appliedAt: new Date(),
    });
    ran.push(migration.id);
    Logging.info(`Applied migration ${migration.id}`);
  }

  if (ran.length === 0) {
    Logging.info('Migrations are up to date');
  }

  return ran;
}
