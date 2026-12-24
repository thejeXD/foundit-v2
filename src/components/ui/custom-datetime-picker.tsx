"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function toLocalInputValue(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

function parseLocalValue(val: string): Date {
  if (!val) return new Date();
  const parsed = new Date(val);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

function buildPresetDate(offsetHours: number): Date {
  return new Date(Date.now() - offsetHours * 3600000);
}

export function CustomDateTimePicker({
  value,
  onChange,
  placeholder = "Select date & time",
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedDate = useMemo(() => parseLocalValue(value), [value]);
  const [viewYear, setViewYear] = useState(selectedDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(selectedDate.getMonth());

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const calendarDays = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const prevMonthDays = new Date(viewYear, viewMonth, 0).getDate();

    const cells: { date: Date; inMonth: boolean }[] = [];
    for (let i = firstDay - 1; i >= 0; i--) {
      cells.push({
        date: new Date(viewYear, viewMonth - 1, prevMonthDays - i),
        inMonth: false,
      });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({
        date: new Date(viewYear, viewMonth, d),
        inMonth: true,
      });
    }
    const remaining = 42 - cells.length;
    for (let d = 1; d <= remaining; d++) {
      cells.push({
        date: new Date(viewYear, viewMonth + 1, d),
        inMonth: false,
      });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const hours24 = selectedDate.getHours();
  const isPM = hours24 >= 12;
  const hour12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  const minutes = selectedDate.getMinutes();

  const updateDate = (next: Date) => {
    onChange(toLocalInputValue(next));
  };

  const selectDay = (d: Date) => {
    const next = new Date(selectedDate);
    next.setFullYear(d.getFullYear(), d.getMonth(), d.getDate());
    updateDate(next);
  };

  const setHour12 = (h12: number) => {
    const next = new Date(selectedDate);
    const h24 = isPM ? (h12 === 12 ? 12 : h12 + 12) : h12 === 12 ? 0 : h12;
    next.setHours(h24);
    updateDate(next);
  };

  const setMinuteVal = (m: number) => {
    const next = new Date(selectedDate);
    next.setMinutes(m);
    updateDate(next);
  };

  const togglePeriod = (pm: boolean) => {
    if (pm === isPM) return;
    const next = new Date(selectedDate);
    next.setHours(pm ? hours24 + 12 : hours24 - 12);
    updateDate(next);
  };

  const applyPreset = (offsetHours: number) => {
    const d = buildPresetDate(offsetHours);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
    updateDate(d);
  };

  const formattedLabel = value
    ? selectedDate.toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      })
    : placeholder;

  const today = new Date();
  const isSameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  return (
    <div ref={containerRef} className={cn("relative w-full", className)}>
      <button
        type="button"
        onClick={() => {
          setViewYear(selectedDate.getFullYear());
          setViewMonth(selectedDate.getMonth());
          setOpen((o) => !o);
        }}
        className={cn(
          "flex h-10 w-full items-center justify-between gap-2 rounded-lg border bg-surface px-3 py-2 text-left text-sm transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          open
            ? "border-primary ring-2 ring-primary/20 shadow-xs"
            : "border-border hover:border-slate-400 dark:hover:border-slate-600"
        )}
      >
        <span className="inline-flex items-center gap-2 truncate font-medium text-foreground">
          <Calendar className="h-4 w-4 shrink-0 text-primary" />
          <span className="truncate">{formattedLabel}</span>
        </span>
        <Clock className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="absolute right-0 sm:left-0 z-50 mt-2 w-[320px] sm:w-[360px] max-w-[calc(100vw-2rem)] rounded-2xl border border-border bg-surface p-4 shadow-2xl shadow-slate-950/15 dark:shadow-black/50"
          >
            {/* Quick Presets */}
            <div className="mb-3 flex items-center gap-1.5">
              {[
                { label: "Just now", hours: 0 },
                { label: "1h ago", hours: 1 },
                { label: "Yesterday", hours: 24 },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => applyPreset(preset.hours)}
                  className="rounded-md border border-border bg-surface-subtle/70 px-2.5 py-1 text-[11px] font-medium text-foreground hover:border-primary/50 hover:text-primary transition-colors cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            {/* Month Header */}
            <div className="flex items-center justify-between mb-2">
              <button
                type="button"
                aria-label="Previous month"
                onClick={() => {
                  if (viewMonth === 0) {
                    setViewMonth(11);
                    setViewYear((y) => y - 1);
                  } else {
                    setViewMonth((m) => m - 1);
                  }
                }}
                className="rounded-lg p-1.5 text-muted-foreground hover:bg-surface-subtle hover:text-foreground transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <span className="text-sm font-semibold text-foreground">
                {MONTHS[viewMonth]} {viewYear}
              </span>

              <button
                type="button"
                aria-label="Next month"
                onClick={() => {
                  if (viewMonth === 11) {
                    setViewMonth(0);
                    setViewYear((y) => y + 1);
                  } else {
                    setViewMonth((m) => m + 1);
                  }
                }}
                className="rounded-lg p-1.5 text-muted-foreground hover:bg-surface-subtle hover:text-foreground transition-colors cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {/* Weekday Header */}
            <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-muted-foreground mb-1">
              {WEEKDAYS.map((w) => (
                <div key={w} className="py-1">
                  {w}
                </div>
              ))}
            </div>

            {/* Day Grid */}
            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map((cell, idx) => {
                const isSelected = isSameDay(cell.date, selectedDate);
                const isToday = isSameDay(cell.date, today);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      selectDay(cell.date);
                      setViewYear(cell.date.getFullYear());
                      setViewMonth(cell.date.getMonth());
                    }}
                    className={cn(
                      "flex h-8 w-full items-center justify-center rounded-lg text-xs font-medium transition-all duration-100 cursor-pointer active:scale-95",
                      isSelected
                        ? "bg-primary text-white shadow-xs font-semibold"
                        : cell.inMonth
                        ? "text-foreground hover:bg-surface-subtle"
                        : "text-muted-foreground/45 hover:bg-surface-subtle/50",
                      !isSelected && isToday && "ring-1 ring-primary text-primary font-semibold"
                    )}
                  >
                    {cell.date.getDate()}
                  </button>
                );
              })}
            </div>

            {/* Custom Time Picker (Zero native OS select!) */}
            <div className="mt-4 border-t border-border pt-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                  <Clock className="h-3.5 w-3.5 text-primary" />
                  Time
                </span>

                <div className="flex items-center gap-1.5">
                  {/* Hour Stepper */}
                  <div className="inline-flex items-center rounded-lg border border-border bg-surface-subtle p-0.5">
                    <button
                      type="button"
                      aria-label="Decrease hour"
                      onClick={() => setHour12(hour12 === 1 ? 12 : hour12 - 1)}
                      className="h-6 w-6 rounded-md text-xs font-bold text-muted-foreground hover:bg-surface hover:text-foreground transition-colors cursor-pointer"
                    >
                      −
                    </button>
                    <span className="w-7 text-center font-mono text-xs font-bold text-foreground">
                      {String(hour12).padStart(2, "0")}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase hour"
                      onClick={() => setHour12(hour12 === 12 ? 1 : hour12 + 1)}
                      className="h-6 w-6 rounded-md text-xs font-bold text-muted-foreground hover:bg-surface hover:text-foreground transition-colors cursor-pointer"
                    >
                      +
                    </button>
                  </div>

                  <span className="text-xs font-bold text-muted-foreground">:</span>

                  {/* Minute Stepper */}
                  <div className="inline-flex items-center rounded-lg border border-border bg-surface-subtle p-0.5">
                    <button
                      type="button"
                      aria-label="Decrease minute"
                      onClick={() => setMinuteVal((minutes + 55) % 60)}
                      className="h-6 w-6 rounded-md text-xs font-bold text-muted-foreground hover:bg-surface hover:text-foreground transition-colors cursor-pointer"
                    >
                      −
                    </button>
                    <span className="w-7 text-center font-mono text-xs font-bold text-foreground">
                      {String(minutes).padStart(2, "0")}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase minute"
                      onClick={() => setMinuteVal((minutes + 5) % 60)}
                      className="h-6 w-6 rounded-md text-xs font-bold text-muted-foreground hover:bg-surface hover:text-foreground transition-colors cursor-pointer"
                    >
                      +
                    </button>
                  </div>

                  {/* AM/PM Toggle */}
                  <div className="inline-flex rounded-lg border border-border bg-surface-subtle p-0.5">
                    {(["AM", "PM"] as const).map((period) => {
                      const active = (period === "PM") === isPM;
                      return (
                        <button
                          key={period}
                          type="button"
                          onClick={() => togglePeriod(period === "PM")}
                          className={cn(
                            "rounded-md px-2 py-1 text-[11px] font-semibold transition-colors cursor-pointer",
                            active
                              ? "bg-primary text-white shadow-2xs"
                              : "text-muted-foreground hover:text-foreground"
                          )}
                        >
                          {period}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  {[0, 15, 30, 45].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMinuteVal(m)}
                      className={cn(
                        "rounded-md px-2 py-0.5 font-mono text-[10px] font-medium transition-colors cursor-pointer",
                        minutes === m
                          ? "bg-primary/15 text-primary font-semibold"
                          : "bg-surface-subtle text-muted-foreground hover:text-foreground"
                      )}
                    >
                      :{String(m).padStart(2, "0")}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-lg bg-primary px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-primary-hover transition-colors cursor-pointer active:scale-95"
                >
                  Done
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
