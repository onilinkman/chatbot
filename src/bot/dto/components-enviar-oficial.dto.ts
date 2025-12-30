import ParameterEnviarOficial from './parameter-enviar-oficial.dto';

export default class ComponentsEnviarOficial {
    type: 'body' | 'header';
    parameters: ParameterEnviarOficial[];
}
