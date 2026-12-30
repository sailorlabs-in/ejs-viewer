import {
  ButtonHTMLAttributes,
  forwardRef,
  ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand";

/** Button on the dark stage around the email. */
export function StageButton({
  active,
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean }) {
  return (
    <button
      type="button"
      className={`inline-flex h-8 items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-2.5 text-sm font-medium transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-marigold ${
        active
          ? "bg-stage-ink text-stage"
          : "text-stage-muted hover:bg-stage-raised hover:text-stage-ink"
      } ${className}`}
      {...props}
    />
  );
}

/** Switches between the files of a template. */
export function FileTab({
  active,
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={`inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 px-3 text-sm font-semibold transition-colors ${focusRing} ${
        active
          ? "border-brand text-ink"
          : "border-transparent text-muted hover:text-ink"
      } ${className}`}
      {...props}
    />
  );
}

/** Small button for light toolbars. */
export function ToolButton({
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={`inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded-md px-2 text-xs font-medium text-muted transition-colors hover:bg-line/60 hover:text-ink disabled:pointer-events-none disabled:opacity-40 ${focusRing} ${className}`}
      {...props}
    />
  );
}

export const HeaderButton = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement>
>(function HeaderButton({ className = "", ...props }, ref) {
  return (
    <button
      ref={ref}
      type="button"
      className={`inline-flex h-9 items-center gap-2 rounded-lg border border-line bg-surface px-3 text-sm font-medium text-ink transition-colors hover:bg-raised ${focusRing} ${className}`}
      {...props}
    />
  );
});

/** A button that opens a panel. It closes on Escape, an outside click or `close`. */
export function Popover({
  label,
  buttonClassName,
  buttonContent,
  align = "left",
  children,
}: {
  label: string;
  buttonClassName?: string;
  buttonContent: ReactNode;
  align?: "left" | "right";
  children: (close: () => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="relative min-w-0" ref={root}>
      <HeaderButton
        ref={button}
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label={label}
        title={label}
        className={buttonClassName}
      >
        {buttonContent}
      </HeaderButton>
      {open && (
        <div
          className={`absolute z-50 mt-2 max-h-[75vh] w-72 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-xl border border-line bg-surface p-2 shadow-xl shadow-stage/20 ${
            align === "right" ? "right-0" : "left-0"
          }`}
        >
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  );
}

export function MenuHeading({ children }: { children: ReactNode }) {
  return (
    <h3 className="mb-1 px-2 text-xs font-medium text-muted">
      {children}
    </h3>
  );
}

export function MenuItem({
  danger,
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { danger?: boolean }) {
  return (
    <button
      type="button"
      className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm font-medium transition-colors disabled:opacity-40 ${focusRing} ${
        danger
          ? "text-danger hover:bg-danger/10"
          : "text-ink hover:bg-line/50"
      } ${className}`}
      {...props}
    />
  );
}
