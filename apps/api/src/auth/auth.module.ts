import { Module } from '@nestjs/common';
import { SupabaseModule } from '../supabase/supabase.module';
import { AdminGuard } from './admin.guard';
import { AuthController } from './auth.controller';

@Module({
  imports: [SupabaseModule],
  controllers: [AuthController],
  providers: [AdminGuard],
  exports: [AdminGuard],
})
export class AuthModule {}