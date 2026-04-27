import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const registerSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  displayName: z
    .string()
    .max(100, "Display name is too long")
    .optional()
    .or(z.literal("")),
});

export const slugSchema = z
  .string()
  .min(3, "Slug must be at least 3 characters")
  .max(80, "Slug must be at most 80 characters")
  .regex(
    /^[a-z0-9-]+$/,
    "Only lowercase letters, numbers and hyphens are allowed",
  );

export const personaSchema = z.object({
  personaName: z
    .string()
    .min(1, "Required")
    .max(120, "Max 120 characters"),
  personaProfession: z
    .string()
    .min(1, "Required")
    .max(120, "Max 120 characters"),
  personaDescription: z.string().max(2000).optional().or(z.literal("")),
  personaPhotoUrl: z
    .string()
    .url("Must be a valid URL")
    .optional()
    .or(z.literal("")),
});

export const serviceSchema = z.object({
  serviceName: z
    .string()
    .min(1, "Required")
    .max(120, "Max 120 characters"),
  serviceDescription: z.string().max(2000).optional().or(z.literal("")),
  serviceCategory: z.string().max(80).optional().or(z.literal("")),
});

export const promptSchema = z.object({
  prompt: z
    .string()
    .min(20, "Prompt should be at least 20 characters")
    .max(8000, "Prompt is too long"),
  mcpServers: z.array(z.string()),
});

export const reviewSchema = z.object({
  slug: slugSchema,
});

export const botFormSchema = personaSchema
  .merge(serviceSchema)
  .merge(promptSchema)
  .merge(reviewSchema);

export type BotFormValues = z.infer<typeof botFormSchema>;
export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
