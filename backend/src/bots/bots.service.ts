import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Bot } from './bot.entity';
import { User } from '../users/user.entity';

@Injectable()
export class BotsService {
  constructor(@InjectRepository(Bot) private readonly repo: Repository<Bot>) {}

  async listMine(ownerId: string) {
    return this.repo.find({
      where: { owner: { id: ownerId } },
      order: { createdAt: 'DESC' },
    });
  }

  async getMine(ownerId: string, botId: string) {
    const bot = await this.repo.findOne({
      where: { id: botId, owner: { id: ownerId } },
    });
    if (!bot) throw new NotFoundException('Bot not found');
    return bot;
  }

  async createMine(owner: User, input: Partial<Bot>) {
    if (!input.slug) throw new BadRequestException('slug is required');
    const existingSlug = await this.repo.findOne({
      where: { owner: { id: owner.id }, slug: input.slug },
    });
    if (existingSlug) throw new BadRequestException('slug already used');

    const bot = this.repo.create({
      owner,
      slug: input.slug,
      personaName: input.personaName!,
      personaProfession: input.personaProfession!,
      personaDescription: input.personaDescription ?? null,
      personaPhotoUrl: input.personaPhotoUrl ?? null,
      serviceName: input.serviceName!,
      serviceDescription: input.serviceDescription ?? null,
      serviceCategory: input.serviceCategory ?? null,
      prompt: input.prompt!,
      mcpServers: input.mcpServers ?? [],
      ragDocuments: [],
      status: 'draft',
      publicUrl: null,
    });
    return this.repo.save(bot);
  }

  async updateMine(ownerId: string, botId: string, patch: Partial<Bot>) {
    const bot = await this.getMine(ownerId, botId);
    if (bot.status === 'published' && patch.slug && patch.slug !== bot.slug) {
      throw new BadRequestException('Cannot change slug after publish');
    }
    Object.assign(bot, {
      ...patch,
      personaDescription: patch.personaDescription ?? bot.personaDescription,
      personaPhotoUrl: patch.personaPhotoUrl ?? bot.personaPhotoUrl,
      serviceDescription: patch.serviceDescription ?? bot.serviceDescription,
      serviceCategory: patch.serviceCategory ?? bot.serviceCategory,
    });
    return this.repo.save(bot);
  }

  async deleteMine(ownerId: string, botId: string) {
    const bot = await this.getMine(ownerId, botId);
    await this.repo.remove(bot);
    return { ok: true };
  }
}

