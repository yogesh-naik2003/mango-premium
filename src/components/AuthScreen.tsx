import { Link, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  Truck,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import heroMango from "@/assets/hero-mango.jpg";
import { loginUser, registerUser, sendLoginOtp, sendPasswordReset, verifyLoginOtp } from "@/lib/auth";
import { cn } from "@/lib/utils";

type AuthMode = "login" | "register";
type LoginMethod = "password" | "otp";

type FormState = {
  name: string;
  email: string;
  phone: string;
  password: string;
};

const initialForm: FormState = {
  name: "",
  email: "",
  phone: "",
  password: "",
};

const LOGIN_GUARD_KEY = "mg_login_guard";
const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_MS = 5 * 60 * 1000;

const panelMotion = {
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -12 },
  transition: { duration: 0.24, ease: "easeOut" },
} as const;

const benefits = [
  { Icon: Truck, label: "Overnight" },
  { Icon: ShieldCheck, label: "Quality checked" },
  { Icon: CheckCircle2, label: "Easy checkout" },
] as const;

function FieldSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-border bg-card/90 p-3 shadow-[var(--shadow-card)] md:p-3.5">
      <div className="h-3 w-24 rounded-full bg-muted" />
      <div className="mt-3 h-6 w-full rounded-full bg-muted" />
    </div>
  );
}

function AuthField({
  icon: Icon,
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  inputMode,
  autoComplete,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  type?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  autoComplete: string;
}) {
  return (
    <label className="block">
      <span className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
        {label}
      </span>
      <span className="mt-1.5 flex items-center gap-3 rounded-2xl border border-border/70 bg-card/95 px-3 py-3 shadow-[var(--shadow-card)] transition-all focus-within:border-primary focus-within:shadow-[var(--shadow-soft)] md:mt-2 md:py-3.5">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-primary/10">
          <Icon className="h-4 w-4 text-primary" />
        </span>
        <input
          type={type}
          inputMode={inputMode}
          autoComplete={autoComplete}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className="min-w-0 flex-1 bg-transparent text-base font-medium outline-none placeholder:text-muted-foreground"
        />
      </span>
    </label>
  );
}

