export type MovementType = 'creacion' | 'ajuste' | 'eliminacion';

export interface Movement {
  _id: string;
  product: string;
  productName: string;
  userEmail: string;
  type: MovementType;
  quantity: number;
  previousStock: number;
  newStock: number;
  createdAt: string;
}

export interface PaginatedMovements {
  data: Movement[];
  meta: { total: number; page: number; limit: number; totalPages: number };
}

export interface MovementQuery {
  page: number;
  limit: number;
  productId?: string;
}

/** Texto amigable del movimiento, ej.: "aumentó 50 unidades". */
export function movementLabel(m: Movement): string {
  const qty = Math.abs(m.quantity);
  if (m.type === 'creacion') return `creó con ${qty} unidades`;
  if (m.type === 'eliminacion') return `eliminó (${qty} unidades en stock)`;
  return m.quantity >= 0
    ? `aumentó ${qty} unidades`
    : `disminuyó ${qty} unidades`;
}
