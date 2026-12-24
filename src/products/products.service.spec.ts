import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Prisma } from '@prisma/client';
import { ProductsService } from './products.service';
import { PrismaService } from '../prisma/prisma.service';

const errorPrisma = (code: string) =>
  new Prisma.PrismaClientKnownRequestError('error simulado', {
    code,
    clientVersion: 'test',
  });

describe('ProductsService', () => {
  let service: ProductsService;
  const product = { create: jest.fn(), update: jest.fn(), delete: jest.fn() };

  beforeEach(async () => {
    jest.resetAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        { provide: PrismaService, useValue: { product } },
      ],
    }).compile();

    service = module.get<ProductsService>(ProductsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('create no oculta los errores inesperados', async () => {
    product.create.mockRejectedValue(new Error('fallo de la base'));
    await expect(service.create({ name: 'Mesa', price: 10 })).rejects.toThrow(
      'fallo de la base',
    );
  });

  it('create y update responden conflicto si el nombre ya existe', async () => {
    product.create.mockRejectedValue(errorPrisma('P2002'));
    product.update.mockRejectedValue(errorPrisma('P2002'));
    await expect(service.create({ name: 'Mesa', price: 10 })).rejects.toThrow(
      ConflictException,
    );
    await expect(service.update(1, { name: 'Mesa' })).rejects.toThrow(
      ConflictException,
    );
  });

  it('update y remove responden no encontrado si el id no existe', async () => {
    product.update.mockRejectedValue(errorPrisma('P2025'));
    product.delete.mockRejectedValue(errorPrisma('P2025'));
    await expect(service.update(99, { price: 10 })).rejects.toThrow(
      NotFoundException,
    );
    await expect(service.remove(99)).rejects.toThrow(NotFoundException);
  });
});
