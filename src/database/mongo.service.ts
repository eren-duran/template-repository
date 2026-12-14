import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IModule, Logging } from 'erdis-toolkit';
import { Collection, Db, Document, MongoClient } from 'mongodb';
import { MongoConfig } from '../config/configuration';

@Injectable()
export class MongoService implements IModule {
  startPriority = 0;
  shutdownPriority = 5;

  private client: MongoClient;
  private db: Db | undefined;
  private checkInterval: NodeJS.Timeout | undefined;

  constructor(private configService: ConfigService) {
    const mongoConfig = this.configService.get<MongoConfig>('mongo');
    const nodeEnv = this.configService.get<string>('app.nodeEnv');

    if (!mongoConfig) {
      throw new Error('MongoConfig could not be found!');
    }
    const { ip, user, password, db } = mongoConfig;

    const connectionString =
      nodeEnv === 'dev'
        ? `mongodb://${user}:${password}@${ip}/${db}?authSource=admin`
        : `mongodb+srv://${user}:${password}@${ip}/${db}?retryWrites=true&w=majority`;

    this.client = new MongoClient(connectionString, {
      serverSelectionTimeoutMS: 10000,
    });
  }

  async load() {
    await this.connect(true);
    this.startConnectionCheck();
  }

  async shutdown() {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
    }
    await this.client?.close();
    Logging.info('MongoDB closed');
  }

  private async connect(shouldRetry: boolean = false) {
    try {
      await this.client.connect();
      await this.client.db().command({ ping: 1 });
      this.db = this.client.db();
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      Logging.error(`MongoDB connection failed: ${errorMessage}`);
      if (shouldRetry) {
        await new Promise((resolve) => setTimeout(resolve, 10000));
        await this.connect(true);
      }
    }
  }

  private startConnectionCheck() {
    this.checkInterval = setInterval(() => {
      void this.ping();
    }, 60000);
  }

  private async ping() {
    try {
      await this.client.db().command({ ping: 1 });
    } catch (error) {
      Logging.error(
        `MongoDB connection lost, attempting to reconnect: ${error}`,
      );
      await this.connect();
    }
  }

  getDb(): Db {
    if (!this.db) {
      this.db = this.client.db();
    }
    return this.db;
  }

  getCollection<T extends Document>(collection: string): Collection<T> {
    if (!this.db) {
      this.db = this.client.db();
    }
    return this.db.collection<T>(collection);
  }
}
