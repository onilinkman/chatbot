import { Injectable } from '@nestjs/common';
import { CreateRegistroMensajeDto } from './dto/create-registro_mensaje.dto';
import { UpdateRegistroMensajeDto } from './dto/update-registro_mensaje.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { RegistroMensaje } from './entities/registro_mensaje.entity';
import { Repository } from 'typeorm';
import { Telefono } from 'src/telefono/entities/telefono.entity';
import { logAlert } from 'src/Herramientas/herramienta.func';

@Injectable()
export class RegistroMensajesService {
    constructor(
        @InjectRepository(RegistroMensaje)
        private readonly registroMensajesRepository: Repository<RegistroMensaje>,
        @InjectRepository(Telefono)
        private readonly telefonoRepository: Repository<Telefono>,
    ) {}

    create(createRegistroMensajeDto: CreateRegistroMensajeDto) {
        return this.registroMensajesRepository.create(createRegistroMensajeDto);
    }

    async guardarMensaje(mensaje: string, nro_telefono: string, wa_id: string) {
        try {
            const rmdto = new CreateRegistroMensajeDto();
            rmdto.id_registro_mensaje = wa_id;
            rmdto.mensaje = mensaje.substring(0, 254);
            const oldT = await this.telefonoRepository.find({
                where: {
                    nro_telefono: nro_telefono,
                },
            });
            if (oldT && oldT.length > 0) {
                rmdto.id_telefono = oldT[0].id_telefono;
            } else {
                const t = new Telefono();
                t.nro_telefono = nro_telefono;
                const newTelefono = await this.telefonoRepository.save(t);
                rmdto.id_telefono = newTelefono.id_telefono;
            }
            const newcr = this.create(rmdto);
            const tt = new Telefono();
            tt.id_telefono = rmdto.id_telefono;
            newcr.telefono = tt;
            this.registroMensajesRepository.save(newcr);
        } catch (error) {
            const err = error as Error;
            logAlert(err);
        }
    }

    async findById(waid: string) {
        return this.registroMensajesRepository.find({
            where: { id_registro_mensaje: waid },
        });
    }

    findAll() {
        return `This action returns all registroMensajes`;
    }

    findOne(id: number) {
        return `This action returns a #${id} registroMensaje`;
    }

    update(id: number, updateRegistroMensajeDto: UpdateRegistroMensajeDto) {
        return `This action updates a #${id} registroMensaje`;
    }

    remove(id: number) {
        return `This action removes a #${id} registroMensaje`;
    }
}
