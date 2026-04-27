"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ExternalLink,
  Loader2,
  Plug,
  Sparkles,
  User,
} from "lucide-react";

import { useBot } from "@/hooks/use-bots";
import { useMcpServers } from "@/hooks/use-mcp-servers";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BotEditForm } from "@/components/bots/bot-edit-form";
import { PublishControls } from "@/components/bots/publish-controls";
import { RagUploader } from "@/components/bots/rag-uploader";
import { DeleteBotDialog } from "@/components/bots/delete-bot-dialog";

export default function BotDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const { data: bot, isLoading, isError, error } = useBot(id);
  const { data: mcpCatalog } = useMcpServers();

  if (isLoading) {
    return (
      <div className="text-muted-foreground flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  if (isError || !bot) {
    return (
      <Card className="border-destructive/40">
        <CardContent className="space-y-3 py-6">
          <p className="text-destructive font-medium">Bot not found</p>
          <p className="text-muted-foreground text-sm">
            {error instanceof Error ? error.message : "Try going back to the list."}
          </p>
          <Button variant="outline" size="sm" render={<Link href="/bots" />}>
            Back to my bots
          </Button>
        </CardContent>
      </Card>
    );
  }

  const mcpById = new Map((mcpCatalog ?? []).map((s) => [s.id, s]));

  return (
    <div className="space-y-6">
      <div>
        <Button
          variant="ghost"
          size="sm"
          className="-ml-2"
          render={<Link href="/bots" />}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to my bots
        </Button>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="bg-muted flex h-16 w-16 items-center justify-center overflow-hidden rounded-full">
            {bot.personaPhotoUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={bot.personaPhotoUrl}
                alt={bot.personaName}
                className="h-full w-full object-cover"
              />
            ) : (
              <User className="text-muted-foreground h-8 w-8" />
            )}
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              {bot.personaName}
            </h1>
            <p className="text-muted-foreground">{bot.personaProfession}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Badge
                variant={bot.status === "published" ? "default" : "secondary"}
                className={
                  bot.status === "published"
                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                    : ""
                }
              >
                {bot.status}
              </Badge>
              <code className="bg-muted rounded px-1.5 py-0.5 font-mono text-xs">
                /{bot.slug}
              </code>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {bot.publicUrl && (
            <Button
              variant="outline"
              render={
                <a href={bot.publicUrl} target="_blank" rel="noreferrer" />
              }
            >
              <ExternalLink className="mr-2 h-4 w-4" />
              Open in Hologram
            </Button>
          )}
          <DeleteBotDialog botId={bot.id} botName={bot.personaName} />
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="w-full justify-start overflow-auto">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="config">Configuration</TabsTrigger>
          <TabsTrigger value="mcps">MCPs</TabsTrigger>
          <TabsTrigger value="rag">RAG</TabsTrigger>
          <TabsTrigger value="publish">Publish</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" /> Persona
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p className="font-medium">{bot.personaName}</p>
                <p className="text-muted-foreground">{bot.personaProfession}</p>
                {bot.personaDescription && (
                  <>
                    <Separator />
                    <p className="text-muted-foreground whitespace-pre-wrap">
                      {bot.personaDescription}
                    </p>
                  </>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5" /> Service
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p className="font-medium">{bot.serviceName}</p>
                {bot.serviceCategory && (
                  <p className="text-muted-foreground">{bot.serviceCategory}</p>
                )}
                {bot.serviceDescription && (
                  <>
                    <Separator />
                    <p className="text-muted-foreground whitespace-pre-wrap">
                      {bot.serviceDescription}
                    </p>
                  </>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>System prompt</CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="bg-muted/50 max-h-72 overflow-auto rounded-md border p-4 font-mono text-sm whitespace-pre-wrap">
                {bot.prompt}
              </pre>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="config">
          <Card>
            <CardHeader>
              <CardTitle>Edit configuration</CardTitle>
            </CardHeader>
            <CardContent>
              <BotEditForm bot={bot} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="mcps">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plug className="h-5 w-5" />
                Connected MCP servers
              </CardTitle>
            </CardHeader>
            <CardContent>
              {bot.mcpServers.length === 0 ? (
                <p className="text-muted-foreground text-sm">
                  This bot has no MCP servers connected yet. Add some from the
                  Configuration tab.
                </p>
              ) : (
                <ul className="grid gap-3 sm:grid-cols-2">
                  {bot.mcpServers.map((id) => {
                    const meta = mcpById.get(id);
                    return (
                      <li
                        key={id}
                        className="flex items-start gap-3 rounded-lg border p-3"
                      >
                        <Plug className="text-muted-foreground mt-0.5 h-4 w-4 shrink-0" />
                        <div className="min-w-0">
                          <p className="font-medium">{meta?.name ?? id}</p>
                          <p className="text-muted-foreground text-sm">
                            {meta?.description ?? "Custom MCP server"}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="rag">
          <RagUploader bot={bot} />
        </TabsContent>

        <TabsContent value="publish">
          <PublishControls bot={bot} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
