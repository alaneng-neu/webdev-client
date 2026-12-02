"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { IoEllipsisVertical } from "react-icons/io5";

export type MenuItem = {
  label: string;
  className: string;
  icon?: ReactNode;
  onSelect: () => void;
};

export default function ContextMenu({
  label,
  className = "",
  items,
}: {
  label: string;
  className?: string;
  items: MenuItem[];
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={`rounded border border-neutral-300 bg-white px-1.5 py-1.5 text-lg ${className}`}
      >
        <IoEllipsisVertical />
      </button>
      {open && (
        <ul
          role="menu"
          className="absolute right-0 z-20 mt-1 min-w-48 list-none rounded border border-neutral-300 bg-white p-0 py-1 shadow-lg"
        >
          {items.map((item) => (
            <li key={item.className}>
              <button
                type="button"
                role="menuitem"
                className={`flex w-full items-center gap-2 border-0 bg-transparent px-3 py-1.5 text-left text-sm hover:bg-neutral-100 ${item.className}`}
                onClick={() => {
                  setOpen(false);
                  item.onSelect();
                }}
              >
                {item.icon}
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
