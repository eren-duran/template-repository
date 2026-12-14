import { Db } from 'mongodb';

export interface Migration {
  id: string;
  up(db: Db): Promise<void>;
}

export interface AppliedMigration {
  id: string;
  appliedAt: Date;
}
