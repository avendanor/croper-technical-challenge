import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import { isValidObjectId } from 'mongoose';

/**
 * Validates that a route param is a valid Mongo ObjectId BEFORE hitting the DB,
 * returning a clean 400 instead of a CastError 500.
 */
@Injectable()
export class ParseObjectIdPipe implements PipeTransform<string, string> {
  transform(value: string): string {
    if (!isValidObjectId(value)) {
      throw new BadRequestException(`'${value}' is not a valid id`);
    }
    return value;
  }
}
