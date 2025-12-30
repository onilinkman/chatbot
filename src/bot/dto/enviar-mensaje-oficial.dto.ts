import TemplateEnviarOficial from './template-enviar-oficial.dto';

export default class EnviarMensajeOficial {
    messaging_product: 'whatsapp' | string;
    to: string;
    type: 'template' | string;
    template: TemplateEnviarOficial;
}
