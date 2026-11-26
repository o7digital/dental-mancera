"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import type { Agenda, Appointment } from "@/lib/dental";
export function Tooth({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M23.5 11.8c-3.8-1-6.9-5.1-12.4-3.7C3.3 10 4.4 17.9 7.1 24.1c1.9 4.6 2.1 14.9 6 15.6 5.6 1 5.3-14.1 10.9-14.1 5.4 0 5 15.2 10.3 14.1 3.7-.7 4.1-10.7 6.3-16.1 2.4-6.2 3.1-12-2.3-15.1-4.6-2.7-8.1.5-12.2 2.1"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M18 11.7c1.8 3 5.7 5 9.5 4.2"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
export function Brand() {
  return (
    <a href="/" className="brand" aria-label="Dental Mancera, inicio">
      <span className="brand-icon">
        <Tooth />
      </span>
      <span>
        Dental <b>Mancera</b>
      </span>
    </a>
  );
}
export function Modal({
  title,
  close,
  children,
  wide = false,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current;
    const origin = document.activeElement as HTMLElement | null;
    el?.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      el?.close();
      document.body.style.overflow = overflow;
      origin?.focus();
    };
  }, []);
  return (
    <dialog
      className={"modal" + (wide ? " wide" : "")}
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          const r = e.currentTarget.getBoundingClientRect();
          if (
            e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom
          )
            close();
        }
      }}
    >
      <div className="modal-header">
        <h2>{title}</h2>
        <button
          type="button"
          className="icon-btn"
          aria-label="Cerrar"
          onClick={close}
        >
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
type Receipt = { appointment: Appointment };
export function agenda(): Promise<{ slots: string[] }>;
export function agenda(action: undefined, staff: true): Promise<Agenda>;
export function agenda(action: {
  action: "book" | "lookup" | "cancel";
  [key: string]: unknown;
}): Promise<Receipt>;
export function agenda(
  action: Record<string, unknown>,
): Promise<{ ok: boolean }>;
export async function agenda(
  action?: Record<string, unknown>,
  staff = false,
): Promise<unknown> {
  const result = await fetch(
    "/api/agenda" + (staff ? "?staff=1" : ""),
    action
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(action),
          cache: "no-store",
        }
      : { cache: "no-store" },
  );
  const body = await result.json().catch(() => ({}));
  if (!result.ok)
    throw new Error(
      (body as { error?: string })?.error ||
        "La agenda no está disponible. Intenta de nuevo.",
    );
  return body;
}
export const message = (e: unknown) =>
  e instanceof Error ? e.message : "No se pudo completar la acción.";
