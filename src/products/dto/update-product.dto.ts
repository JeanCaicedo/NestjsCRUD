import { PartialType } from '@nestjs/mapped-types';
import { CreateProductDto } from './create-product.dto';

// skipNullProperties: false hace que un name o price nulo responda 400
export class UpdateProductDto extends PartialType(CreateProductDto, {
  skipNullProperties: false,
}) {}
