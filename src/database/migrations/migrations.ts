import { createExamplesMigration } from './001-create-examples.migration';
import { Migration } from './migration';

export const migrations: Migration[] = [createExamplesMigration];
