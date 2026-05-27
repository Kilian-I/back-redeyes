import { Test, TestingModule } from '@nestjs/testing';
import { PastriesController } from './pastries.controller';

describe('PastriesController', () => {
  let controller: PastriesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PastriesController],
    }).compile();

    controller = module.get<PastriesController>(PastriesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
