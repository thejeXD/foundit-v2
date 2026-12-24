"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Shield, User as UserIcon, UserCheck } from "lucide-react";
import { toast } from "sonner";
import { PublicLayout } from "@/components/layout/public-layout";
import { RetrieveLogo } from "@/components/brand/retrieve-logo";
import { Badge, Button, Card, Input } from "@/components/ui/primitives";
import { useRetrieveStore } from "@/context/store-context";
import { loginSchema, type LoginFormValues } from "@/lib/validations";

const DEMO_ACCOUNTS = [
  {
    id: "usr-maya",
    name: "Maya Reyes",
    email: "maya.reyes@campus.edu",
    role: "Regular User",
    badge: "default" as const,
    icon: UserIcon,
    dest: "/dashboard",
  },
  {
    id: "usr-claire",
    name: "Claire Mendoza",
    email: "claire.mendoza@campus.edu",
    role: "Staff Officer",
    badge: "staff" as const,
    icon: UserCheck,
    dest: "/admin/claims",
  },
  {
    id: "usr-devon",
    name: "Devon Cruz",
    email: "devon.cruz@campus.edu",
    role: "Administrator",
    badge: "admin" as const,
    icon: Shield,
    dest: "/admin",
  },
];

export default function LoginPage() {
  const router = useRouter();
  const { login, switchDemoUser } = useRetrieveStore();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "maya.reyes@campus.edu",
      password: "Demo@2026",
    },
  });

  const onSubmit = (values: LoginFormValues) => {
    const res = login(values.email, values.password);
    if (!res.ok || !res.data) {
      toast.error(res.message ?? "Sign in failed.");
      return;
    }
    toast.success(`Welcome back, ${res.data.firstName}!`);
    router.push(
      res.data.role === "admin" || res.data.role === "staff"
        ? "/admin"
        : "/dashboard"
    );
  };

  return (
    <PublicLayout>
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-center px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid w-full grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          {/* Login Form */}
          <Card className="p-6 sm:p-8 lg:col-span-7">
            <RetrieveLogo size="md" />
            <h1 className="mt-5 text-2xl font-bold tracking-tight text-foreground">
              Sign in to Retrieve
            </h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Access your listings, track ownership claims, or open the campus
              moderation console.
            </p>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">
                  Campus Email
                </label>
                <Input
                  type="email"
                  autoComplete="email"
                  placeholder="name@campus.edu"
                  {...register("email")}
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-sm font-medium text-foreground">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      toast.info(
                        "Demo mode: Pick any quick-fill demo account on the right!"
                      )
                    }
                    className="text-xs font-medium text-primary hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
                <Input
                  type="password"
                  autoComplete="current-password"
                  placeholder="••••••••"
                  {...register("password")}
                />
                {errors.password && (
                  <p className="mt-1 text-xs text-rose-600">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <Button type="submit" variant="primary" size="lg" className="w-full">
                Sign In
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-muted-foreground">
              New to Retrieve?{" "}
              <Link
                href="/signup"
                className="font-semibold text-primary hover:underline"
              >
                Create a demo account
              </Link>
            </p>
          </Card>

          {/* 1-Click Showcase Accounts */}
          <Card className="p-6 lg:col-span-5 bg-surface-subtle/40">
            <h2 className="text-base font-semibold text-foreground">
              Quick Demo Accounts
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              No backend setup needed. Click any persona to pre-fill credentials
              or jump straight into their workspace.
            </p>

            <div className="mt-4 space-y-3">
              {DEMO_ACCOUNTS.map((acct) => {
                const Icon = acct.icon;
                return (
                  <div
                    key={acct.id}
                    className="rounded-xl border border-border bg-surface p-3.5 transition-colors hover:border-blue-300 dark:hover:border-blue-800"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-subtle text-foreground">
                          <Icon className="h-4 w-4" />
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-foreground">
                            {acct.name}
                          </p>
                          <p className="text-xs text-muted-foreground font-mono">
                            {acct.email}
                          </p>
                        </div>
                      </div>
                      <Badge variant={acct.badge} className="text-[10px]">
                        {acct.role}
                      </Badge>
                    </div>
                    <div className="mt-3 flex gap-2">
                      <Button
                        type="button"
                        size="xs"
                        variant="outline"
                        className="flex-1"
                        onClick={() => {
                          setValue("email", acct.email);
                          setValue("password", "Demo@2026");
                          toast.info(`Filled credentials for ${acct.name}`);
                        }}
                      >
                        Fill Form
                      </Button>
                      <Button
                        type="button"
                        size="xs"
                        variant="primary"
                        className="flex-1"
                        onClick={() => {
                          switchDemoUser(acct.id);
                          toast.success(`Signed in as ${acct.name}`);
                          router.push(acct.dest);
                        }}
                      >
                        Enter Directly
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    </PublicLayout>
  );
}
