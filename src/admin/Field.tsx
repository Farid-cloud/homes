import type { ReactNode } from "react";

interface Props { id: string; label: string; hint?: ReactNode; error?: string; wide?: boolean; children: ReactNode }

export function Field({ id, label, hint, error, wide, children }: Props) {
  return (
    <div className={`a-field${wide ? " a-wide" : ""}${error ? " has-error" : ""}`}>
      <label htmlFor={id}>{label}</label>
      {children}
      {error ? <p className="a-error" id={`${id}-error`}>{error}</p> : hint && <p className="a-hint">{hint}</p>}
    </div>
  );
}
