import { BadRequestException, Injectable } from '@nestjs/common';
import { BotsService } from './bots.service';

function buildPublicUrl(slug: string) {
  const baseDomain = process.env.BASE_DOMAIN;
  if (!baseDomain) throw new BadRequestException('BASE_DOMAIN is not configured');
  return `https://${slug}.${baseDomain}`;
}

@Injectable()
export class PublishService {
  constructor(private readonly botsService: BotsService) {}

  async publish(ownerId: string, botId: string) {
    const bot = await this.botsService.getMine(ownerId, botId);
    if (bot.status === 'published') return bot;

    const kubeconfigPath = process.env.KUBECONFIG_PATH;
    if (!kubeconfigPath) {
      throw new BadRequestException('KUBECONFIG_PATH is not configured');
    }

    const publicUrl = buildPublicUrl(bot.slug);

    // TODO: Replace with real Kubernetes deployment logic (Deployment/Service/Ingress).
    return this.botsService.updateMine(ownerId, botId, {
      status: 'published',
      publicUrl,
    });
  }

  async unpublish(ownerId: string, botId: string) {
    const bot = await this.botsService.getMine(ownerId, botId);
    if (bot.status !== 'published') return bot;

    const kubeconfigPath = process.env.KUBECONFIG_PATH;
    if (!kubeconfigPath) {
      throw new BadRequestException('KUBECONFIG_PATH is not configured');
    }

    // TODO: Replace with real Kubernetes delete logic.
    return this.botsService.updateMine(ownerId, botId, {
      status: 'draft',
      publicUrl: null,
    });
  }
}

