import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff, Info, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { profileService } from "@/services/profile.service";
import { extractApiError } from "@/lib/api-error";

const INPUT = "h-12 w-full calm-input px-4 pr-12 text-[15px]  ";
const MIN_LENGTH = 8;

function PasswordField({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const [shown, setShown] = useState(false);
  return (
    <div className="grid items-center gap-2 md:grid-cols-[220px_minmax(0,560px)]">
      <label htmlFor={id} className="text-lg">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={shown ? "text" : "password"}
          autoComplete={id === "current" ? "current-password" : "new-password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={INPUT}
        />
        <button
          type="button"
          onClick={() => setShown((s) => !s)}
          aria-label={shown ? "Hide password" : "Show password"}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground"
        >
          {shown ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
        </button>
      </div>
    </div>
  );
}

export function SecurityTab() {
  const navigate = useNavigate();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const clear = () => {
    setCurrent("");
    setNext("");
    setConfirm("");
    setError(null);
  };

  const submit = async () => {
    if (saving) return;
    if (!current) return setError("Enter your current password.");
    if (next.length < MIN_LENGTH)
      return setError(
        `New password must be at least ${MIN_LENGTH} characters.`,
      );
    if (next !== confirm) return setError("The new passwords do not match.");
    if (next === current)
      return setError("New password must be different from the current one.");
    setSaving(true);
    try {
      await profileService.updatePassword({
        current_password: current,
        password: next,
        password_confirmation: confirm,
      });
      toast.success("Password updated");
      clear();
    } catch (e) {
      setError(extractApiError(e, "Failed to update password"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="mt-5 calm-card p-6">
      <h2 className="text-2xl font-bold">Change password</h2>
      <div className="mt-5 space-y-4">
        <PasswordField
          id="current"
          label="Current password"
          value={current}
          onChange={(v) => {
            setError(null);
            setCurrent(v);
          }}
        />
        <PasswordField
          id="new"
          label="New password"
          value={next}
          onChange={(v) => {
            setError(null);
            setNext(v);
          }}
        />
        <PasswordField
          id="confirm"
          label="Confirm new password"
          value={confirm}
          onChange={(v) => {
            setError(null);
            setConfirm(v);
          }}
        />
      </div>
      {error && (
        <p role="alert" className="mt-3 text-sm font-medium text-destructive">
          {error}
        </p>
      )}
      <p className="mt-4 flex items-center gap-2 text-[15px]">
        <Info className="h-5 w-5 text-primary" /> Use a strong unique password.
      </p>
      <div className="mt-5 flex gap-3">
        <button
          onClick={submit}
          disabled={saving}
          className="inline-flex h-12 min-w-[180px] items-center justify-center rounded-lg bg-primary px-7 font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
        >
          {saving ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            "Update password"
          )}
        </button>
        <button
          onClick={() => {
            clear();
            void navigate({ to: "/administration", hash: "company" });
          }}
          className="h-12 calm-btn-outline px-7 font-semibold "
        >
          Cancel
        </button>
      </div>
    </section>
  );
}
