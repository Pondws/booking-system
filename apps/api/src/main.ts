import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { Env } from './config/env.schema';
import { StandardSchemaValidationPipe } from '@nestjs/common';
import cookieParser from "cookie-parser";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get<ConfigService<Env, true>>(ConfigService);
  
  app.setGlobalPrefix("api/v1");
  app.enableCors({ origin: config.get("CORS_ORIGINS", { infer: true }) });
  app.useGlobalPipes(new StandardSchemaValidationPipe());
  app.enableShutdownHooks();
  app.getHttpAdapter().getInstance().disable("x-powered-by")
  app.use(cookieParser());
  
  await app.listen(config.get("PORT", { infer: true }));
}
void bootstrap();
