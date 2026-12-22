import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { NetworkFilter } from "@/components/partners/NetworkFilter";
import { NetworkTag } from "@/components/partners/NetworkLogo";
import { useApp } from "@/contexts/AppContext";
import { useNetworks } from "@/hooks/useNetworks";
import { extractApiError } from "@/lib/api-error";
import { profileService } from "@/services/profile.service";

/** شبكة العضو — بيغيّرها بنفسه عن طريق POST /api/profile/update */
export function NetworkSection() {
  const { user, refreshUser } = useApp();
  const networks = useNetworks();
  const current = user?.network ?? null;
  const [editing, setEditing] = useState(false);
  const [choice, setChoice] = useState<number | null>(current?.id ?? null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const start = () => {
    setChoice(current?.id ?? null);
    setError(null);
    setEditing(true);
  };

  const save = async () => {
    if (!choice || saving) return;
    setSaving(true);
    setError(null);
    try {
      await profileService.updateProfile({ network_id: choice });
      await refreshUser();
      toast.success("Network updated");
      setEditing(false);
    } catch (e) {
      setError(extractApiError(e, "Could not update your network"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="calm-card p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold">Network</h2>
        {!editing && (
          <button
            type="button"
            onClick={start}
            className="h-11 calm-btn-outline px-5 font-semibold"
          >
            {current ? "Change network" : "Choose network"}
          </button>
        )}
      </div>

      {!editing ? (
        <div className="mt-4 text-[15px]">
          {current ? (
            <NetworkTag network={current} />
          ) : (
            <span className="text-muted-foreground">You have not chosen a network yet.</span>
          )}
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          {networks.isError ? (
            <p className="text-sm text-destructive">
              Networks could not be loaded. Please refresh the page.
            </p>
          ) : (
            <div className="max-w-md">
              <NetworkFilter
                networks={networks.data ?? []}
                selectedId={choice}
                onSelect={setChoice}
                placeholder={networks.isLoading ? "Loading networks…" : "Select your network"}
                allowAll={false}
                align="left"
                block
              />
            </div>
          )}
          {error && (
            <p role="alert" className="text-sm font-medium text-destructive">
              {error}
            </p>
          )}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={save}
              disabled={!choice || choice === current?.id || saving}
              className="inline-flex h-11 min-w-[130px] items-center justify-center rounded-lg bg-primary px-6 font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-5 w-5 animate-spin" /> : "Save network"}
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              disabled={saving}
              className="h-11 calm-btn-outline px-6 font-semibold"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
