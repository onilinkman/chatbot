import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    Res,
} from '@nestjs/common';
import { ArchivoService } from './archivo.service';
import { CreateArchivoDto } from './dto/create-archivo.dto';
import { UpdateArchivoDto } from './dto/update-archivo.dto';
import { join } from 'path';
import { Response } from 'express';

@Controller('archivo')
export class ArchivoController {
    constructor(private readonly archivoService: ArchivoService) {}

    @Post()
    create(@Body() createArchivoDto: CreateArchivoDto) {
        return this.archivoService.create(createArchivoDto);
    }

    @Get()
    findAll() {
        return this.archivoService.findAll();
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.archivoService.findOne(+id);
    }

    @Get('file/:id')
    async getFile(@Param('id') id: string, @Res() res: Response) {
        const metadata = await this.archivoService.findOne(+id);
        const filePath = join(process.cwd(), 'public', metadata?.url ?? '');

        return res.sendFile(filePath);
    }

	@Get('fileName/:name')
    async getFileByUrl(@Param('name') name: string, @Res() res: Response) {
        const metadata = await this.archivoService.findOneByUrl(name);
        const filePath = join(process.cwd(), 'public', metadata?.url ?? '');
		
        return res.sendFile(filePath);
    }

    @Patch(':id')
    update(
        @Param('id') id: string,
        @Body() updateArchivoDto: UpdateArchivoDto,
    ) {
        return this.archivoService.update(+id, updateArchivoDto);
    }

    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.archivoService.remove(+id);
    }
}
