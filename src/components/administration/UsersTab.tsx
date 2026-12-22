import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Info, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { inviteService } from "@/services/invite.service";
import { FieldError, invalidClass } from "@/components/wsa/FieldError";
import { extractApiError, extractFieldErrors, focusFirstField } from "@/lib/api-error";

const FIELD = "h-12 w-full calm-input px-4 text-[15px]  ";
/** القيمة اللي بتتبعت في permission ← النص اللي بيظهر */
const PERMISSIONS = [
  { value: "account_administrator", label: "Account administrator" },
  { value: "payment_user", label: "Payment user" },
  { value: "view_only", label: "View only" },
] as const;
const MAX_PHONE = 20; // phone: max:20 في الباك
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** دعوة مستخدم مفوّض — POST /api/invite-form */
export function UsersTab() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    mobile: "",
    permission: "",
  });
  const [step, setStep] = useState<"form" | "review">("form");
  const [error, setError] = useState<string | null>(null);
  // أخطاء السيرفر لكل حقل — مفاتيح الـ API: name, email, phone, permission
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const API_KEY: Record<keyof typeof form, string> = {
    name: "name",
    email: "email",
    mobile: "phone",
    permission: "permission",
  };
  const [sending, setSending] = useState(false);

  const set = (k: keyof typeof form, v: string) => {
    setError(null);
    setFieldErrors((prev) => {
      const key = API_KEY[k];
      if (!(key in prev)) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setForm((f) => ({ ...f, [k]: v }));
  };

  const back = () => navigate({ to: "/administration", hash: "company" });

  const review = () => {
    if (!form.name.trim()) return setError("Enter the user's full name.");
    if (!EMAIL_RE.test(form.email.trim())) return setError("Enter a valid business email.");
    if (form.mobile.trim().length > MAX_PHONE)
      return setError(`Mobile number must be at most ${MAX_PHONE} characters.`);
    if (!form.permission) return setError("Select a permission level.");
    setStep("review");
  };

  const send = async () => {
    if (sending) return;
    setSending(true);
    try {
      await inviteService.inviteUser({
        name: form.name,
        email: form.email,
        phone: form.mobile,
        permission: form.permission,
      });
      toast.success(`Invitation sent to ${form.email.trim()}`);
      back();
    } catch (e) {
      const fields = extractFieldErrors(e);
      const message = extractApiError(e, "Could not send the invitation");
      toast.error(message);
      if (Object.keys(fields).length) {
        // نرجع للفورم ونعلّم الحقول اللي فيها مشكلة
        setFieldErrors(fields);
        setError("Please fix the highlighted fields.");
        setStep("form");
        setTimeout(() => focusFirstField(Object.keys(fields)));
      } else {
        setError(message);
      }
    } finally {
      setSending(false);
    }
  };

  const row = (label: string, node: React.ReactNode, optional = false, apiKey?: string) => (
    <div className="grid items-start gap-2 md:grid-cols-[200px_1fr]">
      <label className="pt-2.5 text-lg font-semibold">
        {label}{" "}
        {optional && <span className="text-sm font-normal text-muted-foreground">(optional)</span>}
      </label>
      <div>
        {node}
        {apiKey && <FieldError message={fieldErrors[apiKey]} />}
      </div>
    </div>
  );

  return (
    <section className="mt-5 calm-card p-6">
      <h2 className="text-2xl font-bold">
        {step === "form" ? "Invite an authorised user" : "Review invitation"}
      </h2>

      {step === "form" ? (
        <div className="mt-5 space-y-4">
          {row(
            "Full name",
            <input
              name="name"
              className={FIELD + invalidClass(fieldErrors["name"])}
              aria-invalid={Boolean(fieldErrors["name"])}
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              placeholder="Enter full name"
            />,
            false,
            "name",
          )}
          {row(
            "Business email",
            <input
              type="email"
              name="email"
              className={FIELD + invalidClass(fieldErrors["email"])}
              aria-invalid={Boolean(fieldErrors["email"])}
              value={form.email}
              onChange={(e) => set("email", e.target.value)}
              placeholder="Enter business email"
            />,
            false,
            "email",
          )}
          {row(
            "Mobile",
            <input
              name="phone"
              className={FIELD + invalidClass(fieldErrors["phone"])}
              aria-invalid={Boolean(fieldErrors["phone"])}
              value={form.mobile}
              onChange={(e) => set("mobile", e.target.value)}
              placeholder="Enter mobile number"
            />,
            true,
            "phone",
          )}
          {row(
            "Permission level",
            <select
              name="permission"
              className={FIELD + invalidClass(fieldErrors["permission"])}
              aria-invalid={Boolean(fieldErrors["permission"])}
              value={form.permission}
              onChange={(e) => set("permission", e.target.value)}
            >
              <option value="">Select permissions</option>
              {PERMISSIONS.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>,
            false,
            "permission",
          )}
        </div>
      ) : (
        <dl className="mt-5 grid gap-3 text-[15px] sm:grid-cols-[200px_1fr]">
          <dt className="font-semibold text-foreground/70">Full name</dt>
          <dd>{form.name}</dd>
          <dt className="font-semibold text-foreground/70">Business email</dt>
          <dd>{form.email}</dd>
          <dt className="font-semibold text-foreground/70">Mobile</dt>
          <dd>{form.mobile || "—"}</dd>
          <dt className="font-semibold text-foreground/70">Permission level</dt>
          <dd>{PERMISSIONS.find((p) => p.value === form.permission)?.label}</dd>
        </dl>
      )}

      {error && (
        <p role="alert" className="mt-3 text-sm font-medium text-destructive">
          {error}
        </p>
      )}

      <div className="mt-5 flex items-center gap-3 rounded-lg bg-primary/5 px-5 py-3 text-sm">
        <Info className="h-5 w-5 shrink-0 text-primary" />
        Only grant the access this person needs. Balance crediting and account activation are
        managed by LNF.
      </div>

      <div className="mt-5 flex gap-3">
        {step === "form" ? (
          <button
            onClick={review}
            className="h-12 rounded-lg bg-primary px-7 font-semibold text-primary-foreground hover:bg-primary/90"
          >
            Review invitation
          </button>
        ) : (
          <button
            onClick={send}
            disabled={sending}
            className="inline-flex h-12 min-w-[170px] items-center justify-center rounded-lg bg-primary px-7 font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
          >
            {sending ? <Loader2 className="h-5 w-5 animate-spin" /> : "Send invitation"}
          </button>
        )}
        <button
          onClick={step === "form" ? back : () => setStep("form")}
          className="h-12 calm-btn-outline px-7 font-semibold "
        >
          {step === "form" ? "Cancel" : "Back"}
        </button>
      </div>
    </section>
  );
}
