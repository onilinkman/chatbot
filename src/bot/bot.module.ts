import { Module } from '@nestjs/common';
import { BotController } from './bot.controller';
import { BotService } from './bot.service';
import { SesionWhatsappModule } from 'src/sesion_whatsapp/sesion_whatsapp.module';
import { RegistroAccionModule } from 'src/registro_accion/registro_accion.module';
import { RegistroAccionService } from 'src/registro_accion/registro_accion.service';
import { SesionWhatsappService } from 'src/sesion_whatsapp/sesion_whatsapp.service';
import { baileysService } from './baileys.service';
import { WebWhatsappService } from './web_whatsapp.service';

@Module({
    imports: [SesionWhatsappModule, RegistroAccionModule],
    controllers: [BotController],
    providers: [
        BotService,
        {
            provide: 'IBot',
            useClass: baileysService,//para cambiar la libreria que se usara para comunicarse con un servicio de chat
        },
    ],
    exports: [BotService],
})
export class BotModule {}
