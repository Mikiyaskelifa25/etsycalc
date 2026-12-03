"use client";

import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Mail } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

const schema = z.object({
  name: z.string().trim().min(1, "Please tell us your name.").max(100),
  email: z.string().trim().email("Enter a valid email address."),
  topic: z.enum(["general", "bug", "fee-data", "business"]),
  message: z.string().trim().min(10, "Give us a little more detail (10+ characters).").max(5000),
});

type FormValues = z.infer<typeof schema>;

const TOPIC_LABELS: Record<FormValues["topic"], string> = {
  general: "General question",
  bug: "Something's broken",
  "fee-data": "Fee data correction",
  business: "Business / advertising",
};

export function ContactForm({ email }: { email: string }) {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", topic: "general", message: "" },
  });

  function onSubmit(values: FormValues) {
    const subject = `[${TOPIC_LABELS[values.topic]}] EtsyCalc contact from ${values.name}`;
    const body = `${values.message}\n\n—\nFrom: ${values.name} <${values.email}>`;
    const mailto = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailto;
    setSentTo(email);
    reset();
  }

  if (sentTo) {
    return (
      <div role="status" className="rounded-2xl border border-brand-border bg-brand-soft p-6">
        <p className="flex items-center gap-2 font-semibold text-brand-strong">
          <CheckCircle2 className="h-5 w-5" aria-hidden />
          Your email app should be opening
        </p>
        <p className="mt-2 text-sm text-ink-soft">
          We&apos;ve prepared a message to <span className="font-semibold">{sentTo}</span> — just press send. If nothing
          happened, copy the address and email us manually.
        </p>
        <Button variant="outline" className="mt-4" onClick={() => setSentTo(null)}>
          Write another message
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="contact-name">Your name</Label>
          <Input id="contact-name" className="mt-1.5" invalid={!!errors.name} {...register("name")} />
          {errors.name ? <p className="mt-1 text-xs font-medium text-danger">{errors.name.message}</p> : null}
        </div>
        <div>
          <Label htmlFor="contact-email">Email</Label>
          <Input id="contact-email" type="email" className="mt-1.5" invalid={!!errors.email} {...register("email")} />
          {errors.email ? <p className="mt-1 text-xs font-medium text-danger">{errors.email.message}</p> : null}
        </div>
      </div>
      <div>
        <Label htmlFor="contact-topic">Topic</Label>
        <select
          id="contact-topic"
          className="mt-1.5 h-10 w-full cursor-pointer rounded-lg border border-line-strong bg-surface px-3 text-sm text-ink focus-visible:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          {...register("topic")}
        >
          {Object.entries(TOPIC_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <div>
        <Label htmlFor="contact-message">Message</Label>
        <Textarea id="contact-message" className="mt-1.5" invalid={!!errors.message} {...register("message")} />
        {errors.message ? <p className="mt-1 text-xs font-medium text-danger">{errors.message.message}</p> : null}
      </div>
      <p className="text-xs leading-relaxed text-ink-faint">
        This form opens your own email client — we never store messages on this site. Fee-data corrections are especially
        welcome: include what your Etsy statement shows.
      </p>
      <Button type="submit" disabled={isSubmitting} className="inline-flex items-center gap-2">
        <Mail className="h-4 w-4" aria-hidden />
        Open email draft
      </Button>
    </form>
  );
}
