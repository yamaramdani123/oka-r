import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { AlertTriangle, Inbox } from "lucide-react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "outline";
type ButtonSize = "sm" | "md" | "lg" | "icon";

const buttonVariants: Record<ButtonVariant, string> = {
  primary:
    "bg-[#6D3BCE] text-white hover:bg-[#7E4BE0] shadow-[0_10px_30px_-12px_rgba(109,59,206,0.8)] disabled:hover:bg-[#6D3BCE]",
  secondary:
    "bg-[var(--bg-alt)] text-ink border border-token hover:border-[#9B5CFF]/50",
  outline:
    "border border-token text-ink hover:border-[#9B5CFF]/60 hover:bg-[#9B5CFF]/5",
  ghost: "text-subtle hover:text-ink hover:bg-[var(--bg-alt)]",
  danger:
    "bg-rose-600 text-white hover:bg-rose-500 shadow-[0_10px_30px_-12px_rgba(225,29,72,0.7)]",
};

const buttonSizes: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-xs",
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-6 text-sm",
  icon: "h-9 w-9",
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
}) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9B5CFF]/60 disabled:cursor-not-allowed disabled:opacity-50",
        buttonVariants[variant],
        buttonSizes[size],
        className,
      )}
      {...props}
    />
  );
}

const inputBase =
  "w-full rounded-lg border border-token bg-[var(--bg-alt)] px-3.5 py-2.5 text-sm text-ink placeholder:text-subtle/60 outline-none transition focus:border-[#9B5CFF] focus:ring-2 focus:ring-[#9B5CFF]/15 disabled:opacity-60";

export function Input({
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(inputBase, className)} {...props} />;
}

export function Textarea({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(inputBase, "min-h-28 resize-y", className)} {...props} />;
}

export function Select({
  className,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={cn(inputBase, "cursor-pointer", className)} {...props}>
      {children}
    </select>
  );
}

export function Field({
  label,
  hint,
  error,
  required,
  children,
  className,
}: {
  label: string;
  hint?: string;
  error?: string | { message?: string } | null;
  required?: boolean;
  children: ReactNode;
  className?: string;
}) {
  const message = typeof error === "string" ? error : error?.message;
  return (
    <label className={cn("block space-y-1.5", className)}>
      <span className="flex items-center gap-1 text-xs font-medium text-ink">
        {label}
        {required && <span className="text-[#9B5CFF]">*</span>}
      </span>
      {children}
      {hint && !message && <span className="block text-[11px] text-subtle">{hint}</span>}
      {message && <span className="block text-[11px] text-rose-400">{message}</span>}
    </label>
  );
}

const badgeVariants = {
  default: "bg-[var(--bg-alt)] text-subtle border-token",
  violet: "bg-[#6D3BCE]/15 text-[#9B5CFF] border-[#9B5CFF]/30",
  success: "bg-emerald-500/12 text-emerald-500 border-emerald-500/30",
  warning: "bg-amber-500/12 text-amber-500 border-amber-500/30",
  danger: "bg-rose-500/12 text-rose-500 border-rose-500/30",
  cyan: "bg-cyan-500/12 text-cyan-500 border-cyan-500/30",
};

export function Badge({
  variant = "default",
  className,
  children,
}: {
  variant?: keyof typeof badgeVariants;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
        badgeVariants[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Switch({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked?: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
}) {
  const isOn = Boolean(checked);
  return (
    <button
      type="button"
      role="switch"
      aria-checked={isOn}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!isOn)}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9B5CFF]/50 disabled:opacity-50",
        isOn
          ? "border-[#9B5CFF]/50 bg-[#6D3BCE]"
          : "border-token bg-[var(--bg-alt)]",
      )}
    >
      <span
        className={cn(
          "inline-block h-4 w-4 rounded-full bg-white shadow transition-transform",
          isOn ? "translate-x-6" : "translate-x-1",
        )}
      />
    </button>
  );
}

export function Card({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-token bg-surface-solid p-5 shadow-sm",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton rounded-lg", className)} />;
}

export function EmptyState({
  title,
  description,
  icon,
  action,
  className,
}: {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-dashed border-token bg-surface/60 px-6 py-14 text-center",
        className,
      )}
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[#9B5CFF]/25 bg-[#6D3BCE]/10 text-[#9B5CFF]">
        {icon ?? <Inbox className="h-5 w-5" />}
      </div>
      <h3 className="font-display text-lg font-semibold text-ink">{title}</h3>
      {description && (
        <p className="mt-2 max-w-md text-sm leading-relaxed text-subtle">
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title = "Something went wrong",
  description,
  action,
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-500/25 bg-rose-500/5 px-6 py-12 text-center">
      <AlertTriangle className="mb-3 h-7 w-7 text-rose-400" />
      <h3 className="font-display text-lg font-semibold text-ink">{title}</h3>
      {description && <p className="mt-2 text-sm text-subtle">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
