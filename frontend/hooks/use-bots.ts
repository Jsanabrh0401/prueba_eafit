"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Bot, CreateBotInput, UpdateBotInput } from "@/lib/types";

export const botsKeys = {
  all: ["bots"] as const,
  list: () => [...botsKeys.all, "list"] as const,
  detail: (id: string) => [...botsKeys.all, "detail", id] as const,
};

export function useBots() {
  return useQuery<Bot[]>({
    queryKey: botsKeys.list(),
    queryFn: api.listBots,
  });
}

export function useBot(id: string | undefined) {
  return useQuery<Bot>({
    queryKey: id ? botsKeys.detail(id) : ["bots", "detail", "_"],
    queryFn: () => api.getBot(id!),
    enabled: !!id,
  });
}

export function useCreateBot() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateBotInput) => api.createBot(input),
    onSuccess: (bot) => {
      qc.invalidateQueries({ queryKey: botsKeys.list() });
      qc.setQueryData(botsKeys.detail(bot.id), bot);
    },
  });
}

export function useUpdateBot(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateBotInput) => api.updateBot(id, input),
    onSuccess: (bot) => {
      qc.invalidateQueries({ queryKey: botsKeys.list() });
      qc.setQueryData(botsKeys.detail(bot.id), bot);
    },
  });
}

export function useDeleteBot() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deleteBot(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: botsKeys.list() });
    },
  });
}

export function usePublishBot(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.publishBot(id),
    onSuccess: (bot) => {
      qc.invalidateQueries({ queryKey: botsKeys.list() });
      qc.setQueryData(botsKeys.detail(bot.id), bot);
    },
  });
}

export function useUnpublishBot(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.unpublishBot(id),
    onSuccess: (bot) => {
      qc.invalidateQueries({ queryKey: botsKeys.list() });
      qc.setQueryData(botsKeys.detail(bot.id), bot);
    },
  });
}
