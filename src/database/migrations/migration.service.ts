import { Injectable } from '@nestjs/common';
import { IModule } from 'erdis-toolkit';
import { MongoService } from '../mongo.service';
import { migrations } from './migrations';
import { runMigrations } from './migration.runner';

@Injectable()
export class MigrationService implements IModule {
  startPriority = 1;
  shutdownPriority = 4;

  constructor(private readonly mongo: MongoService) {}

  async load() {
    await runMigrations(this.mongo.getDb(), migrations);
  }

  shutdown() {
    return Promise.resolve();
  }
}
