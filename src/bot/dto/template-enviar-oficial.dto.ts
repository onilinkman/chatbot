import ComponentsEnviarOficial from './components-enviar-oficial.dto';
import LanguageOficial from './language-oficial.dto';

export default class TemplateEnviarOficial {
    name: string;
    language: LanguageOficial;
    components?: ComponentsEnviarOficial[];
}
