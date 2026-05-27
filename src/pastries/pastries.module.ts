import { Module } from '@nestjs/common';
import { PastriesService } from './pastries.service';
import { PastriesController } from './pastries.controller';

@Module({
  providers: [PastriesService],
  controllers: [PastriesController],
  exports:[PastriesService]
})
export class PastriesModule {}
