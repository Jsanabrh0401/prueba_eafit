"use client";

import Link from "next/link";
import { ExternalLink, Pencil, User } from "lucide-react";

import type { Bot } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

function StatusBadge({ status }: { status: Bot["status"] }) {
  const isPublished = status === "published";
  return (
    <Badge
      variant={isPublished ? "default" : "secondary"}
      className={cn(
        "uppercase tracking-wide",
        isPublished && "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
      )}
    >
      <span
        className={cn(
          "mr-1 inline-block h-1.5 w-1.5 rounded-full",
          isPublished ? "bg-emerald-500" : "bg-muted-foreground/50",
        )}
      />
      {status}
    </Badge>
  );
}

export function BotCard({ bot }: { bot: Bot }) {
  return (
    <Card className="group flex flex-col overflow-hidden transition-shadow hover:shadow-lg">
      <CardHeader className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="bg-muted flex h-12 w-12 items-center justify-center overflow-hidden rounded-full">
              {bot.personaPhotoUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={bot.personaPhotoUrl}
                  alt={bot.personaName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <User className="text-muted-foreground h-6 w-6" />
              )}
            </div>
            <div className="min-w-0">
              <CardTitle className="truncate text-base">
                {bot.personaName}
              </CardTitle>
              <CardDescription className="truncate">
                {bot.personaProfession}
              </CardDescription>
            </div>
          </div>
          <StatusBadge status={bot.status} />
        </div>
      </CardHeader>

      <CardContent className="flex-1">
        <p className="text-muted-foreground line-clamp-2 text-sm">
          {bot.serviceDescription || bot.serviceName}
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {bot.mcpServers.slice(0, 4).map((id) => (
            <Badge key={id} variant="outline" className="text-xs font-normal">
              {id}
            </Badge>
          ))}
          {bot.mcpServers.length > 4 && (
            <Badge variant="outline" className="text-xs font-normal">
              +{bot.mcpServers.length - 4}
            </Badge>
          )}
        </div>
      </CardContent>

      <CardFooter className="flex gap-2 border-t pt-4">
        <Button
          variant="outline"
          size="sm"
          className="flex-1"
          render={<Link href={`/bots/${bot.id}`} />}
        >
          <Pencil className="mr-2 h-4 w-4" />
          Configure
        </Button>
        {bot.publicUrl ? (
          <Button
            size="sm"
            variant="default"
            className="flex-1"
            render={
              <a
                href={bot.publicUrl}
                target="_blank"
                rel="noreferrer"
              />
            }
          >
            <ExternalLink className="mr-2 h-4 w-4" />
            Open
          </Button>
        ) : (
          <Button
            size="sm"
            variant="ghost"
            disabled
            className="flex-1 text-muted-foreground"
          >
            Not published
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
