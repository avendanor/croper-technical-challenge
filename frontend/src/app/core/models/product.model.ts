export interface Product {
  _id: string;
  name: string;
  description?: string;
  price: number;
  stock: number;
  category?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedProducts {
  data: Product[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface ProductPayload {
  name: string;
  description?: string;
  price: number;
  stock?: number;
  category?: string;
  isActive?: boolean;
}

export interface ProductQuery {
  page: number;
  limit: number;
  category?: string;
  search?: string;
}