export function AuthScreen({ mode }: { mode: AuthMode }) {
  const nav = useNavigate();
  const [form, setForm] = useState<FormState>(initialForm);
  const [loginMethod, setLoginMethod] = useState<LoginMethod>("otp");
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [lockoutUntil, setLockoutUntil] = useState(0);
  const isRegister = mode === "register";

  const title = isRegister ? "Create your account" : "Welcome back";
  const subtitle = isRegister
    ? "Register to save wishlist items, checkout faster, and track orders."
    : "Log in to continue shopping fresh premium mangoes.";

  const canSubmit = useMemo(() => {
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email);
    if (!isRegister && otpSent) {
      return emailOk && /^\d{6}$/.test(otpCode) && Date.now() >= lockoutUntil;
    }

    if (!isRegister && loginMethod === "otp") {
      return emailOk && Date.now() >= lockoutUntil;
    }

    const passwordOk = isRegister
      ? /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(form.password)
      : form.password.length >= 8;
    const phoneOk = !isRegister || /^\d{10}$/.test(form.phone);
    const nameOk = !isRegister || form.name.trim().length >= 2;
    return emailOk && passwordOk && phoneOk && nameOk && Date.now() >= lockoutUntil;
  }, [form, isRegister, lockoutUntil, loginMethod, otpCode, otpSent]);

  const lockoutSeconds = Math.max(0, Math.ceil((lockoutUntil - Date.now()) / 1000));

  useEffect(() => {
    const raw = localStorage.getItem(LOGIN_GUARD_KEY);
    if (!raw) return;

    try {
      const guard = JSON.parse(raw) as { lockedUntil?: number };
      if (guard.lockedUntil && guard.lockedUntil > Date.now()) {
        setLockoutUntil(guard.lockedUntil);
      }
    } catch {
      localStorage.removeItem(LOGIN_GUARD_KEY);
    }
  }, []);

  const setField = (key: keyof FormState, value: string) => {
    setError("");
    setForm((current) => ({
      ...current,
      [key]: key === "phone" ? value.replace(/\D/g, "").slice(0, 10) : value,
    }));
  };

  const setOtpValue = (value: string) => {
    setError("");
    setOtpCode(value.replace(/\D/g, "").slice(0, 6));
  };

  const recordFailedLogin = () => {
    const raw = localStorage.getItem(LOGIN_GUARD_KEY);
    const guard = raw ? (JSON.parse(raw) as { attempts?: number; lockedUntil?: number }) : {};
    const attempts = (guard.attempts ?? 0) + 1;
    const lockedUntil = attempts >= MAX_LOGIN_ATTEMPTS ? Date.now() + LOCKOUT_MS : 0;
    localStorage.setItem(LOGIN_GUARD_KEY, JSON.stringify({ attempts, lockedUntil }));
    if (lockedUntil) setLockoutUntil(lockedUntil);
  };

  const clearLoginGuard = () => {
    localStorage.removeItem(LOGIN_GUARD_KEY);
    setLockoutUntil(0);
  };

  const requestPasswordReset = async () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError("Enter your account email first.");
      return;
    }

    setLoading(true);
    const result = await sendPasswordReset(form.email);
    setLoading(false);
    if (!result.ok) {
      setError(result.error);
      toast.error(result.error);
      return;
    }

    toast.success("Password reset email sent");
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (Date.now() < lockoutUntil) {
      setError(`Too many attempts. Try again in ${lockoutSeconds} seconds.`);
      return;
    }

    if (!canSubmit) {
      setError(
        isRegister
          ? "Use your real details. Password needs 8+ chars, uppercase, lowercase, and a number."
          : otpSent
            ? "Enter the 6-digit OTP sent to your email."
            : loginMethod === "otp"
              ? "Enter a valid email to receive OTP."
            : "Enter a valid email and password with at least 8 characters.",
      );
      return;
    }

    setLoading(true);
    const result = isRegister
      ? await registerUser(form)
      : otpSent
        ? await verifyLoginOtp(form.email, otpCode)
        : loginMethod === "otp"
          ? await sendLoginOtp(form.email)
        : await loginUser(form.email, form.password);

    setLoading(false);
    if (!result.ok) {
      if (!isRegister && (loginMethod === "password" || otpSent)) recordFailedLogin();
      setError(result.error);
      toast.error(result.error);
      return;
    }

    if (!isRegister && !otpSent && ("requiresOtp" in result || loginMethod === "otp")) {
      setOtpSent(true);
      toast.success("OTP sent to your email");
      return;
    }

    clearLoginGuard();
    if (isRegister && "needsEmailConfirmation" in result && result.needsEmailConfirmation) {
      toast.success("Account created. Check your email to confirm login.");
      nav({ to: "/login" });
      return;
    }

    toast.success(isRegister ? "Account created" : "Logged in");
    nav({ to: "/" });
  };

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto grid min-h-screen w-full max-w-6xl grid-cols-1 md:grid-cols-[1fr_1.05fr]">
        <section className="relative min-h-48 overflow-hidden sm:min-h-60 md:min-h-screen">
          <img
            src={heroMango}
            alt="Fresh mangoes"
            width={1024}
            height={1024}
            className="h-full min-h-48 w-full object-cover sm:min-h-60 md:min-h-screen"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/15 via-background/10 to-background md:bg-gradient-to-r md:from-black/35 md:via-black/10 md:to-background" />
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="absolute bottom-5 left-4 right-4 text-foreground md:bottom-10 md:left-8 md:text-white"
          >
            <span className="inline-flex items-center gap-1 rounded-full bg-white/80 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-mango-deep shadow-sm backdrop-blur-md md:bg-white/20 md:text-white">
              <Sparkles className="h-3 w-3" /> Mangoe
            </span>
            <h1 className="mt-2 max-w-sm text-3xl font-bold leading-tight sm:text-4xl md:text-5xl">
              Premium mangoes, delivered fresh.
            </h1>
            <div className="mt-4 grid grid-cols-3 gap-2 md:max-w-md">
              {benefits.map(({ Icon, label }) => (
                <div
                  key={label}
                  className="flex items-center justify-center gap-1 rounded-2xl bg-white/80 px-2 py-2 text-[11px] font-bold text-foreground shadow-sm backdrop-blur-md md:bg-white/15 md:text-white md:ring-1 md:ring-white/20"
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{label}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </section>

        <section className="relative z-10 flex items-start justify-center px-4 pb-8 pt-4 md:items-center md:px-8 md:py-10">
          <motion.div
            layout
            className="w-full max-w-md overflow-hidden rounded-[1.75rem] border border-border/60 bg-card/95 p-4 shadow-[var(--shadow-card)] backdrop-blur md:p-6"
          >
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-primary">
                  {isRegister ? "Join the season" : "Member access"}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Fresh picks, saved carts, faster checkout.
                </p>
              </div>
              <div className="grid h-10 w-10 place-items-center rounded-2xl bg-[var(--gradient-mango)] text-mango-foreground shadow-[var(--shadow-soft)]">
                <Sparkles className="h-4 w-4" />
              </div>
            </div>

            <div className="relative z-20 grid grid-cols-2 rounded-2xl bg-secondary/80 p-1 ring-1 ring-border/60">
              {(["login", "register"] as const).map((item) => (
                <Link
                  key={item}
                  to={item === "login" ? "/login" : "/register"}
                  className={cn(
                    "rounded-xl px-3 py-2.5 text-center text-sm font-bold capitalize transition-all",
                    mode === item
                      ? "bg-background text-foreground shadow-[var(--shadow-soft)]"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {item}
                </Link>
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.form
                key={mode}
                {...panelMotion}
                onSubmit={submit}
                className="relative z-10 mt-5 space-y-4 md:mt-6"
              >
                <div className="space-y-1.5">
                  <h2 className="text-2xl font-bold tracking-tight md:text-3xl">{title}</h2>
                  <p className="mt-1 text-xs text-muted-foreground md:text-sm">{subtitle}</p>
                </div>

                {!isRegister && (
                  <div className="grid grid-cols-2 rounded-2xl bg-secondary/80 p-1 ring-1 ring-border/60">
                    {(["otp", "password"] as const).map((method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => {
                          setError("");
                          setLoginMethod(method);
                          setOtpSent(false);
                          setOtpCode("");
                        }}
                        className={cn(
                          "rounded-xl px-3 py-2.5 text-center text-sm font-bold capitalize transition-all",
                          loginMethod === method
                            ? "bg-background text-foreground shadow-[var(--shadow-soft)]"
                            : "text-muted-foreground hover:text-foreground",
                        )}
                      >
                        {method === "otp" ? "Email OTP" : "Password"}
                      </button>
                    ))}
                  </div>
                )}

                {!isRegister && loginMethod === "otp" && (
                  <p className="rounded-2xl border border-primary/15 bg-primary/5 px-3 py-2 text-xs font-medium text-muted-foreground">
                    Enter your email first, then type the 6-digit code from your email here.
                  </p>
                )}

                {error && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex items-start gap-2 rounded-2xl border border-destructive/30 bg-destructive/5 p-3 text-sm font-medium text-destructive"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </motion.div>
                )}

                {loading ? (
                  <div className="space-y-3">
                    {isRegister && <FieldSkeleton />}
                    <FieldSkeleton />
                    {isRegister && <FieldSkeleton />}
                    <FieldSkeleton />
                  </div>
                ) : (
                  <div className="space-y-3">
                    {isRegister && (
                      <AuthField
                        icon={UserRound}
                        label="Full name"
                        value={form.name}
                        onChange={(value) => setField("name", value)}
                        placeholder="Aarav Sharma"
                        autoComplete="name"
                      />
                    )}
                    <AuthField
                      icon={Mail}
                      label="Email"
                      value={form.email}
                      onChange={(value) => setField("email", value)}
                      placeholder="you@example.com"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                    />
                    {isRegister && (
                      <AuthField
                        icon={Phone}
                        label="Mobile number"
                        value={form.phone}
                        onChange={(value) => setField("phone", value)}
                        placeholder="9876543210"
                        inputMode="numeric"
                        autoComplete="tel"
                      />
                    )}
                    {(isRegister || (loginMethod === "password" && !otpSent)) && (
                      <AuthField
                        icon={Lock}
                        label="Password"
                        value={form.password}
                        onChange={(value) => setField("password", value)}
                        placeholder={isRegister ? "8+ chars, Aa + number" : "Your password"}
                        type="password"
                        autoComplete={isRegister ? "new-password" : "current-password"}
                      />
                    )}
                    {!isRegister && otpSent && (
                      <AuthField
                        icon={ShieldCheck}
                        label="One-time password"
                        value={otpCode}
                        onChange={setOtpValue}
                        placeholder="6-digit code"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                      />
                    )}
                  </div>
                )}

                {isRegister && !loading && (
                  <div className="grid gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-950">
                    {[
                      ["8+ characters", form.password.length >= 8],
                      ["Upper and lowercase letters", /(?=.*[a-z])(?=.*[A-Z])/.test(form.password)],
                      ["At least one number", /\d/.test(form.password)],
                    ].map(([label, ok]) => (
                      <div key={String(label)} className="flex items-center gap-2 font-bold">
                        <CheckCircle2
                          className={cn("h-4 w-4", ok ? "text-emerald-600" : "text-emerald-200")}
                        />
                        <span>{label}</span>
                      </div>
                    ))}
                  </div>
                )}

                {!isRegister && !loading && (
                  <div className="flex items-center justify-between gap-3">
                      {otpSent ? (
                      <button
                        type="button"
                        onClick={async () => {
                          setLoading(true);
                          const result = await sendLoginOtp(form.email);
                          setLoading(false);
                          if (!result.ok) {
                            setError(result.error);
                            toast.error(result.error);
                            return;
                          }
                          setOtpCode("");
                          toast.success("New OTP sent");
                        }}
                        className="text-xs font-bold text-primary hover:underline"
                      >
                        Resend OTP
                      </button>
                    ) : (
                      <span />
                    )}
                    <button
                      type="button"
                      onClick={requestPasswordReset}
                      className="text-xs font-bold text-primary hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                )}

                {!isRegister && lockoutSeconds > 0 && (
                  <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-3 text-xs font-bold text-destructive">
                    Login locked for {lockoutSeconds} seconds after too many failed attempts.
                  </div>
                )}

                <motion.button
                  type="submit"
                  whileTap={{ scale: 0.98 }}
                  disabled={loading}
                  className="group relative mt-2 flex w-full items-center justify-between overflow-hidden rounded-[1.35rem] border border-emerald-500 bg-emerald-600 px-4 py-3.5 text-left text-white shadow-lg shadow-emerald-700/25 transition-all hover:-translate-y-0.5 hover:bg-emerald-500 disabled:pointer-events-none disabled:opacity-60"
                  style={{
                    background: "linear-gradient(135deg, #059669 0%, #16a34a 52%, #84cc16 100%)",
                    color: "#ffffff",
                  }}
                >
                  <span className="absolute inset-x-3 top-0 h-px bg-white/50" />
                  <span className="flex min-w-0 flex-col">
                    <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/75">
                      {loading ? "Processing" : isRegister ? "Create account" : "Secure access"}
                    </span>
                    <span className="text-base font-extrabold leading-tight [text-shadow:0_1px_1px_rgb(0_0_0_/_0.25)]">
                      {loading
                        ? "Please wait..."
                        : isRegister
                          ? "Register now"
                          : otpSent
                            ? "Verify OTP"
                            : loginMethod === "otp"
                              ? "Send OTP"
                              : "Login now"}
                    </span>
                  </span>
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white text-primary shadow-lg transition-transform group-hover:translate-x-0.5">
                    <ArrowRight className="h-5 w-5" strokeWidth={3} />
                  </span>
                </motion.button>

                <p className="rounded-2xl bg-secondary/50 px-3 py-2 text-center text-xs text-muted-foreground">
                  {isRegister ? "Already registered?" : "New here?"}{" "}
                  <Link to={isRegister ? "/login" : "/register"} className="font-bold text-primary">
                    {isRegister ? "Login" : "Create an account"}
                  </Link>
                </p>
              </motion.form>
            </AnimatePresence>
          </motion.div>
        </section>
      </div>
    </main>
  );
}
