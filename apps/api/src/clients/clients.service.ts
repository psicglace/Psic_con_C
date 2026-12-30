import { BadRequestException, Injectable } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';

export interface CreateClientDto {
  email: string;
  fullName: string;
  phone?: string;
}

@Injectable()
export class ClientsService {
  constructor(private readonly supabaseService: SupabaseService) {}

  async findAll() {
    const { data, error } = await this.supabaseService
      .getClient()
      .from('clients')
      .select('id, email, full_name, phone, status, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      throw new BadRequestException(error.message);
    }

    return { ok: true, clients: data };
  }

  async create(dto: CreateClientDto) {
    const email = dto?.email?.trim().toLowerCase();
    const fullName = dto?.fullName?.trim();

    if (!email || !fullName) {
      throw new BadRequestException('email and fullName are required');
    }

    const { data, error } = await this.supabaseService
      .getClient()
      .from('clients')
      .insert({
        email,
        full_name: fullName,
        phone: dto.phone?.trim() || null,
      })
      .select('id, email, full_name, phone, status, created_at')
      .single();

    if (error) {
      throw new BadRequestException(error.message);
    }

    return { ok: true, client: data };
  }
}