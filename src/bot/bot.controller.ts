import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Post,
    Put,
    Query,
    Req,
    Res,
    UploadedFile,
    UseInterceptors,
} from '@nestjs/common';
import { BotService } from './bot.service';
import { Request, response, Response } from 'express';
import PostMensajeDto from './dto/post-mensaje.dto';
import { ApiResponse } from 'src/models';
import EnviarMensajeDto from './dto/enviar-mensaje.dto';
import { logAlert } from 'src/Herramientas/herramienta.func';
import EnviarArchivoDto from './dto/enviar-archivo.dto';
import { AnyFilesInterceptor, FileInterceptor } from '@nestjs/platform-express';
import RecibirMensajeOficial from './dto/recibir-mensaje-oficial.dto';
import TemplateRecibirOficial from './dto/template-recibir-oficial.dto';
import { RegistroAccionService } from 'src/registro_accion/registro_accion.service';
import { RespuestaTelefonoRegistroDto } from 'src/registro_accion/dto/respuesta-telefono-registro.dto';
import { ApiBusinessOficial } from './api_business_oficial';
import { RegistroMensajesService } from 'src/registro_mensajes/registro_mensajes.service';

@Controller('whatsapp')
export class BotController {
    constructor(
        private readonly botService: BotService,
        private readonly registroAccionService: RegistroAccionService,
        private readonly registroMensajesService: RegistroMensajesService,
    ) {
        this.startCleanupTask();
    }

    @Post('/enviarMensaje')
    async enviarMensaje(@Body() body: EnviarMensajeDto, @Res() res: Response) {
        try {
            await this.botService.enviarMensaje(
                'client-one',
                `591${body.telefono}`,
                body.mensaje,
            );
            logAlert(
                'mensaje directo por "/enviarMensaje": ' +
                    `591${body.telefono} ${body.mensaje}`,
            );
            return res.status(200).send('Mensaje enviado correctamente');
        } catch (error) {
            const err = error as Error;
            return res.status(409).send('Error al enviar: ' + err.message);
        }
    }

    @Post('/enviarMensaje/:clientName')
    async postMensaje(
        @Body() postMensajeDto: EnviarMensajeDto,
        @Param('clientName') clientName: string,
        @Res() res: Response,
    ) {
        //Nota: enviar con este formato: 59179161442@s.whatsapp.net
        const myRes = new ApiResponse<String>();
        try {
            await this.botService.enviarMensaje(
                clientName,
                `591${postMensajeDto.telefono}`,
                postMensajeDto.mensaje,
            );
            logAlert(
                `mensaje directo por "${clientName}": ` +
                    `${postMensajeDto.telefono} ${postMensajeDto.mensaje}`,
            );
            myRes.status = 200;
            myRes.mensaje = 'Se envio mensaje correctamente';
            myRes.body = 'Mensaje enviado';
            return res.status(myRes.status).send(myRes);
        } catch (error) {
            const err = error as Error;
            myRes.status = 409;
            myRes.mensaje = 'Error al enviar mensaje: ' + err.message;
            myRes.body = 'Error al enviar mensaje: ' + err.message;
            return res.status(myRes.status).send(myRes);
        }
    }

    @Post('/enviarMensajeV2/:clientName')
    async postMensajeV2(
        @Body() postMensajeDto: EnviarMensajeDto,
        @Param('clientName') clientName: string,
        @Res() res: Response,
    ) {
        //Nota: enviar con este formato: 59179161442@s.whatsapp.net
        const myRes = new ApiResponse<String>();
        try {
            await this.botService.enviarMensaje(
                clientName,
                `${postMensajeDto.telefono}`,
                postMensajeDto.mensaje,
            );
            logAlert(
                `mensaje directo por "${clientName}": ` +
                    `${postMensajeDto.telefono} ${postMensajeDto.mensaje}`,
            );
            myRes.status = 200;
            myRes.mensaje = 'Se envio mensaje correctamente';
            myRes.body = 'Mensaje enviado';
            return res.status(myRes.status).send(myRes);
        } catch (error) {
            const err = error as Error;
            myRes.status = 409;
            myRes.mensaje = 'Error al enviar mensaje: ' + err.message;
            myRes.body = 'Error al enviar mensaje: ' + err.message;
            return res.status(myRes.status).send(myRes);
        }
    }

