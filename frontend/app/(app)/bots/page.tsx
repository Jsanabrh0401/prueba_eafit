"use client";

import Link from "next/link";
import { Bot as BotIcon, Loader2, Plus } from "lucide-react";

import { useBots } from "@/hooks/use-bots";
import { BotCard } from "@/components/bots/bot-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function BotsPage() {
  const { data: bots, isLoading, isError, error, refetch } = useBots();

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My AI Bots</h1>
          <p className="text-muted-foreground mt-1">
            Configure, publish and share your Persona AI Agents.
          </p>
        </div>
        <Button size="lg" render={<Link href="/bots/new" />}>
          <Plus className="mr-2 h-4 w-4" />
          New AI Bot
        </Button>
      </div>

      {isLoading && (
        <div className="text-muted-foreground flex items-center justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      )}

      {isError && (
        <Card className="border-destructive/40">
          <CardContent className="flex flex-col items-start gap-3 py-6">
            <p className="text-destructive font-medium">
              Could not load your bots.
            </p>
            <p className="text-muted-foreground text-sm">
              {error instanceof Error ? error.message : "Unknown error"}
            </p>
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              Try again
            </Button>
          </CardContent>
        </Card>
      )}

      {bots && bots.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-4 py-16 text-center">
            <div className="bg-primary/10 text-primary flex h-14 w-14 items-center justify-center rounded-full">
              <BotIcon className="h-7 w-7" />
            </div>
            <div className="space-y-1">
              <h2 className="text-lg font-semibold">No bots yet</h2>
              <p className="text-muted-foreground max-w-sm text-sm">
                Create your first Persona AI Agent and publish it so your
                clients can connect through Hologram.
              </p>
            </div>
            <Button render={<Link href="/bots/new" />}>
              <Plus className="mr-2 h-4 w-4" />
              Create your first bot
            </Button>
          </CardContent>
        </Card>
      )}

      {bots && bots.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {bots.map((bot) => (
            <BotCard key={bot.id} bot={bot} />
          ))}
        </div>
      )}
    </div>
  );
}
