"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm, type FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Plug,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";

import { ApiError } from "@/lib/api";
import {
  botFormSchema,
  slugify,
  type BotFormValues,
} from "@/lib/schemas";
import { useCreateBot } from "@/hooks/use-bots";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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

type StepId = "persona" | "service" | "prompt" | "review";

const STEPS: Array<{
  id: StepId;
  title: string;
  description: string;
  fields: Array<FieldPath<BotFormValues>>;
}> = [
  {
    id: "persona",
    title: "Persona",
    description: "Who is this agent? Identity that will appear to users.",
    fields: [
      "personaName",
      "personaProfession",
      "personaDescription",
      "personaPhotoUrl",
    ],
  },
  {
    id: "service",
    title: "Service",
    description: "What service does this persona offer?",
    fields: ["serviceName", "serviceDescription", "serviceCategory"],
  },
  {
    id: "prompt",
    title: "Personality & Tools",
    description:
      "Instruct the agent and pick the MCP servers it can use during a conversation.",
    fields: ["prompt", "mcpServers"],
  },
  {
    id: "review",
    title: "Review",
    description: "Pick a unique URL slug and double-check everything.",
    fields: ["slug"],
  },
];

const DEFAULTS: BotFormValues = {
  personaName: "",
  personaProfession: "",
  personaDescription: "",
  personaPhotoUrl: "",
  serviceName: "",
  serviceDescription: "",
  serviceCategory: "",
  prompt: "",
  mcpServers: [],
  slug: "",
};

export function BotWizard() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [slugTouched, setSlugTouched] = useState(false);

  const form = useForm<BotFormValues>({
    resolver: zodResolver(botFormSchema),
    defaultValues: DEFAULTS,
    mode: "onTouched",
  });

  const personaName = form.watch("personaName");
  useEffect(() => {
    if (!slugTouched && personaName) {
      form.setValue("slug", slugify(personaName), { shouldValidate: false });
    }
  }, [personaName, slugTouched, form]);

  const createBot = useCreateBot();
  const isLast = step === STEPS.length - 1;
  const current = STEPS[step];

  async function nextStep() {
    const ok = await form.trigger(current.fields, { shouldFocus: true });
    if (!ok) return;
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  }

  async function onSubmit(values: BotFormValues) {
    try {
      const payload = {
        ...values,
        personaDescription: values.personaDescription || undefined,
        personaPhotoUrl: values.personaPhotoUrl || undefined,
        serviceDescription: values.serviceDescription || undefined,
        serviceCategory: values.serviceCategory || undefined,
      };
      const bot = await createBot.mutateAsync(payload);
      toast.success("Bot created");
      router.replace(`/bots/${bot.id}`);
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Could not create bot";
      toast.error(msg);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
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
          <h1 className="mt-2 text-3xl font-bold tracking-tight">
            New AI Bot
          </h1>
          <p className="text-muted-foreground mt-1">{current.description}</p>
        </div>
      </div>

      <Stepper steps={STEPS} current={step} onPick={(i) => i < step && setStep(i)} />

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{current.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              {current.id === "persona" && <PersonaFields form={form} />}
              {current.id === "service" && <ServiceFields form={form} />}
              {current.id === "prompt" && <PromptFields form={form} />}
              {current.id === "review" && (
                <ReviewFields
                  form={form}
                  slugTouched={slugTouched}
                  setSlugTouched={setSlugTouched}
                />
              )}
            </CardContent>
          </Card>

          <div className="flex flex-col-reverse items-stretch gap-2 sm:flex-row sm:items-center sm:justify-between">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0 || createBot.isPending}
            >
              <ArrowLeft className="mr-2 h-4 w-4" /> Previous
            </Button>

            {!isLast ? (
              <Button type="button" onClick={nextStep}>
                Next <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              <Button type="submit" disabled={createBot.isPending}>
                {createBot.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="mr-2 h-4 w-4" />
                )}
                Create bot
              </Button>
            )}
          </div>
        </form>
      </Form>
    </div>
  );
}

type StepperProps = {
  steps: typeof STEPS;
  current: number;
  onPick: (index: number) => void;
};

