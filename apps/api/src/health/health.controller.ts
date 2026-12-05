import { Controller, Get } from '@nestjs/common';
import { HealthResponse, HealthResponseSchema } from '@elearning/shared';

@Controller('health')
export class HealthController {
  @Get()
  check(): HealthResponse {
    return HealthResponseSchema.parse({
      status: 'ok',
      service: 'elearning-api',
      timestamp: new Date().toISOString(),
      version: '0.1.0',
    });
  }
}
