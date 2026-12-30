import { FormEvent, useState } from "react";
import { Send } from "lucide-react";
import toast from "react-hot-toast";
import { useOnlineStatus } from "../hooks/useOnlineStatus";
import { RECIPIENT_KEY } from "../lib/workspace";

interface EmailSenderProps {
  html: string;
  subject: string;
  /** The output isn't the current version of the template. */
  blocked: boolean;
  hasError: boolean;
}

export function EmailSender({ html, subject, blocked, hasError }: EmailSenderProps) {
  const isOnline = useOnlineStatus();
  const [recipientEmail, setRecipientEmail] = useState(
    () => localStorage.getItem(RECIPIENT_KEY) ?? ""
  );
  const [isSending, setIsSending] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setIsSending(true);
    try {
      const baseUrl = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");
      const response = await fetch(`${baseUrl}/send-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ html, subject, recipientEmail }),
      });
      const result = await response.json().catch(() => null);
      if (response.ok) {
        toast.success(`Test email sent to ${recipientEmail}`);
      } else {
        toast.error(result?.error ?? "The email could not be sent");
      }
    } catch {
      toast.error("The email server can't be reached");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="shrink-0 border-t border-stage-line bg-stage px-4 py-3 text-stage-ink"
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <label htmlFor="recipient-email" className="w-full text-sm font-medium sm:w-auto">
          Send a test to
        </label>
        <input
          id="recipient-email"
          type="email"
          required
          autoComplete="email"
          value={recipientEmail}
          onChange={(event) => {
            setRecipientEmail(event.target.value);
            localStorage.setItem(RECIPIENT_KEY, event.target.value);
          }}
          className="min-w-0 flex-1 rounded-lg border border-stage-line bg-stage-raised px-3 py-2 text-sm text-stage-ink placeholder:text-stage-muted focus:border-marigold focus:outline-none focus:ring-1 focus:ring-marigold"
          placeholder="recipient@example.com"
        />
        <button
          type="submit"
          disabled={isSending || !isOnline || blocked || !html}
          className="flex items-center justify-center gap-2 rounded-lg bg-stage-ink px-4 py-2 text-sm font-semibold text-stage transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-marigold disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
          {isSending ? "Sending…" : isOnline ? "Send" : "Offline"}
        </button>
      </div>
      {hasError && (
        <p className="mt-2 text-sm text-stage-muted">
          Fix the template error to send.
        </p>
      )}
    </form>
  );
}
