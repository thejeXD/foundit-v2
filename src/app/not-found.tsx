import React from "react";
import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { PublicLayout } from "@/components/layout/public-layout";
import { Button } from "@/components/ui/primitives";

export default function NotFound() {
  return (
    <PublicLayout>
      <div className="mx-auto flex max-w-lg flex-col items-center justify-center px-4 py-24 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-subtle text-primary">
          <Compass className="h-7 w-7" />
        </div>
        <p className="mt-5 font-mono text-xs font-semibold uppercase tracking-widest text-primary">
          404 · Page Not Found
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
          This route seems to be missing
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          The listing or page you requested doesn&apos;t exist. Try searching the
          active catalog or returning to the home page.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/">
            <Button variant="primary">
              <ArrowLeft className="h-4 w-4" />
              Back Home
            </Button>
          </Link>
          <Link href="/items">
            <Button variant="outline">Browse Catalog</Button>
          </Link>
        </div>
      </div>
    </PublicLayout>
  );
}
