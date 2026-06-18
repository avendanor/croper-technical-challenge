import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsMongoId, IsOptional } from 'class-validator';

import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';

export class QueryMovementDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Filtrar por id de producto' })
  @IsOptional()
  @IsMongoId()
  productId?: string;
}
