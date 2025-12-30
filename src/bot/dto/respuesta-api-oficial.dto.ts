export default class RespuestaApiOficial {
    messaging_product: string;
    contacts: Contact[];
    messages: Message[];
}

class Contact {
    input: string;
    wa_id: string;
}

class Message {
    id: string;
    message_status: string;
}
