export default class RecibirMensajeOficial {
    field: string;
    value: Value;
}

class Value {
    messaging_product: string;
    metadata: MetaData;
    contacts: Contact[];
    messages: Message[];
}

class MetaData {
    display_phone_number: string;
    phone_number_id: string;
}

class Contact {
    profile: Profile;
    wa_id: string;
}

class Profile {
    name: string;
}

class Message {
    from: string;
    id: string;
    timestamp: string;
    type: string;
    text: Text;
}

class Text {
    body: string;
}
