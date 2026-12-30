import { Controller, Get, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { SupabaseModule } from './supabase/supabase.module';
import { SupabaseService } from './supabase/supabase.service';
import { AuthModule } from './auth/auth.module';
import { ClientsModule } from './clients/clients.module';

@Controller('health')
class HealthController {
  constructor(private readonly supabaseService: SupabaseService) {}

  @Get()
  check() {
    return { status: 'ok', service: 'psicologia-con-cecil-api' };
  }

  @Get('supabase')
  async checkSupabase() {
    return this.supabaseService.checkConnection();
  }
}

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    SupabaseModule,
    AuthModule,
    ClientsModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}