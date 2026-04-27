import { Body, Controller, Delete, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { User } from '../users/user.entity';
import { CreateBotDto } from './dto/create-bot.dto';
import { UpdateBotDto } from './dto/update-bot.dto';
import { BotsService } from './bots.service';
import { PublishService } from './publish.service';

@UseGuards(JwtAuthGuard)
@Controller('bots')
export class BotsController {
  constructor(
    private readonly botsService: BotsService,
    private readonly publishService: PublishService,
  ) {}

  @Get()
  async listMine(@Req() req: Request) {
    const user = req.user as User;
    return this.botsService.listMine(user.id);
  }

  @Post()
  async createMine(@Req() req: Request, @Body() dto: CreateBotDto) {
    const user = req.user as User;
    return this.botsService.createMine(user, dto);
  }

  @Get(':id')
  async getMine(@Req() req: Request, @Param('id') id: string) {
    const user = req.user as User;
    return this.botsService.getMine(user.id, id);
  }

  @Patch(':id')
  async updateMine(@Req() req: Request, @Param('id') id: string, @Body() dto: UpdateBotDto) {
    const user = req.user as User;
    return this.botsService.updateMine(user.id, id, dto);
  }

  @Delete(':id')
  async deleteMine(@Req() req: Request, @Param('id') id: string) {
    const user = req.user as User;
    return this.botsService.deleteMine(user.id, id);
  }

  @Post(':id/publish')
  async publish(@Req() req: Request, @Param('id') id: string) {
    const user = req.user as User;
    return this.publishService.publish(user.id, id);
  }

  @Post(':id/unpublish')
  async unpublish(@Req() req: Request, @Param('id') id: string) {
    const user = req.user as User;
    return this.publishService.unpublish(user.id, id);
  }
}

