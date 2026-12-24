import { ArgumentMetadata, Injectable, ParseIntPipe } from '@nestjs/common';

// ParseIntPipe acepta números tan grandes que Prisma no puede consultarlos y responde 500
@Injectable()
export class ParseIdPipe extends ParseIntPipe {
  async transform(value: string, metadata: ArgumentMetadata) {
    const id = await super.transform(value, metadata);
    if (!Number.isSafeInteger(id)) {
      throw this.exceptionFactory('El id está fuera del rango permitido');
    }
    return id;
  }
}
