import { IsArray, IsOptional, IsString, Matches, MaxLength } from 'class-validator';

export class CreateBotDto {
  @IsString()
  @Matches(/^[a-z0-9-]{3,80}$/)
  slug!: string;

  @IsString()
  @MaxLength(120)
  personaName!: string;

  @IsString()
  @MaxLength(120)
  personaProfession!: string;

  @IsOptional()
  @IsString()
  personaDescription?: string;

  @IsOptional()
  @IsString()
  personaPhotoUrl?: string;

  @IsString()
  @MaxLength(120)
  serviceName!: string;

  @IsOptional()
  @IsString()
  serviceDescription?: string;

  @IsOptional()
  @IsString()
  serviceCategory?: string;

  @IsString()
  prompt!: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  mcpServers?: string[];
}

