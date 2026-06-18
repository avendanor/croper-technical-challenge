import { PartialType } from '@nestjs/swagger';

import { CreateProductDto } from './create-product.dto';

/**
 * All fields optional for PATCH semantics. Inherits validation + Swagger
 * metadata from CreateProductDto.
 */
export class UpdateProductDto extends PartialType(CreateProductDto) {}
