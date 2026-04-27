export type User = {
  id: string;
  email: string;
  displayName?: string | null;
};

export type AuthResponse = {
  accessToken: string;
  user: User;
};

export type BotStatus = "draft" | "published";

export type RagDocument = {
  id: string;
  filename: string;
  mimeType: string;
  size: number;
};

export type Bot = {
  id: string;
  slug: string;
  personaName: string;
  personaProfession: string;
  personaDescription?: string | null;
  personaPhotoUrl?: string | null;
  serviceName: string;
  serviceDescription?: string | null;
  serviceCategory?: string | null;
  prompt: string;
  mcpServers: string[];
  ragDocuments: RagDocument[];
  status: BotStatus;
  publicUrl?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CreateBotInput = {
  slug: string;
  personaName: string;
  personaProfession: string;
  personaDescription?: string;
  personaPhotoUrl?: string;
  serviceName: string;
  serviceDescription?: string;
  serviceCategory?: string;
  prompt: string;
  mcpServers?: string[];
};

export type UpdateBotInput = Partial<CreateBotInput>;

export type McpServer = {
  id: string;
  name: string;
  description: string;
};
