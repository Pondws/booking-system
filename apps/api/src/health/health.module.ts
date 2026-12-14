import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';
import { SecretController } from './secret.controller';

@Module({
  controllers: [HealthController, SecretController]
})
export class HealthModule {}
