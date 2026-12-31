import { Body, Controller, Get, Param, Post, Req, UseGuards, Patch } from '@nestjs/common';
import { AdminGuard } from '../auth/admin.guard';
import {
  ClientsService,
  CreateClientDto,
  CreateNoteDto,
  CreateSessionDto,
  CreateVocationalDto,
  CreateMaterialDto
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

  @Post(':id/vocational-processes')
  createVocationalProcess(@Param('id') id: string, @Body() body: CreateVocationalDto) {
    return this.clientsService.createVocationalProcess(id, body);
  }

  @Patch(':id/vocational-processes/:vocationalId/share')
  toggleVocationalShare(
    @Param('id') id: string,
    @Param('vocationalId') vocationalId: string,
    @Body('isShared') isShared: boolean
  ) {
    return this.clientsService.toggleVocationalShare(id, vocationalId, isShared);
  }

  @Post(':id/shared-materials')
  createSharedMaterial(@Param('id') id: string, @Body() body: CreateMaterialDto) {
    return this.clientsService.createSharedMaterial(id, body);
  }
}