import Link from "next/link";
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";

export function Wordmark({ className = "" }: { className?: string }) {
  return <span className={`inline-block text-[13px] font-semibold tracking-[0.32em] -mr-[0.32em] ${className}`}>VYRO</span>;
}

export function Splash() {
  return (
    <div className="grid min-h-dvh place-items-center">
      <Wordmark />
    </div>
  );
}

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" }) {
  const styles = {
    primary: "btn press",
    secondary: "btn btn-secondary press",
    ghost: "press inline-flex h-11 items-center justify-center px-2 text-sm",
  };
  return <button className={`${styles[variant]} ${className}`} {...props} />;
}

export function Field({
  label,
  error,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string }) {
  const id = props.id ?? props.name;
  return (
    <label className="block" htmlFor={id}>
      <span className="mb-2 block text-sm text-muted">{label}</span>
      <input
        id={id}
        className={`h-14 w-full rounded-2xl border bg-bg px-4 outline-none ${error ? "border-ink" : "border-line"}`}
        {...props}
      />
      {error ? <span className="mt-2 block text-sm font-medium">{error}</span> : null}
    </label>
  );
}

export function Choice({
  selected,
  title,
  hint,
  onClick,
}: {
  selected: boolean;
  title: string;
  hint?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`press w-full rounded-[20px] border px-5 py-4 text-left ${selected ? "is-selected" : "border-line bg-bg text-ink"}`}
    >
      <span className="block text-[17px] font-medium tracking-tight">{title}</span>
      {hint ? <span className="mt-1 block text-sm opacity-70">{hint}</span> : null}
    </button>
  );
}

export function Chip({
  selected,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { selected?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={`press h-12 rounded-full border px-3 text-sm ${selected ? "is-selected" : "border-line text-ink"}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Quiet({ children }: { children: ReactNode }) {
  return <p className="text-sm leading-relaxed text-muted">{children}</p>;
}

export function BackArrow({
  href,
  label = "Back",
  onClick,
}: {
  href?: string;
  label?: string;
  onClick?: () => void;
}) {
  const className = "press inline-flex h-11 w-11 items-center justify-center text-ink";
  const icon = (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <path d="M13.75 4.75 7.25 11l6.5 6.25" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
  if (href) {
    return (
      <Link href={href} aria-label={label} className={className}>
        {icon}
      </Link>
    );
  }
  return (
    <button type="button" aria-label={label} onClick={onClick} className={className}>
      {icon}
    </button>
  );
}

export function TopBar({ back }: { back: ReactNode }) {
  return (
    <div className="grid grid-cols-[2.75rem_1fr_2.75rem] items-center">
      {back}
      <div className="flex justify-center">
        <Wordmark />
      </div>
      <span />
    </div>
  );
}
