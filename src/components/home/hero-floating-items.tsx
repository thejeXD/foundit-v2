"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/primitives";

const FLOATING_CARDS = [
  {
    id: "itm-101",
    refCode: "RTV-1048",
    title: "AirPods Pro Case",
    location: "Main Library",
    type: "found" as const,
    image: "/items/airpods.jpg",
    position: "left-4 2xl:left-6 top-14",
    initialRotate: -3,
    floatY: [0, -10, 0],
    duration: 5.2,
  },
  {
    id: "itm-102",
    refCode: "RTV-1047",
    title: "Navy Water Bottle",
    location: "Engineering Bldg",
    type: "lost" as const,
    image: "/items/bottle.jpg",
    position: "left-2 2xl:left-4 top-[260px]",
    initialRotate: 2.5,
    floatY: [0, 9, 0],
    duration: 6.0,
  },
  {
    id: "itm-104",
    refCode: "RTV-1045",
    title: "Caramel Cardholder",
    location: "Cafeteria",
    type: "found" as const,
    image: "/items/wallet.jpg",
    position: "right-4 2xl:right-6 top-14",
    initialRotate: 3,
    floatY: [0, -11, 0],
    duration: 5.6,
  },
  {
    id: "itm-105",
    refCode: "RTV-1044",
    title: "Tortoiseshell Glasses",
    location: "Science Hall",
    type: "found" as const,
    image: "/items/glasses.jpg",
    position: "right-2 2xl:right-4 top-[260px]",
    initialRotate: -2.5,
    floatY: [0, 10, 0],
    duration: 6.4,
  },
];

export function HeroFloatingItems() {
  return (
    <>
      {/* Desktop Interactive Floating Cards (xl+ so zero overlap on smaller screens) */}
      <div
        aria-label="Live floating lost and found highlights"
        className="pointer-events-none absolute inset-0 hidden xl:block overflow-hidden"
      >
        {FLOATING_CARDS.map((card, i) => (
          <motion.div
            key={card.id}
            initial={{ opacity: 0, scale: 0.9, rotate: card.initialRotate }}
            animate={{
              opacity: 1,
              scale: 1,
              y: card.floatY,
              rotate: card.initialRotate,
            }}
            transition={{
              opacity: { duration: 0.45, delay: 0.12 * i },
              scale: { duration: 0.45, delay: 0.12 * i },
              y: {
                duration: card.duration,
                repeat: Infinity,
                ease: "easeInOut",
              },
            }}
            whileHover={{
              scale: 1.07,
              rotate: 0,
              y: -4,
              transition: { type: "spring", stiffness: 360, damping: 22 },
            }}
            whileTap={{ scale: 0.98 }}
            className={`pointer-events-auto absolute z-10 w-52 xl:w-56 hover:z-30 ${card.position}`}
          >
            <Link
              href={`/items/${card.id}`}
              className="group flex items-center gap-3 rounded-2xl border border-border/90 bg-surface/95 p-2.5 shadow-lg shadow-slate-900/5 backdrop-blur-md transition-all hover:border-primary/60 hover:shadow-xl hover:shadow-blue-500/15 dark:shadow-black/40"
            >
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-surface-subtle">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={card.image}
                  alt={card.title}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1">
                  <Badge
                    variant={card.type}
                    className="px-1.5 py-0 text-[9px] uppercase font-bold"
                  >
                    {card.type}
                  </Badge>
                  <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
                </div>
                <p className="mt-1 truncate text-xs font-semibold text-foreground group-hover:text-primary transition-colors">
                  {card.title}
                </p>
                <p className="mt-0.5 flex items-center gap-1 truncate text-[10px] text-muted-foreground">
                  <MapPin className="h-2.5 w-2.5 shrink-0 text-primary" />
                  {card.location}
                </p>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Mobile / Tablet / Compact Desktop Interactive Pill Strip */}
      <div className="mb-8 flex items-center justify-start sm:justify-center gap-2.5 overflow-x-auto pb-2 xl:hidden no-scrollbar">
        {FLOATING_CARDS.map((card) => (
          <Link
            key={card.id}
            href={`/items/${card.id}`}
            className="flex shrink-0 items-center gap-2.5 rounded-xl border border-border bg-surface p-2 pr-3 shadow-xs active:scale-95 transition-transform"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={card.image}
              alt={card.title}
              className="h-10 w-10 rounded-lg object-cover"
            />
            <div className="text-left">
              <div className="flex items-center gap-1.5">
                <Badge
                  variant={card.type}
                  className="px-1.5 py-0 text-[9px] uppercase"
                >
                  {card.type}
                </Badge>
                <span className="font-mono text-[10px] text-muted-foreground">
                  {card.refCode}
                </span>
              </div>
              <p className="text-xs font-semibold text-foreground">
                {card.title}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
