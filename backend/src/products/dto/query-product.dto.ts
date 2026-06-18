import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';

/** Pagination + optional product filters. */
export class QueryProductDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Filter by exact category', example: 'semillas' })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional({ description: 'Case-insensitive search by name', example: 'maíz' })
  @IsOptional()
  @IsString()
  search?: string;
}
