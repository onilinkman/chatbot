import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    Res,
    Req,
} from '@nestjs/common';
import { EndpointService } from './endpoint.service';
import { CreateEndpointDto } from './dto/create-endpoint.dto';
import { UpdateEndpointDto } from './dto/update-endpoint.dto';
import { PruebaQRDto } from './dto/prueba-qr.dto';
import { ApiResponse } from 'src/models';
import { Endpoint } from './entities/endpoint.entity';
import { Request, Response } from 'express';

@Controller('endpoint')
export class EndpointController {
    constructor(private readonly endpointService: EndpointService) {}

    @Post()
    create(@Body() createEndpointDto: CreateEndpointDto) {
        return this.endpointService.create(createEndpointDto);
    }

    @Post('/prueba')
    pruebaQr(@Body() pruebaQr: PruebaQRDto) {
        console.log(pruebaQr);
        return 'https://pagos.libelula.bo/QrImages/11b4ddf809fc43deb8972b6558d323734828f54219d246f195282a77cc78b507.png';
    }

    @Get()
    findAll() {
        return this.endpointService.findAll();
    }

    @Get(':id')
    async findOne(@Param('id') id: string) {
        const apiResponse = new ApiResponse<Endpoint | null>();
        const endpoint = await this.endpointService.findOne(+id);
        apiResponse.status = 200;
        apiResponse.mensaje = 'Se obtuvo correctamente';
        apiResponse.body = endpoint;
        return apiResponse;
    }

    @Post('/sumar')
    ejemploEndpoint(@Res() res: Response, @Req() req: Request) {
        const body = req.body as any;
        const a = body.a;
        const b = body.b;

        return res
            .status(200)
            .send({
                text: Number(a) + Number(b),
                descripcion: '*aqui tiene la suma:* ',
            });
    }

    @Patch(':id')
    update(
        @Param('id') id: string,
        @Body() updateEndpointDto: UpdateEndpointDto,
    ) {
        return this.endpointService.update(+id, updateEndpointDto);
    }

    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.endpointService.remove(+id);
    }
}
