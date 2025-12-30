import { Client, LocalAuth, Message, MessageMedia } from 'whatsapp-web.js';
import { IBot } from './Ibot.service';
import { RegistroAccionService } from 'src/registro_accion/registro_accion.service';
import { SesionWhatsappService } from 'src/sesion_whatsapp/sesion_whatsapp.service';
import { SesionWhatsapp } from 'src/sesion_whatsapp/entities/sesion_whatsapp.entity';
import { Injectable, NotFoundException } from '@nestjs/common';
import QRCode from 'qrcode';
//import qrcode2 from 'qrcode-terminal';
import { logAlert } from 'src/Herramientas/herramienta.func';
import { RespuestaTelefonoRegistroDto } from 'src/registro_accion/dto/respuesta-telefono-registro.dto';
import { fetchBaileysImage } from './tools/fetchBaylisImg';
import fs from 'fs';

@Injectable()
export class WebWhatsappService implements IBot {
    private mapSock: Map<String, Client> = new Map();
    private mapResponseText: Map<string, string> = new Map();

    constructor(
        private registroAccionService: RegistroAccionService,
        private sesionesWhatsapp: SesionWhatsappService,
    ) {
        /* this.conectarAlIniciar();
			this.startCleanupTask(); */
    }

    startCleanupTask(): void {
        setInterval(
            () => {
                this.mapResponseText.clear();
            },
            5 * 60 * 1000,
        );
    }

    async conectarAlIniciar(): Promise<void> {
        const sw = await this.sesionesWhatsapp.findAll();
        sw.forEach((value) => {
            this.conectarWhatsapp(value.nombre_sesion, (qrUrl) => {});
        });
    }

    async generarNuevoQr(
        nombreSesion: string,
        callback: (qrUrl: string) => void,
    ): Promise<void> {
        await this.borrarArchivoSesion(nombreSesion);
        await this.conectarWhatsapp(nombreSesion, callback);
    }

    async deleteSesionWhatsapp(
        id: number,
        eliminado: number,
    ): Promise<SesionWhatsapp> {
        try {
            const sw = await this.sesionesWhatsapp.findOne(id);
            if (!sw) throw new NotFoundException('Sesion no encontrada');
            await this.borrarArchivoSesion(sw.nombre_sesion);
            return await this.sesionesWhatsapp.deleteBySession(sw, eliminado);
        } catch (error) {
            throw error;
        }
    }

    async restoreSesionWhatsapp(id: number) {
        return await this.sesionesWhatsapp.deleteById(id, 0);
    }

    async borrarArchivoSesion(nombreSesion: string) {
        const sock = this.mapSock.get(nombreSesion);

        if (sock) {
            try {
                if (sock.pupPage && !sock.pupPage.isClosed()) {
                    await sock.logout();
                }
            } catch (e) {
                console.log('⚠️ Error en logout:', e);
            }
            this.mapSock.delete(nombreSesion);
        }

        const fs = require('fs');
        const path = `./${nombreSesion}`;
        if (fs.existsSync(path)) {
            fs.rmSync(path, { recursive: true, force: true });
        }
    }

    async conectarWhatsapp(
        nombreSesion: string,
        callback: (qrUrl: string) => void,
    ): Promise<void> {
        let sock: Client | null | undefined = null;
        console.log(process.env.DIR_CHROMIUM);
        if (!this.mapSock?.get(nombreSesion)) {
            sock = new Client({
                authStrategy: new LocalAuth({
                    clientId: nombreSesion,
                    dataPath: './' + nombreSesion,
                }),
                puppeteer: {
                    headless: true,
                    executablePath:
                        process.env.DIR_CHROMIUM ??
                        'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
                    args: [
                        '--no-sandbox',
                        '--disable-setuid-sandbox',
                        '--disable-dev-shm-usage', // útil en Docker
                        '--disable-gpu',
                        '--user-data-dir=/tmp/whatsapp_profile',
                    ],
                },
            });
            this.mapSock.set(nombreSesion, sock);
        } else {
            sock = this.mapSock.get(nombreSesion);
        }

        if (!sock) return;

        sock.on('qr', async (qr: string) => {
            try {
                //qrcode2.generate(qr, { small: true });//para generar en la terminal
                const dataUrl = await QRCode.toDataURL(qr);
                callback(dataUrl.split(',')[1]);
            } catch (error) {
                console.log('Error al generar qr', error);
                callback(qr);
            }
        });

        sock.on('ready', () => {
            console.log(`✅ cliente ${nombreSesion} listo!`);
        });

        sock.on('auth_failure', async (msg) => {
            console.log(`⚠️ Error de autenticación ${nombreSesion}:`, msg);
            setTimeout(
                () => this.conectarWhatsapp(nombreSesion, callback),
                2000,
            );
        });

        sock.on('message', async (msg: Message) => {
            const id = msg.from;

            if (msg.fromMe || id.includes('@g.us') || id.includes('@broadcast'))
                return;

            await this.recibirMensaje(msg, nombreSesion);
        });

        sock.on('disconnected', async (reason) => {
            console.log(`🚪 Cliente ${nombreSesion} desconectado:`, reason);
            try {
                await sock.destroy();
            } catch (e) {
                console.log('error en disconnected', e);
            }

            this.mapSock.delete(nombreSesion);
        });

        try {
            sock.initialize();
        } catch (error) {
            console.log(`Error para la sesion ${nombreSesion}`, error);
        }
    }

