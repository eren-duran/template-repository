import {
  Module,
  OnApplicationBootstrap,
  OnApplicationShutdown,
} from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { Logging, ModuleManager } from 'erdis-toolkit';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { configuration } from './config/configuration';
import { validateEnv } from './config/env.validation';
import { DatabaseModule } from './database/database.module';
import { MigrationService } from './database/migrations/migration.service';
import { MongoService } from './database/mongo.service';
import { ExampleModule } from './example/example.module';
import { HealthModule } from './health/health.module';

const MAX_SHUTDOWN_TIME = 60000;

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateEnv,
      load: [configuration],
    }),
    DatabaseModule,
    HealthModule,
    ExampleModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule
  implements OnApplicationBootstrap, OnApplicationShutdown
{
  private readonly moduleManager: ModuleManager;

  constructor(mongoService: MongoService, migrationService: MigrationService) {
    this.moduleManager = new ModuleManager(
      [mongoService, migrationService],
      MAX_SHUTDOWN_TIME,
    );
  }

  async onApplicationBootstrap(): Promise<void> {
    try {
      await this.moduleManager.bootstrapApplication();
    } catch (error) {
      Logging.error(`Application is crashed: ${error}`);
      throw error;
    }
  }

  async onApplicationShutdown(): Promise<void> {
    Logging.info('Application is terminating.');
    await this.moduleManager.handleShutdown();
  }
}
