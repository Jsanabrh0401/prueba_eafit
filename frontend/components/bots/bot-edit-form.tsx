"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";

import { ApiError } from "@/lib/api";
import { botFormSchema, type BotFormValues } from "@/lib/schemas";
import { useUpdateBot } from "@/hooks/use-bots";
import type { Bot } from "@/lib/types";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { McpPicker } from "@/components/bots/mcp-picker";

function botToValues(bot: Bot): BotFormValues {
  return {
    slug: bot.slug,
    personaName: bot.personaName,
    personaProfession: bot.personaProfession,
    personaDescription: bot.personaDescription ?? "",
    personaPhotoUrl: bot.personaPhotoUrl ?? "",
    serviceName: bot.serviceName,
    serviceDescription: bot.serviceDescription ?? "",
    serviceCategory: bot.serviceCategory ?? "",
    prompt: bot.prompt,
    mcpServers: bot.mcpServers ?? [],
  };
}

export function BotEditForm({ bot }: { bot: Bot }) {
  const isPublished = bot.status === "published";
  const update = useUpdateBot(bot.id);

  const form = useForm<BotFormValues>({
    resolver: zodResolver(botFormSchema),
    defaultValues: botToValues(bot),
    mode: "onTouched",
  });

  useEffect(() => {
    form.reset(botToValues(bot));
  }, [bot, form]);

  async function onSubmit(values: BotFormValues) {
    try {
      const payload = {
        ...values,
        personaDescription: values.personaDescription || undefined,
        personaPhotoUrl: values.personaPhotoUrl || undefined,
        serviceDescription: values.serviceDescription || undefined,
        serviceCategory: values.serviceCategory || undefined,
      };
      await update.mutateAsync(payload);
      toast.success("Changes saved");
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Could not save changes";
      toast.error(msg);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <section className="space-y-5">
          <SectionTitle
            title="Persona"
            description="Identity that represents this agent."
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="personaName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="personaProfession"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Profession</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <FormField
            control={form.control}
            name="personaDescription"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Description</FormLabel>
                <FormControl>
                  <Textarea rows={3} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="personaPhotoUrl"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Photo URL</FormLabel>
                <FormControl>
                  <Input placeholder="https://..." {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </section>

        <Separator />

        <section className="space-y-5">
          <SectionTitle
            title="Service"
            description="What does this persona offer?"
          />
          <FormField
            control={form.control}
            name="serviceName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Service name</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="serviceDescription"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Description</FormLabel>
                <FormControl>
                  <Textarea rows={3} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="serviceCategory"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Category</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </section>

        <Separator />

        <section className="space-y-5">
          <SectionTitle
            title="Personality & tools"
            description="System prompt + MCP servers."
          />
          <FormField
            control={form.control}
            name="prompt"
            render={({ field }) => (
              <FormItem>
                <FormLabel>System prompt</FormLabel>
                <FormControl>
                  <Textarea rows={8} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="mcpServers"
            render={({ field }) => (
              <FormItem>
                <FormLabel>MCP servers</FormLabel>
                <FormControl>
                  <McpPicker
                    value={field.value ?? []}
                    onChange={field.onChange}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </section>

        <Separator />

        <section className="space-y-5">
          <SectionTitle title="URL slug" description="Public address." />
          <FormField
            control={form.control}
            name="slug"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Slug</FormLabel>
                <FormControl>
                  <Input {...field} disabled={isPublished} />
                </FormControl>
                <FormDescription>
                  {isPublished
                    ? "Cannot change the slug while the bot is published."
                    : "Lowercase letters, numbers and hyphens only."}
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </section>

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="ghost"
            onClick={() => form.reset(botToValues(bot))}
            disabled={update.isPending || !form.formState.isDirty}
          >
            Discard
          </Button>
          <Button type="submit" disabled={update.isPending}>
            {update.isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-2 h-4 w-4" />
            )}
            Save changes
          </Button>
        </div>
      </form>
    </Form>
  );
}

function SectionTitle({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div>
      <h3 className="text-base font-semibold">{title}</h3>
      <p className="text-muted-foreground text-sm">{description}</p>
    </div>
  );
}
