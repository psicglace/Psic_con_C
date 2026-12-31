import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';

export interface CreateVocationalDto {
  stage: string;
  privateObservations?: string;
  sharedSummary?: string;
  isShared?: boolean;
}

export interface CreateMaterialDto {
  title: string;
  description?: string;
  resourceUrl?: string;
  dueDate?: string;
}

export interface CreateClientDto {
  email: string;
  fullName: string;
  phone?: string;
}

export interface CreateSessionDto {
  scheduledAt: string;
  status?: 'scheduled' | 'completed' | 'cancelled';
  clientSummary?: string;
}

export interface CreateNoteDto {
  content: string;
  noteDate?: string;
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

async findOneWithRecords(clientId: string) {
    const supabase = this.supabaseService.getClient();

    const { data: client, error: clientError } = await supabase
      .from('clients')
      .select('id, email, full_name, phone, status, created_at')
      .eq('id', clientId)
      .single();

    if (clientError || !client) {
      throw new NotFoundException('Client not found');
    }

    const [
      { data: sessions, error: sessionsError },
      { data: notes, error: notesError },
      { data: vocational, error: vocationalError },
      { data: materials, error: materialsError },
    ] = await Promise.all([
      supabase
        .from('sessions')
        .select('id, scheduled_at, status, client_summary, created_at')
        .eq('client_id', clientId)
        .order('scheduled_at', { ascending: false }),
      supabase
        .from('clinical_notes')
        .select('id, note_date, content, created_at')
        .eq('client_id', clientId)
        .order('note_date', { ascending: false }),
      supabase
        .from('vocational_processes')
        .select('id, stage, private_observations, shared_summary, is_shared, created_at')
        .eq('client_id', clientId)
        .order('created_at', { ascending: false }),
      supabase
        .from('shared_materials')
        .select('id, title, description, resource_url, due_date, is_completed, created_at')
        .eq('client_id', clientId)
        .order('created_at', { ascending: false }),
    ]);

    if (sessionsError) throw new BadRequestException(sessionsError.message);
    if (notesError) throw new BadRequestException(notesError.message);
    if (vocationalError) throw new BadRequestException(vocationalError.message);
    if (materialsError) throw new BadRequestException(materialsError.message);

    return {
      ok: true,
      client,
      sessions: sessions ?? [],
      clinicalNotes: notes ?? [],
      vocationalProcesses: vocational ?? [],
      sharedMaterials: materials ?? [],
    };
  }

  async createSession(clientId: string, dto: CreateSessionDto) {
    if (!dto?.scheduledAt) {
      throw new BadRequestException('scheduledAt is required');
    }

    const { data, error } = await this.supabaseService
      .getClient()
      .from('sessions')
      .insert({
        client_id: clientId,
        scheduled_at: dto.scheduledAt,
        status: dto.status ?? 'scheduled',
        client_summary: dto.clientSummary?.trim() || null,
      })
      .select('id, scheduled_at, status, client_summary, created_at')
      .single();

    if (error) {
      throw new BadRequestException(error.message);
    }

    return { ok: true, session: data };
  }

  async createClinicalNote(clientId: string, authorId: string, dto: CreateNoteDto) {
    const content = dto?.content?.trim();
    if (!content) {
      throw new BadRequestException('content is required');
    }

    const { data, error } = await this.supabaseService
      .getClient()
      .from('clinical_notes')
      .insert({
        client_id: clientId,
        author_id: authorId,
        note_date: dto.noteDate || undefined,
        content,
      })
      .select('id, note_date, content, created_at')
      .single();

    if (error) {
      throw new BadRequestException(error.message);
    }

    return { ok: true, note: data };
  }
  async createVocationalProcess(clientId: string, dto: CreateVocationalDto) {
    const stage = dto?.stage?.trim();
    if (!stage) {
      throw new BadRequestException('stage is required');
    }

    const { data, error } = await this.supabaseService
      .getClient()
      .from('vocational_processes')
      .insert({
        client_id: clientId,
        stage,
        private_observations: dto.privateObservations?.trim() || null,
        shared_summary: dto.sharedSummary?.trim() || null,
        is_shared: Boolean(dto.isShared),
      })
      .select('id, stage, private_observations, shared_summary, is_shared, created_at')
      .single();

    if (error) throw new BadRequestException(error.message);
    return { ok: true, vocationalProcess: data };
  }

  async toggleVocationalShare(clientId: string, vocationalId: string, isShared: boolean) {
    const { data, error } = await this.supabaseService
      .getClient()
      .from('vocational_processes')
      .update({ is_shared: Boolean(isShared) })
      .eq('id', vocationalId)
      .eq('client_id', clientId)
      .select('id, stage, private_observations, shared_summary, is_shared, created_at')
      .single();

    if (error) throw new BadRequestException(error.message);
    return { ok: true, vocationalProcess: data };
  }

  async createSharedMaterial(clientId: string, dto: CreateMaterialDto) {
    const title = dto?.title?.trim();
    if (!title) {
      throw new BadRequestException('title is required');
    }

    const { data, error } = await this.supabaseService
      .getClient()
      .from('shared_materials')
      .insert({
        client_id: clientId,
        title,
        description: dto.description?.trim() || null,
        resource_url: dto.resourceUrl?.trim() || null,
        due_date: dto.dueDate || null,
      })
      .select('id, title, description, resource_url, due_date, is_completed, created_at')
      .single();

    if (error) throw new BadRequestException(error.message);
    return { ok: true, material: data };
  }
}