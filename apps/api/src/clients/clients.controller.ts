import { Body, Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { AdminGuard } from '../auth/admin.guard';
import {
  ClientsService,
  CreateClientDto,
  CreateNoteDto,
  CreateSessionDto,
} from './clients.service';

@Controller('clients')
@UseGuards(AdminGuard)
export class ClientsController {
  constructor(private readonly clientsService: ClientsService) {}

  @Get()
  findAll() {
    return this.clientsService.findAll();
  }

  @Post()
  create(@Body() body: CreateClientDto) {
    return this.clientsService.create(body);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.clientsService.findOneWithRecords(id);
  }

  @Post(':id/sessions')
  createSession(@Param('id') id: string, @Body() body: CreateSessionDto) {
    return this.clientsService.createSession(id, body);
  }

  @Post(':id/notes')
  createNote(
    @Param('id') id: string,
    @Req() req: { user: { id: string } },
    @Body() body: CreateNoteDto,
  ) {
    return this.clientsService.createClinicalNote(id, req.user.id, body);
  }
}