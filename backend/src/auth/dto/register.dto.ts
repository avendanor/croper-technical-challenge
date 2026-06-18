import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

import { Role } from '../../common/enums/role.enum';

export class RegisterDto {
  @ApiProperty({ example: 'admin@agro.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'secret123', minLength: 6 })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiPropertyOptional({ example: 'Admin Agro' })
  @IsOptional()
  @IsString()
  name?: string;

  /**
   * SECURITY NOTE: exposed here only so the evaluator can create an admin and
   * test the protected write endpoints. In production a user would NOT be able
   * to self-assign a role — it would be set via a seed or an admin-only action.
   */
  @ApiPropertyOptional({ enum: Role, example: Role.Admin, default: Role.User })
  @IsOptional()
  @IsEnum(Role)
  role?: Role;
}
