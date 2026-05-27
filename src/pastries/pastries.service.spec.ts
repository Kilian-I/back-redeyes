import { Test, TestingModule } from '@nestjs/testing';
import { PastriesService } from './pastries.service';

describe('PastriesService', () => {
  let service: PastriesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PastriesService],
    }).compile();

    service = module.get<PastriesService>(PastriesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
