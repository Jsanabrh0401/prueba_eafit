"use client";

import { Loader2, Plug } from "lucide-react";

import { useMcpServers } from "@/hooks/use-mcp-servers";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/components/ui/checkbox";
import { Card } from "@/components/ui/card";

type Props = {
  value: string[];
  onChange: (value: string[]) => void;
};

export function McpPicker({ value, onChange }: Props) {
  const { data: servers, isLoading, isError } = useMcpServers();

  function toggle(id: string) {
    if (value.includes(id)) {
      onChange(value.filter((s) => s !== id));
    } else {
      onChange([...value, id]);
    }
  }

  if (isLoading) {
    return (
      <div className="text-muted-foreground flex items-center gap-2 py-4 text-sm">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading available MCP servers...
      </div>
    );
  }

  if (isError || !servers) {
    return (
      <p className="text-destructive text-sm">
        Could not load the MCP catalog. Make sure the backend is running.
      </p>
    );
  }

  if (servers.length === 0) {
    return (
      <p className="text-muted-foreground text-sm">
        No MCP servers configured on this platform yet.
      </p>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {servers.map((server) => {
        const checked = value.includes(server.id);
        return (
          <Card
            key={server.id}
            onClick={() => toggle(server.id)}
            className={cn(
              "hover:border-primary/60 cursor-pointer p-4 transition-colors",
              checked && "border-primary ring-primary/20 ring-2",
            )}
          >
            <div className="flex items-start gap-3">
              <Checkbox
                checked={checked}
                onCheckedChange={() => toggle(server.id)}
                onClick={(e) => e.stopPropagation()}
                className="mt-1"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <Plug className="text-muted-foreground h-4 w-4 shrink-0" />
                  <p className="truncate font-medium">{server.name}</p>
                </div>
                <p className="text-muted-foreground mt-1 text-sm">
                  {server.description}
                </p>
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
