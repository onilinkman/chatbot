import { Module } from '@nestjs/common';
import { BotController } from './bot.controller';
import { BotService } from './bot.service';
import { SesionWhatsappModule } from 'src/sesion_whatsapp/sesion_whatsapp.module';
import { RegistroAccionModule } from 'src/registro_accion/registro_accion.module';

import { ApiBusinessOficial } from './api_business_oficial';

import { RegistroMensajesModule } from 'src/registro_mensajes/registro_mensajes.module';

@Module({
    imports: [
        SesionWhatsappModule,
        RegistroAccionModule,
        RegistroMensajesModule,
    ],
    controllers: [BotController],
    providers: [
        BotService,
        {
            provide: 'IBot',
            useClass: ApiBusinessOficial, //para cambiar la libreria que se usara para comunicarse con un servicio de chat
        },
    ],
    exports: [BotService],
})
export class BotModule {}
