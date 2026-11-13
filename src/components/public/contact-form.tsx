"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { contactFormSchema } from "@/lib/validations/schemas";
import { publicDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/types/database";

type ContactFormInput = z.input<typeof contactFormSchema>;

export function ContactForm({ locale }: { locale: Locale }) {
  const t = publicDictionary[locale].contact;
  const [submitting, setSubmitting] = React.useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormInput>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: "",
      email: "",
      subject: "",
      message: "",
      website: "",
    },
  });

  const onSubmit = async (values: ContactFormInput) => {
    setSubmitting(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      if (response.status === 429) {
        toast.error(t.rateLimited);
        return;
      }

      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        toast.error(data.error ?? "Failed to send message");
        return;
      }

      toast.success(t.success);
      reset();
    } catch {
      toast.error("Network error while sending message");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-5 rounded-lg border border-border bg-surface p-6"
    >
      {/* Honeypot field — hidden from real users */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input
          id="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          {...register("website")}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="contact-name" className="block font-mono text-xs uppercase tracking-wider text-foreground">
            {t.nameLabel}
          </label>
          <input
            id="contact-name"
            type="text"
            {...register("name")}
            className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          />
          {errors.name ? (
            <p className="text-xs text-red-600 dark:text-red-400">{errors.name.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="contact-email" className="block font-mono text-xs uppercase tracking-wider text-foreground">
            {t.emailLabel}
          </label>
          <input
            id="contact-email"
            type="email"
            {...register("email")}
            className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          />
          {errors.email ? (
            <p className="text-xs text-red-600 dark:text-red-400">{errors.email.message}</p>
          ) : null}
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="contact-subject" className="block font-mono text-xs uppercase tracking-wider text-foreground">
          {t.subjectLabel}
        </label>
        <input
          id="contact-subject"
          type="text"
          {...register("subject")}
          className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        />
        {errors.subject ? (
          <p className="text-xs text-red-600 dark:text-red-400">{errors.subject.message}</p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <label htmlFor="contact-message" className="block font-mono text-xs uppercase tracking-wider text-foreground">
          {t.messageLabel}
        </label>
        <textarea
          id="contact-message"
          rows={5}
          {...register("message")}
          className="w-full rounded-md border border-border bg-background p-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        />
        {errors.message ? (
          <p className="text-xs text-red-600 dark:text-red-400">{errors.message.message}</p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex h-10 items-center gap-2 rounded-md bg-accent px-5 font-mono text-xs font-semibold uppercase tracking-wider text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground"
      >
        <Send className="h-3.5 w-3.5" />
        <span>{submitting ? t.sending : t.sendButton}</span>
      </button>
    </form>
  );
}
