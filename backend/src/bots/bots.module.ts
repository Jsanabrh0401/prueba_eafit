import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Bot } from './bot.entity';
import { BotsController } from './bots.controller';
import { BotsService } from './bots.service';
import { PublishService } from './publish.service';

@Module({
  imports: [TypeOrmModule.forFeature([Bot])],
  controllers: [BotsController],
  providers: [BotsService, PublishService],
})
export class BotsModule {}