    @Post('/enviarArchivo/:clientName')
    @UseInterceptors(FileInterceptor('file'))
    async enviarArchivo(
        @Body() datos: EnviarArchivoDto,
        @Param('clientName') clienName: string,
        @Res() response: Response,
    ) {
        console.log(datos);
        try {
            await this.botService.enviarArchivo(
                clienName,
                datos.nro_telefono,
                datos.file_url,
                datos.nombreArchivo,
                datos.descripcion,
            );
            response.send(datos.file_url);
        } catch (error) {
            console.log(error);
            const respuesta = new ApiResponse();
            respuesta.body = error as Error;
            respuesta.mensaje = 'Error al enviar archivo';
            response.status(409).send(respuesta);
        }
    }

    @Post('/enviarArchivoDirecto/:clientName')
    @UseInterceptors(AnyFilesInterceptor())
    async enviarArchivoDirecto(
        @Body() datos: EnviarArchivoDto,
        @Param('clientName') clienName: string,
        @Res() response: Response,
    ) {
        console.log(datos);
        try {
            await this.botService.enviarArchivoDirecto(
                clienName,
                datos.nro_telefono,
                datos.file_url,
                datos.nombreArchivo,
                datos.descripcion,
            );
            response.send(datos.file_url);
        } catch (error) {
            console.log(error);
            const respuesta = new ApiResponse();
            respuesta.body = error as Error;
            respuesta.mensaje = 'Error al enviar archivo';
            response.status(409).send(respuesta);
        }
    }

    @Get('/conectar/:clientName')
    conectarWhatsapp(
        @Req() request: Request,
        @Res() response: Response,
        @Param('clientName') clientName: string,
    ) {
        let sent = false;
        //this.botService.generarNuevoQr
        this.botService.generarNuevoQr(clientName, (qrUrl) => {
            if (sent) return;
            sent = true;
            const base64Data = qrUrl.replace(/^data:image\/png;base64,/, '');
            const imgBuffer = Buffer.from(base64Data, 'base64');
            response.setHeader('Content-Type', 'image/png');
            response.status(200).send(imgBuffer);
        });
        /* this.botService.conectarWhatsapp();
        return response.status(200).send({
            mensaje: 'hola',
        }); */
    }

    @Delete('/sesion/:id')
    deleteSesionWhatsapp(@Param('id') id_sesion: number, @Res() res: Response) {
        let apiResponse = new ApiResponse();
        try {
            this.botService.deleteSesionWhatsapp(id_sesion, 1);
            apiResponse.status = 200;
            apiResponse.body = 'Se inhabilito correctamente';
            apiResponse.mensaje = 'Se rehabilito correctamente';
            res.status(apiResponse.status).send(apiResponse);
        } catch (error) {
            const err = error as Error;
            apiResponse.status = 409;
            apiResponse.body = 'Error al inhabilitar: ' + err.message;
            apiResponse.mensaje = 'Error al inhabilitar: ' + err.message;
            res.status(apiResponse.status).send(apiResponse);
        }
    }

    @Put('/restaurar/:id')
    restoreSesionWhatsapp(
        @Param('id') id_sesion: number,
        @Res() res: Response,
    ) {
        let apiResponse = new ApiResponse();
        try {
            this.botService.restoreSesionWhatsapp(id_sesion);
            apiResponse.status = 200;
            apiResponse.body = 'Se habilito correctamente';
            apiResponse.mensaje = 'Se habilito correctamente';
            res.status(apiResponse.status).send(apiResponse);
        } catch (error) {
            const err = error as Error;
            apiResponse.status = 409;
            apiResponse.body = 'Error al habilitar: ' + err.message;
            apiResponse.mensaje = 'Error al habilitar: ' + err.message;
            res.status(apiResponse.status).send(apiResponse);
        }
    }

    @Post('/pruebaGuardarMensaje')
    async probarGuardadoDeMensaje(
        @Body() datos: { mensaje: string; cod_telefono: string; wa_id: string },
        @Res() res: Response,
    ) {
        try {
            await this.registroMensajesService.guardarMensaje(
                datos.mensaje,
                datos.cod_telefono,
                datos.wa_id,
            );

            res.status(200).send({
                mensaje: 'ok',
            });
        } catch (error) {
            res.status(409).send({
                error,
            });
        }
    }

    //########################## DESDE AQUI SOLO CREAREMOS ENDPOINTS PARA SOPORTAR LA API OFICIAL#############

