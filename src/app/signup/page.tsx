"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, CheckCircle2, Circle } from "lucide-react";
import { toast } from "sonner";
import { PublicLayout } from "@/components/layout/public-layout";
import { RetrieveLogo } from "@/components/brand/retrieve-logo";
import { Button, Card, Input } from "@/components/ui/primitives";
import { useRetrieveStore } from "@/context/store-context";
import { signupSchema, type SignupFormValues } from "@/lib/validations";

export default function SignupPage() {
  const router = useRouter();
  const { register: createAccount } = useRetrieveStore();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      institutionId: "",
      email: "",
      password: "",
      confirmPassword: "",
      acceptTerms: false,
    },
  });

  const passwordVal = watch("password") ?? "";
  const checks = [
    { label: "8+ characters", ok: passwordVal.length >= 8 },
    { label: "Uppercase", ok: /[A-Z]/.test(passwordVal) },
    { label: "Lowercase", ok: /[a-z]/.test(passwordVal) },
    { label: "Number", ok: /[0-9]/.test(passwordVal) },
    { label: "Symbol", ok: /[^a-zA-Z0-9]/.test(passwordVal) },
  ];

  const onSubmit = (values: SignupFormValues) => {
    const res = createAccount({
      firstName: values.firstName,
      lastName: values.lastName,
      institutionId: values.institutionId,
      email: values.email,
      password: values.password,
    });
    if (!res.ok) {
      toast.error(res.message ?? "Registration failed.");
      return;
    }
    toast.success("Account created! Welcome to Retrieve.");
    router.push("/dashboard");
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
        <Card className="p-6 sm:p-8">
          <RetrieveLogo />
          <h1 className="mt-5 text-2xl font-bold tracking-tight text-foreground">
            Create your campus account
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Register a local demo account to test submitting items, claiming, and
            admin notifications end-to-end.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">
                  First Name *
                </label>
                <Input placeholder="Alex" {...register("firstName")} />
                {errors.firstName && (
                  <p className="mt-1 text-xs text-rose-600">
                    {errors.firstName.message}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">
                  Last Name *
                </label>
                <Input placeholder="Rivera" {...register("lastName")} />
                {errors.lastName && (
                  <p className="mt-1 text-xs text-rose-600">
                    {errors.lastName.message}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">
                  Student / Staff ID *
                </label>
                <Input placeholder="2026-14820" {...register("institutionId")} />
                {errors.institutionId && (
                  <p className="mt-1 text-xs text-rose-600">
                    {errors.institutionId.message}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">
                  Campus Email *
                </label>
                <Input
                  type="email"
                  placeholder="alex.rivera@campus.edu"
                  {...register("email")}
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-rose-600">
                    {errors.email.message}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">
                  Password *
                </label>
                <Input
                  type="password"
                  placeholder="Min 8 characters"
                  {...register("password")}
                />
                {errors.password && (
                  <p className="mt-1 text-xs text-rose-600">
                    {errors.password.message}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">
                  Confirm Password *
                </label>
                <Input
                  type="password"
                  placeholder="Re-enter password"
                  {...register("confirmPassword")}
                />
                {errors.confirmPassword && (
                  <p className="mt-1 text-xs text-rose-600">
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>
            </div>

            {/* Live Password Strength Checklist */}
            <div className="flex flex-wrap gap-x-4 gap-y-1.5 rounded-lg border border-border bg-surface-subtle/50 px-3.5 py-2.5 text-xs">
              {checks.map((c) => (
                <span
                  key={c.label}
                  className={
                    c.ok
                      ? "inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium"
                      : "inline-flex items-center gap-1 text-muted-foreground"
                  }
                >
                  {c.ok ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : (
                    <Circle className="h-3.5 w-3.5" />
                  )}
                  {c.label}
                </span>
              ))}
            </div>

            <label className="flex items-start gap-2.5 text-xs text-muted-foreground cursor-pointer">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 rounded border-border accent-primary"
                {...register("acceptTerms")}
              />
              <span>
                I agree to submit truthful lost &amp; found listings and respect
                campus privacy and handover policies.
              </span>
            </label>
            {errors.acceptTerms && (
              <p className="text-xs text-rose-600">{errors.acceptTerms.message}</p>
            )}

            <Button type="submit" variant="primary" size="lg" className="w-full">
              Create Demo Account
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-primary hover:underline"
            >
              Sign in
            </Link>
          </p>
        </Card>
      </div>
    </PublicLayout>
  );
}
