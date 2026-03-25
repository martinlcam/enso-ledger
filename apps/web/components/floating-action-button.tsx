"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { Plus, Users, Receipt } from "lucide-react";
import { Button } from "@enso-ledger/ui";
import { cn } from "@enso-ledger/ui";

export function FloatingActionButton() {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, [open]);

  return (
    <div className="fixed bottom-24 right-4 z-40 flex flex-col items-end gap-2" ref={menuRef}>
      {open && (
        <div className="flex flex-col gap-2 rounded-lg border border-gray-200 bg-white py-2 shadow-lg dark:border-gray-700 dark:bg-gray-800">
          <Link href="/groups/new" onClick={() => setOpen(false)}>
            <button
              type="button"
              className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm font-medium hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <Users className="h-4 w-4" />
              Create group
            </button>
          </Link>
          <Link href="/expenses/new" onClick={() => setOpen(false)}>
            <button
              type="button"
              className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm font-medium hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <Receipt className="h-4 w-4" />
              Add expense
            </button>
          </Link>
        </div>
      )}
      <Button
        size="icon"
        className={cn("h-14 w-14 rounded-full shadow-lg transition-transform", open && "rotate-45")}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((o) => !o);
        }}
      >
        <Plus className="h-6 w-6" />
      </Button>
    </div>
  );
}
