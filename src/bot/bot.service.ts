import { Inject, Injectable } from '@nestjs/common';

import { RegistroAccionService } from 'src/registro_accion/registro_accion.service';
import { SesionWhatsappService } from 'src/sesion_whatsapp/sesion_whatsapp.service';

import { IBot } from './Ibot.service';
import { baileysService } from './baileys.service';

@Injectable()
export class BotService {
    constructor(
        private registroAccionService: RegistroAccionService,
        private sesionesWhatsapp: SesionWhatsappService,
        @Inject('IBot') private bot: IBot,
    ) {
        if (this.registroAccionService && this.sesionesWhatsapp) {
            this.bot.conectarAlIniciar();
            this.bot.startCleanupTask();
        }
    }

    private startCleanupTask() {
        this.bot.startCleanupTask();
    }

    conectarAlIniciar = async () => {
        await this.bot.conectarAlIniciar();
    };

    async generarNuevoQr(
        nombreSesion: string,
        callback: (qrUrl: string) => void,
    ) {
        await this.bot.generarNuevoQr(nombreSesion, callback);
    }

    async deleteSesionWhatsapp(id: number, eliminado: number) {
        try {
            return await this.bot.deleteSesionWhatsapp(id, eliminado);
        } catch (error) {
            throw error;
        }
    }

    async restoreSesionWhatsapp(id: number) {
        return await this.bot.restoreSesionWhatsapp(id);
    }

    async borrarArchivoSesion(nombreSesion: string) {
        await this.bot.borrarArchivoSesion(nombreSesion);
    }

    async conectarWhatsapp(
        nombreSesion: string,
        callback: (qrUrl: string) => void,
    ) {
        this.bot.conectarWhatsapp(nombreSesion, callback);
    }

    async enviarUrlImagen(
        nombreSesion: string,
        jid: string,
        url_image: string,
        descripcion: string,
    ) {
        return await this.bot.enviarUrlImagen(
            nombreSesion,
            jid,
            url_image,
            descripcion,
        );
    }

    async enviarUrlImagenOficial(
        nombreSesion: string,
        jid: string,
        url_image: string,
        descripcion: string,
        url_link: string,
        descripcion_link: string,
    ): Promise<'no inicio el servicio de whatsapp' | undefined> {
        return await this.bot.enviarUrlImagenOficial(
            nombreSesion,
            jid,
            url_image,
            descripcion,
            url_link,
            descripcion_link,
        );
    }

    async enviarArchivo(
        nombreSesion: string,
        nro_whatsapp: string,
        pathFile: string,
        nameFile: string,
    ) {
        return await this.bot.enviarArchivo(
            nombreSesion,
            nro_whatsapp,
            pathFile,
            nameFile,
        );
    }

    async enviarMensaje(
        nombreSesion: string,
        nro_whatsapp: string,
        mensaje: string,
    ) {
        return await this.bot.enviarMensaje(
            nombreSesion,
            nro_whatsapp,
            mensaje,
        );
    }

    async enviarArchivoDirecto(
        nombreSesion: string,
        nombreArchivo: string,
        nro_telefono: string,
        tipo: string,
        descripcion: string,
        documento: Buffer<ArrayBufferLike>,
    ) {
        return await this.bot.enviarArchivoDirecto(
            nombreSesion,
            nombreArchivo,
            nro_telefono,
            tipo,
            descripcion,
            documento,
        );
    }
}
