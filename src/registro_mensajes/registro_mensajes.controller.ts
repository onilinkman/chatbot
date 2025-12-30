import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { RegistroMensajesService } from './registro_mensajes.service';
import { CreateRegistroMensajeDto } from './dto/create-registro_mensaje.dto';
import { UpdateRegistroMensajeDto } from './dto/update-registro_mensaje.dto';

@Controller('registro-mensajes')
export class RegistroMensajesController {
  constructor(private readonly registroMensajesService: RegistroMensajesService) {}

  @Post()
  create(@Body() createRegistroMensajeDto: CreateRegistroMensajeDto) {
    return this.registroMensajesService.create(createRegistroMensajeDto);
  }

  @Get()
  findAll() {
    return this.registroMensajesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.registroMensajesService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateRegistroMensajeDto: UpdateRegistroMensajeDto) {
    return this.registroMensajesService.update(+id, updateRegistroMensajeDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.registroMensajesService.remove(+id);
  }
}