function Stepper({ steps, current, onPick }: StepperProps) {
  return (
    <ol className="grid gap-2 sm:grid-cols-4">
      {steps.map((step, i) => {
        const state =
          i < current ? "done" : i === current ? "active" : "pending";
        return (
          <li key={step.id}>
            <button
              type="button"
              onClick={() => onPick(i)}
              className={cn(
                "flex w-full items-center gap-3 rounded-lg border p-3 text-left transition-colors",
                state === "active" && "border-primary bg-primary/5",
                state === "done" && "border-emerald-500/50 bg-emerald-500/5",
                state === "pending" && "text-muted-foreground",
                i < current ? "cursor-pointer hover:bg-muted/50" : "cursor-default",
              )}
            >
              <span
                className={cn(
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                  state === "active" &&
                    "bg-primary text-primary-foreground",
                  state === "done" && "bg-emerald-500 text-white",
                  state === "pending" && "bg-muted text-muted-foreground",
                )}
              >
                {state === "done" ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  i + 1
                )}
              </span>
              <span className="text-sm font-medium leading-tight">
                {step.title}
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

type FormProp = { form: ReturnType<typeof useForm<BotFormValues>> };

function PersonaFields({ form }: FormProp) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          control={form.control}
          name="personaName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input placeholder="Alex" {...field} />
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
                <Input placeholder="Plumber" {...field} />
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
              <Textarea
                rows={3}
                placeholder="Licensed plumber with 10+ years of experience. Fast response."
                {...field}
              />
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
            <FormDescription>
              Public link to a square headshot. Optional.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );
}

function ServiceFields({ form }: FormProp) {
  return (
    <>
      <FormField
        control={form.control}
        name="serviceName"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Service name</FormLabel>
            <FormControl>
              <Input placeholder="Emergency repairs" {...field} />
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
            <FormLabel>Service description</FormLabel>
            <FormControl>
              <Textarea
                rows={3}
                placeholder="Leaks, pipes, 24/7 availability across the city."
                {...field}
              />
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
              <Input placeholder="home, health, education..." {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );
}

function PromptFields({ form }: FormProp) {
  return (
    <>
      <FormField
        control={form.control}
        name="prompt"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Personality & instructions (system prompt)</FormLabel>
            <FormControl>
              <Textarea
                rows={8}
                placeholder="You are a friendly professional. Ask clarifying questions about the issue, propose times, and confirm appointment details. Keep replies short."
                {...field}
              />
            </FormControl>
            <FormDescription>
              Tell the agent how to behave, its tone, and what it should always
              do or avoid.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <Separator />

      <FormField
        control={form.control}
        name="mcpServers"
        render={({ field }) => (
          <FormItem>
            <div className="flex items-center gap-2">
              <Plug className="text-muted-foreground h-4 w-4" />
              <FormLabel className="m-0">MCP servers</FormLabel>
            </div>
            <FormDescription>
              External tools the agent can use during a conversation. Pick at
              least one.
            </FormDescription>
            <FormControl>
              <McpPicker value={field.value ?? []} onChange={field.onChange} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );
}

function ReviewFields({
  form,
  slugTouched,
  setSlugTouched,
}: FormProp & {
  slugTouched: boolean;
  setSlugTouched: (v: boolean) => void;
}) {
  const values = form.watch();
  const baseDomain = useMemo(() => {
    return process.env.NEXT_PUBLIC_BASE_DOMAIN || "agents.<team>.example.com";
  }, []);

  return (
    <>
      <FormField
        control={form.control}
        name="slug"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Public URL slug</FormLabel>
            <FormControl>
              <Input
                placeholder="my-plumber-bot"
                {...field}
                onChange={(e) => {
                  setSlugTouched(true);
                  field.onChange(slugify(e.target.value));
                }}
              />
            </FormControl>
            <FormDescription className="font-mono text-xs break-all">
              https://{field.value || "<slug>"}.{baseDomain}
            </FormDescription>
            <FormDescription>
              Lowercase letters, numbers and hyphens only. 3 to 80 characters.
              {!slugTouched && " Auto-generated from the persona name."}
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <Separator />

      <div className="grid gap-4 sm:grid-cols-2">
        <ReviewBlock label="Persona">
          <p className="font-medium">{values.personaName}</p>
          <p className="text-muted-foreground">{values.personaProfession}</p>
          {values.personaDescription && (
            <p className="text-muted-foreground mt-1 line-clamp-3">
              {values.personaDescription}
            </p>
          )}
        </ReviewBlock>
        <ReviewBlock label="Service">
          <p className="font-medium">{values.serviceName}</p>
          {values.serviceCategory && (
            <p className="text-muted-foreground">{values.serviceCategory}</p>
          )}
          {values.serviceDescription && (
            <p className="text-muted-foreground mt-1 line-clamp-3">
              {values.serviceDescription}
            </p>
          )}
        </ReviewBlock>
        <ReviewBlock label="MCP servers" className="sm:col-span-2">
          {values.mcpServers && values.mcpServers.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {values.mcpServers.map((m) => (
                <span
                  key={m}
                  className="bg-muted rounded-md px-2 py-0.5 text-xs"
                >
                  {m}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-sm">None selected</p>
          )}
        </ReviewBlock>
      </div>
    </>
  );
}

function ReviewBlock({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("rounded-lg border p-4 text-sm", className)}>
      <p className="text-muted-foreground mb-2 text-xs font-medium uppercase tracking-wide">
        {label}
      </p>
      {children}
    </div>
  );
}