    getTextoMensaje(msg: Message): string {
        if (!msg) return '';

        // Mensaje de texto normal (incluye captions de imágenes/videos)
        if (msg.body) return msg.body;

        // Mensaje de botón (button response)
        if (msg.type === 'buttons_response') {
            return msg.selectedButtonId || '';
        }

        // Mensaje de lista (list response)
        if (msg.type === 'list_response') {
            return msg.selectedRowId || '';
        }

        // Otros tipos (sticker, audio, location, etc.) generalmente no tienen texto
        return '';
    }

    async recibirMensaje(mensaje: Message, nombreSesion: string) {
        try {
            const jid = mensaje.from;
            const msj = this.getTextoMensaje(mensaje);
            const sock = this.mapSock.get(nombreSesion);
            if (!sock || !jid) throw new Error('Error al buscar cliente');
            const rtr = new RespuestaTelefonoRegistroDto();
            rtr.nro_telefono = jid.split('@')[0];
            rtr.mensaje = msj;
            const ra = await this.registroAccionService.registroAccion(
                rtr,
                nombreSesion,
            );
            if (ra.status == 405) {
                return;
            }
            if (ra.status == 222 && typeof ra.body == 'string') {
                this.enviarArchivo(nombreSesion, jid, ra.body, ra.message);
                return;
            }

            if (ra.status == 223 && typeof ra.body == 'object') {
                this.enviarUrlImagen(
                    nombreSesion,
                    jid,
                    ra.body['url_image'],
                    ra.body.descripcion,
                );
                return;
            }

            if (ra.status == 224 && typeof ra.body == 'object') {
                await sock.sendMessage(
                    jid,
                    ra.body.descripcion + '\n' + (ra.body['text'] ?? ''),
                );
                return;
            }

            if (
                (!this.mapResponseText.get(jid) ||
                    this.mapResponseText.get(jid) != ra.body) &&
                typeof ra.body == 'string'
            ) {
                this.mapResponseText.set(jid, ra.body);
                await sock.sendMessage(jid, ra.body);
            }
        } catch (err) {
            let error = err as Error;
            logAlert('Hubo un error al enviar mensaje: ' + error.message);
        }

        //mensaje.key.fromMe   --si el mensaje viene de mi mismo
    }

    async enviarUrlImagen(
        nombreSesion: string,
        jid: string,
        url_image: string,
        descripcion: string,
    ) {
        if (!url_image) {
            try {
                this.enviarMensaje(
                    nombreSesion,
                    jid,
                    'No se genero la url correctamente',
                );
            } catch (error) {
                logAlert(error);
            }
            return;
        }
        try {
            const sock = this.mapSock.get(nombreSesion);
            if (!sock) return 'no inicio el servicio de whatsapp';

            console.log(url_image);

            const { data, mimetype, fileName } =
                await fetchBaileysImage(url_image);
            const media = new MessageMedia(
                mimetype,
                data.toString('base64'),
                fileName,
            );

            await sock.sendMessage(jid, media, {
                caption: `${descripcion} \n`,
            });
        } catch (err) {
            let error = err as Error;
            logAlert('Hubo un error al enviar mensaje: ' + error.message);
        }
    }

    async enviarArchivo(
        nombreSesion: string,
        nro_whatsapp: string,
        pathFile: string,
        nameFile: string,
    ) {
        const sock = this.mapSock.get(nombreSesion);
        if (!sock) return 'no inicio el servicio de whatsapp';
        try {
            const filePath = './public/' + pathFile;
            const fileBuffer = fs.readFileSync(filePath);

            const media = new MessageMedia(
                'application/pdf', // aquí puedes ajustar según el tipo
                fileBuffer.toString('base64'),
                pathFile,
            );

            await sock.sendMessage(nro_whatsapp, media, {
                caption: `📄 Aquí tienes el documento solicitado:\n*${nameFile}*`,
            });
        } catch (err) {
            let error = err as Error;
            logAlert('Hubo un error al enviar mensaje: ' + error.message);
        }
    }

    async enviarMensaje(
        nombreSesion: string,
        nro_whatsapp: string,
        mensaje: string,
    ) {
        const sock = this.mapSock.get(nombreSesion);
        if (!sock) throw new Error('no inicio el servicio de whatsapp');

        //const nw = nro_whatsapp.replace('@s.whatsapp.net', ''); // por si acaso :v

        const jid = nro_whatsapp.replace('@s.whatsapp.net', '') + '@c.us';

        try {
            await sock.sendMessage(jid, mensaje);
            return { mensaje: 'mensaje enviado' };
        } catch (err) {
            let error = err as Error;
            logAlert('Hubo un error al enviar mensaje: ' + error.message);
            throw err;
            //return { mensaje: 'Error al enviar mensaje: ' + error.message };
        }
    }

    async enviarArchivoDirecto(
        nombreSesion: string,
        nombreArchivo: string,
        nro_telefono: string,
        tipo: string,
        descripcion: string,
        documento: Buffer<ArrayBufferLike>,
    ): Promise<{ mensaje: string }> {
        throw new Error('hola');
    }

    async enviarUrlImagenOficial(
        nombreSesion: string,
        jid: string,
        url_image: string,
        descripcion: string,
        url_link: string,
        descripcion_link: string,
    ): Promise<'no inicio el servicio de whatsapp' | undefined> {
        console.log('Esta funcion solo para la api oficial');
        return;
    }
}