    //"/api2/whatsapp/meta/v1/recepcion?hub.mode=subscribe&hub.challenge=2067425404&hub.verify_token=asdf"
    @Get('/meta/v1/recepcion')
    recibirMensajeMeta(
        @Res() response: Response,
        @Req() req: Request,
        @Query('hub.challenge') challenge: string,
    ) {
        console.log('hola', challenge);
        console.log('nombre_sesion', this.NOMBRE_SESION);

        response.send(challenge).status(200);
    }
    // ################################################
    // ###################   RECIBIR MENSAJE API ##############
    // Nota: todo lo de abajo tratar de refactorizarlo para que
    // vaya en service y no aqui en controller

    NOMBRE_SESION = process.env.NOMBRE_SESION ?? '';

    private mapResponseText: Map<string, string> = new Map();
    startCleanupTask(): void {
        setInterval(
            () => {
                this.mapResponseText.clear();
            },
            5 * 60 * 1000,
        );
    }

    @Post('/meta/v1/recepcion')
    async recibirMensajeMeta2(
        @Res() response: Response,
        @Req() req: Request,
        @Body() rmo: TemplateRecibirOficial,
    ) {
        response.sendStatus(200);
        //'1892253708042466';
        // "wamid.HBgLNTkxNzkxNjE0NDIVAgASGCBBQ0YyREQ3NUE1MDg4RUFDNTVGOUFBOEQzQjc1NjExRgA="
        const entry_changes = rmo.entry[0].changes[0];
        if (!entry_changes.value.messages) {
            /*  console.log(
                'no existe quiza sea otro tipo de mensaje',
                entry_changes.value,
            ); */
            console.log('no existe quiza sea otro tipo de mensaje');
            return;
        } else {
            console.log('ddd', rmo);
        }
        const mess_wa = rmo.entry[0].changes[0].value?.messages[0];
        if (!mess_wa) {
            console.log('no tiene mensaje whatsapp');
            return;
        }
        const oldMessage = await this.registroMensajesService.findById(
            mess_wa.id,
        );
        if (oldMessage.length > 0) {
            console.log('ya tenia mensaje:', oldMessage);
            return;
        }
        console.log('mess', mess_wa);
        const mensaje = rmo.entry[0].changes[0]?.value.messages[0].text.body;
        console.log(mensaje);
        const tipo = rmo.entry[0].changes[0].value.messages[0].type;
        if (tipo != 'text') {
            console.log('envio otro tipo que no es text: ' + tipo);
            response.status(200);
            return;
        }
        const cod_telefono = rmo.entry[0].changes[0].value.messages[0].from;
        const rt = new RespuestaTelefonoRegistroDto();
        rt.nro_telefono = cod_telefono;
        rt.mensaje = mensaje;
        const ra = await this.registroAccionService.registroAccion(
            rt,
            this.NOMBRE_SESION,
        );

        try {
            await this.registroMensajesService.guardarMensaje(
                mensaje,
                cod_telefono,
                rmo.entry[0].changes[0].value.messages[0].id,
            );
        } catch (error) {
            logAlert(
                'Error al guardar mensaje',
                mensaje,
                'WA_ID: ' + rmo.entry[0].changes[0].value.messages[0].id,
            );
            console.log(error);
        }

        if (ra.status == 222 && typeof ra.body == 'string') {
            this.botService.enviarArchivo(
                this.NOMBRE_SESION,
                cod_telefono,
                ra.body,
                ra.message,
                'Aqui tiene el documento solicitado',
            );
            return;
        }

        if (ra.status == 223 && typeof ra.body == 'object') {
            this.botService.enviarUrlImagenOficial(
                this.NOMBRE_SESION,
                cod_telefono,
                ra.body['url_image'],
                ra.body.descripcion,
                ra.body['url_link'],
                ra.body['descripcion_link'],
            );
            return;
        }

        if (ra.status == 405) {
            return;
        }

        if (ra.status == 224 && typeof ra.body == 'object') {
            this.botService.enviarMensaje(
                this.NOMBRE_SESION,
                rt.nro_telefono,
                ra.body.descripcion + '\n' + ra.body['text'],
            );
            return;
        }

        if (
            (!this.mapResponseText.get(rt.nro_telefono) ||
                this.mapResponseText.get(rt.nro_telefono) != ra.body) &&
            typeof ra.body == 'string'
        ) {
            this.mapResponseText.set(rt.nro_telefono, ra.body);
            await this.botService.enviarMensaje(
                'dticbot',
                rt.nro_telefono,
                ra.body,
            );
        }

        //this.enviarMensajee('dticbot', rt.nro_telefono, ra.body);

        console.log('registro accion', ra); //wamid.HBgLNTkxNzkxNjE0NDIVAgARGBIyOENENzBCMTkzOTQxRTk5OTAA
    }
}
