"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { McpServer } from "@/lib/types";

export function useMcpServers() {
  return useQuery<McpServer[]>({
    queryKey: ["mcp", "servers"],
    queryFn: api.listMcpServers,
    staleTime: 5 * 60_000,
  });
}
