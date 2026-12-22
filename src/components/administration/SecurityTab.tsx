import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff, Info, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { profileService } from "@/services/profile.service";
import { FieldError, invalidClass } from "@/components/wsa/FieldError";
import { extractApiError, extractFieldErrors } from "@/lib/api-error";

type PasswordKey = "current" | "new" | "confirm";

/** الباك بيرجّع أخطاء الباسورد كنص من غير اسم الحقل، فبنحدد الحقل من الرسالة */
function fieldForMessage(message: string): PasswordKey | null {
  if (/current/i.test(message)) return "current";
  if (/confirm/i.test(message)) return "confirm";
  if (/password/i.test(message)) return "new";
  return null;
}

const API_FIELD: Record<string, PasswordKey> = {
  current_password: "current",
  password: "new",
  password_confirmation: "confirm",
};

const INPUT = "h-12 w-full calm-input px-4 pr-12 text-[15px]  ";
const MIN_LENGTH = 8;

function PasswordField({
  id,
  label,
  value,
  onChange,
  error,
}: {
  id: PasswordKey;
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string | undefined;
}) {
  const [shown, setShown] = useState(false);
  return (
    <div className="grid items-start gap-2 md:grid-cols-[220px_minmax(0,560px)]">
      <label htmlFor={id} className="pt-3 text-lg">
        {label}
      </label>
      <div>
        <div className="relative">
          <input
            id={id}
            name={id}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-error` : undefined}
            type={shown ? "text" : "password"}
            autoComplete={id === "current" ? "current-password" : "new-password"}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={INPUT + invalidClass(error)}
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
        <FieldError id={`${id}-error`} message={error} />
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
  // الخطأ تحت الحقل نفسه
  const [fieldError, setFieldError] = useState<{ key: PasswordKey; message: string } | null>(null);
  const failOn = (key: PasswordKey, message: string) => {
    setError(null);
    setFieldError({ key, message });
    document.getElementById(key)?.focus();
  };
  const [saving, setSaving] = useState(false);

  const clear = () => {
    setCurrent("");
    setNext("");
    setConfirm("");
    setError(null);
    setFieldError(null);
  };

  const submit = async () => {
    if (saving) return;
    setFieldError(null);
    if (!current) return failOn("current", "Enter your current password.");
    if (next.length < MIN_LENGTH)
      return failOn("new", `New password must be at least ${MIN_LENGTH} characters.`);
    if (next !== confirm) return failOn("confirm", "The new passwords do not match.");
    if (next === current)
      return failOn("new", "New password must be different from the current one.");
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
      const fields = extractFieldErrors(e);
      const [apiKey, apiMessage] = Object.entries(fields)[0] ?? [];
      const message = apiMessage ?? extractApiError(e, "Failed to update password");
      const key = (apiKey && API_FIELD[apiKey]) || fieldForMessage(message);
      if (key) failOn(key, message);
      else setError(message);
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
          error={fieldError?.key === "current" ? fieldError.message : undefined}
          onChange={(v) => {
            setError(null);
            setFieldError(null);
            setCurrent(v);
          }}
        />
        <PasswordField
          id="new"
          label="New password"
          value={next}
          error={fieldError?.key === "new" ? fieldError.message : undefined}
          onChange={(v) => {
            setError(null);
            setFieldError(null);
            setNext(v);
          }}
        />
        <PasswordField
          id="confirm"
          label="Confirm new password"
          value={confirm}
          error={fieldError?.key === "confirm" ? fieldError.message : undefined}
          onChange={(v) => {
            setError(null);
            setFieldError(null);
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
          {saving ? <Loader2 className="h-5 w-5 animate-spin" /> : "Update password"}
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
