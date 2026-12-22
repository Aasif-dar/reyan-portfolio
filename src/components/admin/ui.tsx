"use client";

import { startTransition, useActionState, useEffect, useRef, type FormEvent, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import type { ActionState } from "@/app/admin/actions";
import { cn } from "@/lib/utils";

export type Action = (state: ActionState, form: FormData) => Promise<ActionState>;

/**
 * Runs a server action from a form without React's automatic form reset, so
 * what was typed survives an error. The form is reset only after a success.
 */
export function useAdminForm(action: Action, { confirm, reset = true }: { confirm?: string; reset?: boolean } = {}) {
  const [state, dispatch, pending] = useActionState(action, { ok: true });
  const ref = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (reset && state.ok && state.message) ref.current?.reset();
  }, [state, reset]);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (confirm && !window.confirm(confirm)) return;
    const data = new FormData(event.currentTarget);
    startTransition(() => dispatch(data));
  };
  return { state, pending, formProps: { ref, onSubmit } };
}

export const inputClass =
  "h-11 w-full rounded-lg border border-white/15 bg-black/40 px-3 text-base text-white placeholder:text-white/30 outline-none transition-colors focus-visible:border-mint focus-visible:ring-2 focus-visible:ring-mint/30";

export const fileClass =
  "block w-full cursor-pointer rounded-lg border border-dashed border-white/20 bg-black/30 p-1.5 text-sm text-white/60 file:mr-3 file:h-10 file:cursor-pointer file:rounded-md file:border-0 file:bg-white/10 file:px-4 file:font-medium file:text-white hover:file:bg-white/15 focus-visible:outline-2 focus-visible:outline-mint";

export const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint";

export function Field({ label, hint, children, className }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <label className={cn("grid content-start gap-1.5 text-sm", className)}>
      <span className="font-medium text-white/80">{label}</span>
      {children}
      {hint && <span className="text-xs text-white/45">{hint}</span>}
    </label>
  );
}

export function Checkbox({ name, label, defaultChecked }: { name: string; label: string; defaultChecked?: boolean }) {
  return (
    <label className="inline-flex min-h-11 cursor-pointer items-center gap-3 text-sm text-white/80">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="size-5 accent-mint" />
      {label}
    </label>
  );
}

/** Always rendered, so screen readers announce each new message. */
export function Status({ state }: { state: ActionState }) {
  return (
    <p role="status" className={cn("min-h-5 text-sm", state.ok ? "text-mint" : "text-red-400")}>
      {state.message}
    </p>
  );
}

export function SubmitButton({ pending, children }: { pending: boolean; children: ReactNode }) {
  return (
    <button
      type="submit"
      disabled={pending}
      className={cn(
        "inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-mint px-5 font-medium text-black transition hover:brightness-110 disabled:opacity-60",
        focusRing,
      )}
    >
      {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

/** A one-button form (move, feature, delete) with its own pending and error state. */
export function IconAction({
  action,
  fields,
  label,
  confirm,
  disabled,
  pressed,
  danger,
  children,
}: {
  action: Action;
  fields: Record<string, string>;
  label: string;
  confirm?: string;
  disabled?: boolean;
  pressed?: boolean;
  danger?: boolean;
  children: ReactNode;
}) {
  const { state, pending, formProps } = useAdminForm(action, { confirm, reset: false });
  return (
    <form {...formProps} className="relative">
      {Object.entries(fields).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <button
        type="submit"
        aria-label={label}
        title={label}
        aria-pressed={pressed}
        disabled={disabled || pending}
        className={cn(
          "grid size-11 place-items-center rounded-lg text-white/60 transition-colors hover:bg-white/10 hover:text-white disabled:pointer-events-none disabled:opacity-25",
          danger && "hover:bg-red-500/15 hover:text-red-300",
          focusRing,
        )}
      >
        {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : children}
      </button>
      {!state.ok && (
        <span role="alert" className="absolute top-full right-0 z-10 mt-1 w-52 rounded-md bg-red-950 px-2.5 py-1.5 text-xs text-red-200 shadow-lg">
          {state.message}
        </span>
      )}
    </form>
  );
}
