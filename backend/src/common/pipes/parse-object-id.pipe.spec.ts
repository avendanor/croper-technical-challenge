import { BadRequestException } from '@nestjs/common';

import { ParseObjectIdPipe } from './parse-object-id.pipe';

describe('ParseObjectIdPipe', () => {
  const pipe = new ParseObjectIdPipe();

  it('returns the value when it is a valid ObjectId', () => {
    const id = '6a323370311c41819418a345';
    expect(pipe.transform(id)).toBe(id);
  });

  it('throws BadRequestException when the value is not a valid ObjectId', () => {
    expect(() => pipe.transform('not-an-id')).toThrow(BadRequestException);
  });
});
