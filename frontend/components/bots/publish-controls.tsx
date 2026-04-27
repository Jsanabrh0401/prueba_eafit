"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Copy,
  ExternalLink,
  Loader2,
  PowerOff,
  Rocket,
} from "lucide-react";
import { toast } from "sonner";

import { ApiError } from "@/lib/api";
import type { Bot } from "@/lib/types";
import { usePublishBot, useUnpublishBot } from "@/hooks/use-bots";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function PublishControls({ bot }: { bot: Bot }) {
  const publish = usePublishBot(bot.id);
  const unpublish = useUnpublishBot(bot.id);
  const [copied, setCopied] = useState(false);

  const isPublished = bot.status === "published";

  async function handlePublish() {
    try {
      await publish.mutateAsync();
      toast.success("Bot published");
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Could not publish";
      toast.error(msg);
    }
  }

  async function handleUnpublish() {
    try {
      await unpublish.mutateAsync();
      toast.success("Bot unpublished");
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Could not unpublish";
      toast.error(msg);
    }
  }

  async function copyUrl() {
    if (!bot.publicUrl) return;
    try {
      await navigator.clipboard.writeText(bot.publicUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Could not copy");
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <CardTitle className="flex items-center gap-2">
            <Rocket className="h-5 w-5" />
            Deployment
          </CardTitle>
          <Badge
            variant={isPublished ? "default" : "secondary"}
            className={
              isPublished
                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                : ""
            }
          >
            {isPublished ? "Published" : "Draft"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {isPublished && bot.publicUrl ? (
          <>
            <p className="text-muted-foreground text-sm">
              Your bot is live. Share this URL or scan it from Hologram to chat
              with the agent.
            </p>
            <div className="bg-muted flex items-center gap-2 rounded-md border p-2">
              <code className="flex-1 truncate font-mono text-sm">
                {bot.publicUrl}
              </code>
              <Button size="sm" variant="ghost" onClick={copyUrl}>
                {copied ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                render={
                  <a href={bot.publicUrl} target="_blank" rel="noreferrer" />
                }
              >
                <ExternalLink className="h-4 w-4" />
              </Button>
            </div>
            <Button
              variant="destructive"
              onClick={handleUnpublish}
              disabled={unpublish.isPending}
            >
              {unpublish.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <PowerOff className="mr-2 h-4 w-4" />
              )}
              Unpublish
            </Button>
          </>
        ) : (
          <>
            <p className="text-muted-foreground text-sm">
              Publishing deploys the bot to the Kubernetes cluster and exposes
              it on a public URL ready for Hologram.
            </p>
            <Button onClick={handlePublish} disabled={publish.isPending}>
              {publish.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Rocket className="mr-2 h-4 w-4" />
              )}
              Publish
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}
