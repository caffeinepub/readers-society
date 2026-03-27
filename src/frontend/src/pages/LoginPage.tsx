import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export function LoginPage() {
  const { login, isLoggingIn } = useInternetIdentity();

  return (
    <div
      className="min-h-screen bg-background flex items-center justify-center p-4"
      data-ocid="login.page"
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 50% 50%, oklch(0.28 0.13 305 / 0.15) 0%, transparent 70%)",
        }}
      />
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="bg-card border border-border rounded-xl p-10 shadow-gold text-center">
          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="mb-6 flex justify-center"
          >
            <img
              src="/assets/generated/ink-imagination-logo-transparent.dim_400x400.png"
              alt="Ink and Imagination"
              className="h-36 w-36 object-contain"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            <h1 className="font-serif text-3xl font-bold text-foreground mb-1">
              Reader&apos;s Society
            </h1>
            <p className="text-primary text-sm font-medium tracking-widest uppercase mb-2">
              Ink &amp; Imagination
            </p>
            <p className="text-muted-foreground text-sm mb-8">
              Read • Rewrite • Reimagine
            </p>

            <Button
              onClick={login}
              disabled={isLoggingIn}
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-semibold py-6 text-base shadow-gold"
              data-ocid="login.primary_button"
            >
              {isLoggingIn ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />{" "}
                  Connecting...
                </>
              ) : (
                "Sign In with Internet Identity"
              )}
            </Button>

            <p className="mt-4 text-xs text-muted-foreground">
              Secure, decentralized authentication via Internet Computer
            </p>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
