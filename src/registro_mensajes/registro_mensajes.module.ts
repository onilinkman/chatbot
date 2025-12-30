import { Module } from '@nestjs/common';
import { RegistroMensajesService } from './registro_mensajes.service';
import { RegistroMensajesController } from './registro_mensajes.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RegistroMensaje } from './entities/registro_mensaje.entity';
import { Telefono } from 'src/telefono/entities/telefono.entity';

@Module({
    controllers: [RegistroMensajesController],
    imports: [TypeOrmModule.forFeature([RegistroMensaje, Telefono])],
    providers: [RegistroMensajesService],
    exports: [RegistroMensajesService],
})
export class RegistroMensajesModule {}
