import { ArgumentMetadata, BadRequestException, Injectable, PipeTransform } from '@nestjs/common';

@Injectable()
export class PositiveIntPipe implements PipeTransform<string, number> {
  transform(value: string) {
    const n = parseInt(value, 10);

    if (isNaN(n) || n <= 0) {
      throw new BadRequestException('id must be a positive integer');
    }

    return n;
  }
}