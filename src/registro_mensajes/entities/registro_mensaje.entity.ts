import { Telefono } from 'src/telefono/entities/telefono.entity';
import { Column, Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';

@Entity({ name: 'REGISTRO_MENSAJE' })
export class RegistroMensaje {
    @PrimaryColumn()
    id_registro_mensaje: string;

    @Column({ type: 'varchar2', length: 255 })
    mensaje: string;

    @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
    fecha: Date;

    @ManyToOne(() => Telefono, (telefono) => telefono.registro_mensajes)
    @JoinColumn({ name: 'id_telefono' })
    telefono: Telefono;
}
