import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Sparkles } from "lucide-react";
import heroMango from "@/assets/hero-mango.jpg";
import { toast } from "sonner";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Sign in — Mangoé" }] }),
  component: Login,
});

function Login() {
  const nav = useNavigate();
  const [phone, setPhone] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col bg-background">
      <div className="relative h-64 overflow-hidden">
        <img src={heroMango} alt="Mangoes" width={1024} height={1024} className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/40 to-background" />
        <div className="absolute bottom-4 left-5 right-5 text-foreground">
          <span className="inline-flex items-center gap-1 rounded-full bg-mango/30 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-mango-deep backdrop-blur-md">
            <Sparkles className="h-3 w-3" /> Welcome to Mangoé
          </span>
          <h1 className="mt-2 text-3xl font-bold leading-tight">Mangoes,<br/>delivered like royalty.</h1>
        </div>
      </div>

      <div className="flex-1 px-5 pt-6">
        {!otpSent ? (
          <>
            <label className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Mobile number</label>
            <div className="mt-2 flex items-center gap-2 rounded-2xl border border-border bg-card px-3 py-3 shadow-[var(--shadow-card)]">
              <span className="text-sm font-semibold">+91</span>
              <input
                inputMode="numeric"
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                placeholder="98765 43210"
                className="flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
              />
            </div>
            <button
              disabled={phone.length !== 10}
              onClick={() => { setOtpSent(true); toast.success("OTP sent (use 1234)"); }}
              className="mt-4 w-full rounded-full bg-[var(--gradient-primary)] py-3.5 text-sm font-bold text-primary-foreground shadow-[var(--shadow-glow)] disabled:opacity-50"
            >
              Continue
            </button>
          </>
        ) : (
          <>
            <label className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Enter the OTP</label>
            <p className="mt-1 text-xs text-muted-foreground">Sent to +91 {phone}</p>
            <input
              inputMode="numeric"
              maxLength={4}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              placeholder="••••"
              className="mt-3 w-full rounded-2xl border border-border bg-card px-4 py-4 text-center text-2xl font-bold tracking-[0.5em] outline-none focus:border-primary"
            />
            <button
              disabled={otp.length !== 4}
              onClick={() => { toast.success("Welcome back! 🥭"); nav({ to: "/" }); }}
              className="mt-4 w-full rounded-full bg-[var(--gradient-primary)] py-3.5 text-sm font-bold text-primary-foreground shadow-[var(--shadow-glow)] disabled:opacity-50"
            >
              Verify & continue
            </button>
            <button onClick={() => setOtpSent(false)} className="mt-3 w-full text-center text-xs text-muted-foreground">Change number</button>
          </>
        )}

        <p className="mt-6 text-center text-[11px] text-muted-foreground">By continuing you agree to our Terms & Privacy Policy</p>
      </div>
    </div>
  );
}