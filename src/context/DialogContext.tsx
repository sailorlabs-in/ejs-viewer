import {
  createContext,
  FormEvent,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

interface DialogOptions {
  title: string;
  message?: string;
  confirmLabel: string;
  danger?: boolean;
  /** Turns the dialog into a prompt for one line of text. */
  input?: {
    label: string;
    value: string;
    validate?: (value: string) => string | null;
  };
}

/** Resolves to the entered text ("" without an input), or null if cancelled. */
type OpenDialog = (options: DialogOptions) => Promise<string | null>;

const DialogContext = createContext<OpenDialog | undefined>(undefined);

export function DialogProvider({ children }: { children: ReactNode }) {
  const [options, setOptions] = useState<DialogOptions | null>(null);
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const element = useRef<HTMLDialogElement>(null);
  const resolver = useRef<(value: string | null) => void>();

  const open = useCallback<OpenDialog>((next) => {
    resolver.current?.(null);
    setOptions(next);
    setValue(next.input?.value ?? "");
    setError(null);
    return new Promise((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  const close = (result: string | null) => {
    resolver.current?.(result);
    resolver.current = undefined;
    setOptions(null);
  };

  useEffect(() => {
    if (!options) return;
    const dialog = element.current;
    dialog?.showModal();
    dialog?.querySelector("input")?.select();
  }, [options]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!options) return;
    const result = value.trim();
    if (options.input) {
      const problem = !result
        ? "Enter a name"
        : options.input.validate?.(result) ?? null;
      if (problem) {
        setError(problem);
        return;
      }
    }
    close(options.input ? result : "");
  };

  return (
    <DialogContext.Provider value={open}>
      {children}
      {options && (
        <dialog
          ref={element}
          aria-labelledby="dialog-title"
          onCancel={(event) => {
            event.preventDefault();
            close(null);
          }}
          className="w-full max-w-md rounded-2xl border border-line bg-surface p-6 text-ink shadow-2xl backdrop:bg-black/50"
        >
          <form onSubmit={submit} noValidate>
            <h2 id="dialog-title" className="text-xl font-bold tracking-tight">
              {options.title}
            </h2>
            {options.message && (
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {options.message}
              </p>
            )}
            {options.input && (
              <label className="mt-4 block text-sm font-medium">
                {options.input.label}
                <input
                  autoFocus
                  value={value}
                  maxLength={80}
                  onChange={(event) => {
                    setValue(event.target.value);
                    setError(null);
                  }}
                  aria-invalid={!!error}
                  aria-describedby={error ? "dialog-error" : undefined}
                  className="mt-1.5 w-full rounded-lg border border-line bg-raised px-3 py-2 text-base font-normal focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
                />
              </label>
            )}
            {error && (
              <p
                id="dialog-error"
                role="alert"
                className="mt-1 text-sm text-danger"
              >
                {error}
              </p>
            )}
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                autoFocus={options.danger}
                onClick={() => close(null)}
                className="rounded-lg px-4 py-2 text-sm font-semibold text-muted hover:bg-line/50 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                Cancel
              </button>
              <button
                type="submit"
                className={`rounded-lg px-4 py-2 text-sm font-semibold transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-surface ${
                  options.danger
                    ? "bg-danger text-danger-ink"
                    : "bg-brand text-brand-ink"
                }`}
              >
                {options.confirmLabel}
              </button>
            </div>
          </form>
        </dialog>
      )}
    </DialogContext.Provider>
  );
}

export function useDialog() {
  const open = useContext(DialogContext);
  if (!open) throw new Error("useDialog must be used within a DialogProvider");
  return open;
}
