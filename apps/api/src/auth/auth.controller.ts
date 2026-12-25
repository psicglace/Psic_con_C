import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import { AdminGuard } from './admin.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly supabaseService: SupabaseService) {}

  @Get('me')
  @UseGuards(AdminGuard)
  getMe(@Req() req: any) {
    return {
      ok: true,
      id: req.user.id,
      email: req.user.email,
      role: req.user.app_metadata?.role,
    };
  }

  @Post('invite-client')
  @UseGuards(AdminGuard)
  async inviteClient(@Body() body: { email?: string; fullName?: string }) {
    const email = body?.email?.trim().toLowerCase();
    if (!email) {
      throw new BadRequestException('Client email is required');
    }

    const supabase = this.supabaseService.getClient();

    const { data, error } = await supabase.auth.admin.inviteUserByEmail(email, {
      data: body.fullName ? { full_name: body.fullName.trim() } : undefined,
    });

    if (error || !data.user) {
      throw new BadRequestException(
        error?.message ?? 'Could not invite client',
      );
    }

    // Assign the 'client' role in app_metadata (server-only, tamper-proof)
    const { error: roleError } = await supabase.auth.admin.updateUserById(
      data.user.id,
      {
        app_metadata: { role: 'client' },
      },
    );

    if (roleError) {
      throw new BadRequestException(
        `User invited, but failed to assign client role: ${roleError.message}`,
      );
    }

    return {
      ok: true,
      message: 'Client invitation sent.',
      client: {
        id: data.user.id,
        email: data.user.email,
        role: 'client',
      },
    };
  }
}