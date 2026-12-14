import { Db } from 'mongodb';
import { AppliedMigration, Migration } from './migration';
import { runMigrations } from './migration.runner';

describe('runMigrations', () => {
  function createDb(applied: AppliedMigration[] = []) {
    const store = applied;
    const db = {
      collection: () => ({
        createIndex: () => Promise.resolve('id_1'),
        find: () => ({
          toArray: () => Promise.resolve(store.map((row) => ({ ...row }))),
        }),
        insertOne: (document: AppliedMigration) => {
          store.push(document);
          return Promise.resolve({ acknowledged: true });
        },
      }),
    };

    return { db: db as unknown as Db, store };
  }

  it('runs only migrations that have not been applied', async () => {
    const ran: string[] = [];
    const definitions: Migration[] = [
      {
        id: '002-second',
        up: () => {
          ran.push('002-second');
          return Promise.resolve();
        },
      },
      {
        id: '001-first',
        up: () => {
          ran.push('001-first');
          return Promise.resolve();
        },
      },
    ];
    const { db, store } = createDb([
      { id: '001-first', appliedAt: new Date('2026-01-01') },
    ]);

    const result = await runMigrations(db, definitions);

    expect(result).toEqual(['002-second']);
    expect(ran).toEqual(['002-second']);
    expect(store.map((row) => row.id)).toEqual(['001-first', '002-second']);
  });

  it('does not record a migration when it fails', async () => {
    const definitions: Migration[] = [
      {
        id: '001-fails',
        up: () => Promise.reject(new Error('migration failed')),
      },
    ];
    const { db, store } = createDb();

    await expect(runMigrations(db, definitions)).rejects.toThrow(
      'migration failed',
    );
    expect(store).toEqual([]);
  });
});
