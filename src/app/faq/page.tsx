"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { PublicLayout } from "@/components/layout/public-layout";
import { Badge, Card } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

const FAQS = [
  {
    q: "How do I report a lost or found item?",
    a: "Click 'Report Item' in the navigation bar (or open your Workspace). Choose Lost or Found, pick a category and campus building, add identifying details and an optional photo, and publish. Retrieve immediately checks for potential matches.",
  },
  {
    q: "How does verified claiming work?",
    a: "Open any active listing and click 'Claim This Item'. You'll be prompted to describe unique details only the rightful owner would know (such as a serial number, lockscreen, stickers, or contents). The finder or Lost & Found Staff reviews your proof before approving handover.",
  },
  {
    q: "Is my personal email visible to everyone?",
    a: "No. Retrieve never displays raw personal emails on public listing pages. Communication happens through structured claims, inbox alerts, or verified Campus Lost & Found Desk pickup.",
  },
  {
    q: "What happens when I flag a suspicious listing?",
    a: "Flags go straight to the Staff & Admin Moderation Queue. Unlike legacy systems, your identity as the reporter is never disclosed to the listing's poster.",
  },
  {
    q: "How long are unclaimed items kept active?",
    a: "In a typical campus deployment, unclaimed found items remain active for 30–60 days before Staff archives them into long-term custody storage.",
  },
  {
    q: "Does this showcase require a database or real account?",
    a: "No! This is a self-contained portfolio showcase. All changes (new listings, claims, moderation actions, and role switches) persist cleanly in your browser's localStorage and can be reset anytime from the top Showcase bar.",
  },
];

export default function FaqPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <PublicLayout>
      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <Badge variant="active">Help Center</Badge>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Frequently Asked Questions
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Everything you need to know about reporting, claiming, moderation, and
          testing Retrieve.
        </p>

        <div className="mt-8 space-y-3">
          {FAQS.map((item, idx) => {
            const open = openIndex === idx;
            return (
              <Card key={item.q} className="overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenIndex(open ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-foreground hover:bg-surface-subtle/50 transition-colors cursor-pointer"
                >
                  <span className="text-sm sm:text-base">{item.q}</span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200",
                      open && "rotate-180 text-primary"
                    )}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-border px-5 py-4 text-sm leading-relaxed text-muted-foreground">
                        {item.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Card>
            );
          })}
        </div>
      </div>
    </PublicLayout>
  );
}
