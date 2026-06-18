import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';

export enum MovementType {
  Creacion = 'creacion',
  Ajuste = 'ajuste',
  Eliminacion = 'eliminacion',
}

export type MovementDocument = HydratedDocument<Movement>;

/**
 * Registro inmutable de cada cambio de stock de un producto.
 * `quantity` es el delta con signo (+ entrada, - salida).
 */
@Schema({ timestamps: true })
export class Movement {
  @Prop({ type: MongooseSchema.Types.ObjectId, required: true, index: true })
  product: Types.ObjectId;

  // Snapshot del nombre para poder mostrar el historial aunque el producto se borre.
  @Prop({ required: true })
  productName: string;

  @Prop({ required: true, lowercase: true })
  userEmail: string;

  @Prop({ type: String, enum: MovementType, required: true })
  type: MovementType;

  @Prop({ required: true })
  quantity: number;

  @Prop({ required: true })
  previousStock: number;

  @Prop({ required: true })
  newStock: number;
}

export const MovementSchema = SchemaFactory.createForClass(Movement);
