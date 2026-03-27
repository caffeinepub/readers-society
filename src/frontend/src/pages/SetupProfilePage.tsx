import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useActor } from "../hooks/useActor";

interface Props {
  onComplete: () => void;
}

export function SetupProfilePage({ onComplete }: Props) {
  const { actor } = useActor();
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !actor) return;
    setSaving(true);
    try {
      await actor.saveCallerUserProfile({ name: name.trim() });
      toast.success("Welcome to Reader's Society!");
      onComplete();
    } catch {
      toast.error("Failed to save profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="bg-card border border-border rounded-xl p-8 text-center">
          <img
            src="/assets/generated/ink-imagination-logo-transparent.dim_400x400.png"
            alt="Logo"
            className="h-20 w-20 mx-auto mb-4 object-contain"
          />
          <h1 className="font-serif text-2xl font-bold mb-1">Welcome!</h1>
          <p className="text-muted-foreground text-sm mb-6">
            Set up your display name to get started
          </p>

          <form onSubmit={handleSubmit} className="text-left space-y-4">
            <div>
              <Label htmlFor="name" className="text-foreground">
                Display Name
              </Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="mt-1 bg-input border-border text-foreground"
                data-ocid="setup.input"
              />
            </div>
            <Button
              type="submit"
              disabled={!name.trim() || saving}
              className="w-full bg-primary text-primary-foreground"
              data-ocid="setup.submit_button"
            >
              {saving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...
                </>
              ) : (
                "Continue to Dashboard"
              )}
            </Button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
