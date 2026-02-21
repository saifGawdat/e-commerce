"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BoxedInput } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

const contactSchema = (t: (key: string) => string) =>
  z.object({
    name: z.string().min(2, t("validation.nameMin")),
    email: z.string().email(t("validation.invalidEmail")),
    phone: z.string().optional(),
    subject: z.string().min(1, t("validation.selectSubject")),
    message: z.string().min(10, t("validation.messageMin")),
  });

type ContactFormData = z.infer<ReturnType<typeof contactSchema>>;

const subjectKeys = [
  "generalInquiry",
  "orderStatus",
  "productQuestion",
  "customRequest",
  "returnsExchanges",
  "other",
] as const;

export const ContactForm: React.FC = () => {
  const t = useTranslations("contact");
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const subjects = subjectKeys.map((key) => ({
    key,
    label: t(`form.subjects.${key}`),
  }));

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema(t)),
  });

  const subjectValue = watch("subject");

  const onSubmit = async (data: ContactFormData) => {
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (response.ok) {
        toast.success(result.message || t("toast.success"));
        reset();
      } else {
        toast.error(result.error || t("toast.error"));
      }
    } catch (error) {
      toast.error(t("toast.genericError"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid sm:grid-cols-2 gap-6">
        <BoxedInput
          label={t("form.name")}
          placeholder={t("form.namePlaceholder")}
          error={errors.name?.message}
          {...register("name")}
        />
        <BoxedInput
          label={t("form.email")}
          type="email"
          placeholder={t("form.emailPlaceholder")}
          error={errors.email?.message}
          {...register("email")}
        />
      </div>

      <BoxedInput
        label={t("form.phone")}
        type="tel"
        placeholder={t("form.phonePlaceholder")}
        {...register("phone")}
      />

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {t("form.subject")}
        </label>
        <Select
          value={subjectValue}
          onValueChange={(value) => setValue("subject", value)}
        >
          <SelectTrigger error={errors.subject?.message}>
            <SelectValue placeholder={t("form.subjectPlaceholder")} />
          </SelectTrigger>
          <SelectContent>
            {subjects.map((subject) => (
              <SelectItem key={subject.key} value={subject.label}>
                {subject.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.subject && (
          <p className="mt-1.5 text-sm text-red-500">{errors.subject.message}</p>
        )}
      </div>

      <Textarea
        label={t("form.message")}
        placeholder={t("form.messagePlaceholder")}
        error={errors.message?.message}
        {...register("message")}
      />

      <Button type="submit" isLoading={isSubmitting} size="lg">
        <Send className="w-4 h-4 mr-2" />
        {t("form.send")}
      </Button>
    </form>
  );
};
