import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Post,
    Put,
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
import { FileInterceptor } from '@nestjs/platform-express';

@Controller('whatsapp')
export class BotController {
    constructor(private readonly botService: BotService) {}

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
        @UploadedFile() file: Express.Multer.File,
        @Param('clientName') clienName: string,
        @Res() response: Response,
    ) {
        console.log(datos);
        console.log(file);
        try {
            await this.botService.enviarArchivoDirecto(
                clienName,
                datos.nombreArchivo,
                datos.nro_telefono,
                file.mimetype,
                datos.descripcion,
                file.buffer,
            );
            response.send(file);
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
}
