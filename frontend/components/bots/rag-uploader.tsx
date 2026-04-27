"use client";

import { FileText, UploadCloud } from "lucide-react";
import type { Bot } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function RagUploader({ bot }: { bot: Bot }) {
  const docs = bot.ragDocuments ?? [];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Knowledge base (RAG)
          </CardTitle>
          <Badge variant="outline">Coming soon</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="border-muted-foreground/20 flex flex-col items-center gap-2 rounded-lg border-2 border-dashed p-8 text-center">
          <UploadCloud className="text-muted-foreground h-8 w-8" />
          <p className="font-medium">Upload documents</p>
          <p className="text-muted-foreground max-w-md text-sm">
            Soon you&apos;ll be able to upload PDFs and Markdown files so the
            agent can answer using your own knowledge base. The backend RAG
            ingestion endpoint is being wired up.
          </p>
          <Button disabled className="mt-2" type="button">
            Upload disabled
          </Button>
        </div>

        {docs.length > 0 && (
          <ul className="grid gap-2">
            {docs.map((d) => (
              <li
                key={d.id}
                className="flex items-center justify-between rounded-md border p-3 text-sm"
              >
                <span className="truncate font-medium">{d.filename}</span>
                <span className="text-muted-foreground">
                  {(d.size / 1024).toFixed(1)} KB
                </span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
