"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { contactSchema } from "@/lib/validations";
import type { z } from "zod";
import { Button, Field, Input, Textarea } from "@/components/ui/primitives";

type ContactInput = z.input<typeof contactSchema>;
type ContactValues = z.output<typeof contactSchema>;

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle",
  );
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactInput, unknown, ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: "",
      email: "",
      subject: "",
      message: "",
      website: "",
    },
  });

  async function onSubmit(values: ContactValues) {
    setStatus("sending");
    setServerError(null);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error || "Failed to send message");
      setStatus("sent");
      reset();
    } catch (error) {
      setStatus("error");
      setServerError(error instanceof Error ? error.message : "Something went wrong");
    }
  }

  if (status === "sent") {
    return (
      <div className="bento-card flex flex-col items-center justify-center rounded-2xl px-6 py-16 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/12 text-emerald-400">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <h3 className="font-display text-2xl font-semibold text-ink">
          Message received
        </h3>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-subtle">
          Thank you for reaching out. Your message has been saved and I will get
          back to you as soon as possible.
        </p>
        <Button variant="outline" className="mt-6" onClick={() => setStatus("idle")}>
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="bento-card rounded-2xl p-6 sm:p-8" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Your name" required error={errors.name?.message}>
          <Input
            placeholder="Jane Doe"
            autoComplete="name"
            {...register("name")}
          />
        </Field>
        <Field label="Email address" required error={errors.email?.message}>
          <Input
            type="email"
            placeholder="jane@example.com"
            autoComplete="email"
            {...register("email")}
          />
        </Field>
      </div>

      <div className="mt-5">
        <Field label="Subject" error={errors.subject?.message}>
          <Input placeholder="Let's collaborate" {...register("subject")} />
        </Field>
      </div>

      <div className="mt-5">
        <Field label="Message" required error={errors.message?.message}>
          <Textarea
            placeholder="Tell me about your project, idea, or question…"
            className="min-h-40"
            {...register("message")}
          />
        </Field>
      </div>

      {/* Honeypot — hidden from users, catches automated submissions */}
      <div className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
        <label>
          Website
          <input type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
        </label>
      </div>

      {status === "error" && serverError && (
        <p className="mt-4 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-400">
          {serverError}
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-subtle">
          Your message is delivered securely and never shared.
        </p>
        <Button type="submit" size="lg" disabled={status === "sending"}>
          {status === "sending" ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Sending…
            </>
          ) : (
            <>
              Send Message <Send className="h-4 w-4" />
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
