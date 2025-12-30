import RecibirMensajeOficial from './recibir-mensaje-oficial.dto';

export default class TemplateRecibirOficial {
    object: string;
    entry: Entry[];
}

class Entry {
    changes: RecibirMensajeOficial[];
}
