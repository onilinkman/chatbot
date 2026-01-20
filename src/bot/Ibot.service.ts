import { WAMediaUpload } from 'baileys';
import { SesionWhatsapp } from 'src/sesion_whatsapp/entities/sesion_whatsapp.entity';

export interface IBot {
    startCleanupTask(): void;

    conectarAlIniciar(): Promise<void>;

    generarNuevoQr(
        nombreSesion: string,
        callback: (qrUrl: string) => void,
    ): Promise<void>;

    deleteSesionWhatsapp(
        id: number,
        eliminado: number,
    ): Promise<SesionWhatsapp>;

    restoreSesionWhatsapp(id: number): Promise<SesionWhatsapp | null>;

    borrarArchivoSesion(nombreSesion: string): Promise<void>;

    conectarWhatsapp(
        nombreSesion: string,
        callback: (qrUrl: string) => void,
    ): Promise<void>;

    enviarUrlImagen(
        nombreSesion: string,
        jid: string,
        url_image: string,
        descripcion: string,
    ): Promise<'no inicio el servicio de whatsapp' | undefined>;

    enviarUrlImagenOficial(
        nombreSesion: string,
        jid: string,
        url_image: string,
        descripcion: string,
        url_link: string,
        descripcion_link: string,
    ): Promise<'no inicio el servicio de whatsapp' | undefined>;

    enviarArchivo(
        nombreSesion: string,
        nro_whatsapp: string,
        pathFile: string,
        nameFile: string,
        descripcion: string,
    ): Promise<'no inicio el servicio de whatsapp' | undefined>;

    enviarMensaje(
        nombreSesion: string,
        nro_whatsapp: string,
        mensaje: string,
    ): Promise<{
        mensaje: string;
    }>;

    enviarArchivoDirecto(
        nombreSesion: string,
        nro_whatsapp: string,
        pathFile: string,
        nameFile: string,
        descripcion: string,
    ): Promise<'no inicio el servicio de whatsapp' | undefined>;
}
