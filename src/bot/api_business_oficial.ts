import { SesionWhatsapp } from 'src/sesion_whatsapp/entities/sesion_whatsapp.entity';
import { IBot } from './Ibot.service';
import { logAlert } from 'src/Herramientas/herramienta.func';

export class ApiBusinessOficial implements IBot {
    private TOKEN_WHATSAPP: string = this.getToken();

    private ID_PHONE = '968886619621855';

    getToken() {
        return (
            process.env.TOKEN ??
            `EAARWiZANgVoUBQcJkYbbISK8XZAeZC3jDmIcGkRne8oEvfRGbVZCeuFBgdhEm8pAAWjzrFbBX8G7VKrG7UAufJ6pivHdMppj5USkXQ8YSZCuHeTMLk05ZAGVgLIqek1hcwXDYlZAFWwG4gzTScVW8VQaeFMIWnap2VULcRFy8SJMfdbzZCjUgs1V24cl3ipziUwybirDt5YU33QFX38HlRzCbozkJswoHkKaZAeKdort9dyq38C1TRMRxZCTvMdv9RuUfqdLmYkbmsQQbWVqsG3gZDZD`
        );
    }

    startCleanupTask(): void {
        console.log('SE INICIO CORRECTAMENTE');
    }

    conectarAlIniciar = async () => {
        console.log('Conectando al iniciar');
    };

    async borrarArchivoSesion(nombreSesion: string) {
        console.log('borrado no procede con la api oficial');
    }

    async conectarWhatsapp(
        nombreSesion: string,
        callback: (qrUrl: string) => void,
    ) {
        console.log(
            'El conectar no procede con la API oficial de whatsapp ya que el numero ya esta vinculado y¡',
        );
    }

    async deleteSesionWhatsapp(id: number, eliminado: number) {
        console.log('esta funcion no aplica para la API OFICIAL');

        return new SesionWhatsapp();
    }

    async enviarArchivo(
        nombreSesion: string,
        nro_whatsapp: string,
        pathFile: string,
        nameFile: string,
        descripcion: string,
    ): Promise<'no inicio el servicio de whatsapp' | undefined> {
        const url = `https://graph.facebook.com/v22.0/${this.ID_PHONE}/messages`;
        const myHeaders = new Headers();
        myHeaders.append('Content-Type', 'application/json');
        myHeaders.append('Authorization', `Bearer ${this.TOKEN_WHATSAPP}`);

        const raw = JSON.stringify({
            messaging_product: 'whatsapp',
            recipient_type: 'individual',
            to: nro_whatsapp,
            type: 'document',
            document: {
                link: `https://mensajeria.umsa.bo/api/archivo/fileName/${pathFile}`,
                filename: nameFile,
                caption: descripcion,
            },
        });

        fetch(url, {
            method: 'POST',
            headers: myHeaders,
            body: raw,
            redirect: 'follow',
        })
            .then((response) => response.text())
            .then((result) => console.log(result))
            .catch((error) => console.error(error));
        return;
    }

    async generarNuevoQr(
        nombreSesion: string,
        callback: (qrUrl: string) => void,
    ): Promise<void> {
        console.log(
            'esta generacion de qr no funciona ahora con la api oficial',
        );
        return;
    }

    async enviarArchivoDirecto(
        nombreSesion: string,
        nro_whatsapp: string,
        pathFile: string,
        nameFile: string,
        descripcion: string,
    ): Promise<'no inicio el servicio de whatsapp' | undefined> {
        const url = `https://graph.facebook.com/v22.0/${this.ID_PHONE}/messages`;
        const myHeaders = new Headers();
        myHeaders.append('Content-Type', 'application/json');
        myHeaders.append('Authorization', `Bearer ${this.TOKEN_WHATSAPP}`);

        const raw = JSON.stringify({
            messaging_product: 'whatsapp',
            recipient_type: 'individual',
            to: nro_whatsapp,
            type: 'document',
            document: {
                link: pathFile,
                filename: nameFile,
                caption: descripcion,
            },
        });

        fetch(url, {
            method: 'POST',
            headers: myHeaders,
            body: raw,
            redirect: 'follow',
        })
            .then((response) => response.text())
            .then((result) => console.log(result))
            .catch((error) => console.error(error));
        return;
    }

