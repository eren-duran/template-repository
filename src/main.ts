import { NestFactory } from '@nestjs/core';
import { Logging } from 'erdis-toolkit';
import { AppModule } from './app.module';
import { setupApp } from './setup-app';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableShutdownHooks();
  const { port } = setupApp(app);
  await app.listen(port);
  Logging.info(`Application is up and running at: ${port}`);
}

bootstrap().catch((error: unknown) => {
  Logging.error(error);
  process.exit(1);
});
