import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

@Injectable()
export class SupabaseService {
  private readonly client: SupabaseClient;
  private readonly supabaseUrl: string;
  private readonly supabaseSecretKey: string;

  constructor(private readonly configService: ConfigService) {
    const url = this.configService.get<string>('SUPABASE_URL');
    const secretKey = this.configService.get<string>('SUPABASE_SECRET_KEY');

    if (!url || !secretKey) {
      throw new Error(
        'Missing SUPABASE_URL or SUPABASE_SECRET_KEY in apps/api/.env',
      );
    }

    this.supabaseUrl = url;
    this.supabaseSecretKey = secretKey;

    this.client = createClient(this.supabaseUrl, this.supabaseSecretKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  }

  getClient(): SupabaseClient {
    return this.client;
  }

  async checkConnection() {
    try {
      const response = await fetch(`${this.supabaseUrl}/auth/v1/health`, {
        headers: {
          apikey: this.supabaseSecretKey,
        },
        signal: AbortSignal.timeout(5000),
      });

      return {
        ok: response.ok,
        supabaseStatus: response.status,
        message: response.ok
          ? 'NestJS -> Supabase connection verified.'
          : 'Supabase returned an error status.',
      };
    } catch {
      return {
        ok: false,
        supabaseStatus: 502,
        message: 'Could not reach Supabase from NestJS.',
      };
    }
  }
}