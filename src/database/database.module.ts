import { Global, Module } from '@nestjs/common';
import { MigrationService } from './migrations/migration.service';
import { MongoService } from './mongo.service';

@Global()
@Module({
  providers: [MongoService, MigrationService],
  exports: [MongoService, MigrationService],
})
export class DatabaseModule {}