    async enviarMensaje(
        nombreSesion: string,
        nro_whatsapp: string,
        mensaje: string,
    ): Promise<{ mensaje: string }> {
        const url = `https://graph.facebook.com/v22.0/${this.ID_PHONE}/messages`;
        const myHeaders = new Headers();
        myHeaders.append('Content-Type', 'application/json');
        myHeaders.append('Authorization', `Bearer ${this.TOKEN_WHATSAPP}`);

        const raw = JSON.stringify({
            messaging_product: 'whatsapp',
            recipient_type: 'individual',
            to: nro_whatsapp,
            type: 'text',
            text: {
                body: mensaje,
            },
        });

        fetch(url, {
            method: 'POST',
            headers: myHeaders,
            body: raw,
            redirect: 'follow',
        })
            .then((response) => response.text())
            .then((result) => console.log(result))
            .catch((error) => console.error(error));
        return {
            mensaje: '',
        };
    }

    async enviarUrlImagen(
        nombreSesion: string,
        jid: string,
        url_image: string,
        descripcion: string,
    ): Promise<'no inicio el servicio de whatsapp' | undefined> {
        if (!url_image) {
            this.enviarMensaje(
                nombreSesion,
                jid,
                'No se genero la url correctamente',
            );
            return;
        }
        try {
            const url = `https://graph.facebook.com/v22.0/${this.ID_PHONE}/messages`;
            const myHeaders = new Headers();
            myHeaders.append('Content-Type', 'application/json');
            myHeaders.append('Authorization', `Bearer ${this.TOKEN_WHATSAPP}`);

            const raw = JSON.stringify({
                messaging_product: 'whatsapp',
                recipient_type: 'individual',
                to: jid,
                type: 'image',
                image: {
                    link: url_image,
                    caption: `${descripcion} \n`,
                },
            });

            const res = await fetch(url, {
                method: 'POST',
                headers: myHeaders,
                body: raw,
                redirect: 'follow',
            });
            const result = await res.json();
            console.log(result);
        } catch (err) {
            let error = err as Error;
            logAlert('Hubo un error al enviar mensaje: ' + error.message);
        }
    }

    async enviarUrlImagenOficial(
        nombreSesion: string,
        jid: string,
        url_image: string,
        descripcion: string,
        url_link: string,
        descripcion_link: string,
    ): Promise<'no inicio el servicio de whatsapp' | undefined> {
        const url = `https://graph.facebook.com/v22.0/${this.ID_PHONE}/messages`;
        const myHeaders = new Headers();
        myHeaders.append('Content-Type', 'application/json');
        myHeaders.append('Authorization', `Bearer ${this.TOKEN_WHATSAPP}`);

        const raw = JSON.stringify({
            messaging_product: 'whatsapp',
            recipient_type: 'individual',
            to: jid,
            type: 'interactive',
            interactive: {
                type: 'cta_url',
                header: {
                    type: 'image',
                    image: {
                        link: url_image,
                    },
                },
                body: {
                    text: descripcion,
                },
                action: {
                    name: 'cta_url',
                    parameters: {
                        display_text: descripcion_link,
                        url: url_link,
                    },
                },
            },
        });

        const res = await fetch(url, {
            method: 'POST',
            headers: myHeaders,
            body: raw,
            redirect: 'follow',
        });
        const result = await res.json();
        console.log(result);
        return;
    }

    /**
     * No funciona con la app oficial
     * @param id
     * @returns
     */
    async restoreSesionWhatsapp(id: number): Promise<SesionWhatsapp | null> {
        return null;
    }
}
