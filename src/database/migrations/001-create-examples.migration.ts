import { Migration } from './migration';

export const createExamplesMigration: Migration = {
  id: '001-create-examples',
  async up(db) {
    const existing = await db.listCollections({ name: 'examples' }).toArray();
    if (existing.length === 0) {
      await db.createCollection('examples');
    }

    await db
      .collection('examples')
      .createIndex({ name: 1 }, { name: 'name_1' });
  },
};
