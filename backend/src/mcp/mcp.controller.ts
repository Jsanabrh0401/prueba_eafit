import { Controller, Get } from '@nestjs/common';

@Controller('mcp')
export class McpController {
  // Catalog for the bot creator UI. Actual MCP “connection” is configured per environment / secrets.
  @Get('servers')
  listServers() {
    return [
      {
        id: 'wikipedia',
        name: 'Wikipedia',
        description:
          'Search and summarize Wikipedia articles (general knowledge).',
      },
      {
        id: 'weather',
        name: 'Weather',
        description: 'Check current weather to plan services and appointments.',
      },
    ];
  }
}
