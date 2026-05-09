import { isSupabaseConfigured, supabase } from "@/lib/supabase";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  password: string;
};

export type PublicUser = Omit<AuthUser, "password">;

const USERS_KEY = "mg_users";
const SESSION_KEY = "mg_user";

export const DEFAULT_LOGIN = {
  email: "demo@mangoe.com",
  password: "mango123",
} as const;

const DEFAULT_USER: AuthUser = {
  id: "demo-user",
  name: "Demo Customer",
  email: DEFAULT_LOGIN.email,
  phone: "9876543210",
  password: DEFAULT_LOGIN.password,
};

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const value = localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
}

function publicUser(user: AuthUser): PublicUser {
  const { password: _password, ...rest } = user;
  return rest;
}

function saveSession(user: PublicUser) {
  writeJson(SESSION_KEY, user);
}

function userFromSupabase(input: {
  id: string;
  email?: string | null;
  phone?: string | null;
  user_metadata?: Record<string, unknown>;
}): PublicUser {
  const metadata = input.user_metadata ?? {};
  const name =
    typeof metadata.full_name === "string" && metadata.full_name.trim()
      ? metadata.full_name.trim()
      : typeof metadata.name === "string" && metadata.name.trim()
        ? metadata.name.trim()
        : "Mangoe Customer";
  const phone =
    typeof metadata.phone === "string" && metadata.phone.trim()
      ? metadata.phone.trim()
      : input.phone ?? "";

  return {
    id: input.id,
    name,
    email: input.email ?? "",
    phone,
  };
}

export function getUsers() {
  const users = readJson<AuthUser[]>(USERS_KEY, []);
  if (users.some((user) => user.email === DEFAULT_USER.email)) return users;
  return [DEFAULT_USER, ...users];
}

export function getCurrentUser() {
  return readJson<PublicUser | null>(SESSION_KEY, null);
}

export async function hydrateCurrentUser() {
  if (!isSupabaseConfigured) return getCurrentUser();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) return getCurrentUser();

  const session = userFromSupabase(user);
  saveSession(session);
  return session;
}

export async function registerUser(input: {
  name: string;
  email: string;
  phone: string;
  password: string;
}) {
  if (isSupabaseConfigured) {
    const email = input.email.trim().toLowerCase();
    const phone = input.phone.trim();
    const { data, error } = await supabase.auth.signUp({
      email,
      password: input.password,
      options: {
        data: {
          full_name: input.name.trim(),
          phone,
        },
      },
    });

    if (error) {
      return { ok: false as const, error: error.message };
    }

    if (data.user) {
      const session = userFromSupabase(data.user);
      if (data.session) saveSession(session);
      return { ok: true as const, user: session, needsEmailConfirmation: !data.session };
    }

    return { ok: false as const, error: "Unable to create account. Try again." };
  }

  const users = getUsers();
  const email = input.email.trim().toLowerCase();
  if (users.some((user) => user.email === email)) {
    return { ok: false as const, error: "An account with this email already exists." };
  }

  const user: AuthUser = {
    id: crypto.randomUUID(),
    name: input.name.trim(),
    email,
    phone: input.phone.trim(),
    password: input.password,
  };

  writeJson(USERS_KEY, [...users, user]);
  const session = publicUser(user);
  writeJson(SESSION_KEY, session);
  return { ok: true as const, user: session };
}

export async function loginUser(email: string, password: string) {
  if (isSupabaseConfigured) {
    const normalizedEmail = email.trim().toLowerCase();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password,
    });

    if (error) {
      return { ok: false as const, error: "Invalid email or password." };
    }

    if (!data.user) {
      return { ok: false as const, error: "Invalid email or password." };
    }

    await supabase.auth.signOut();
    localStorage.removeItem(SESSION_KEY);

    const otpResult = await sendLoginOtp(normalizedEmail);
    if (!otpResult.ok) return otpResult;

    return { ok: true as const, requiresOtp: true };
  }

  const user = getUsers().find((item) => item.email === email.trim().toLowerCase());
  if (!user || user.password !== password) {
    return { ok: false as const, error: "Invalid email or password." };
  }

  const session = publicUser(user);
  writeJson(SESSION_KEY, session);
  return { ok: true as const, user: session };
}

export async function sendLoginOtp(email: string) {
  if (!isSupabaseConfigured) {
    return { ok: false as const, error: "OTP login is unavailable in demo mode." };
  }

  const { error } = await supabase.auth.signInWithOtp({
    email: email.trim().toLowerCase(),
    options: {
      shouldCreateUser: false,
      emailRedirectTo: `${window.location.origin}/login`,
    },
  });

  if (error) return { ok: false as const, error: error.message };
  return { ok: true as const };
}

export async function verifyLoginOtp(email: string, token: string) {
  if (!isSupabaseConfigured) {
    return { ok: false as const, error: "OTP login is unavailable in demo mode." };
  }

  const { data, error } = await supabase.auth.verifyOtp({
    email: email.trim().toLowerCase(),
    token,
    type: "email",
  });

  if (error) return { ok: false as const, error: "Invalid or expired OTP." };
  if (!data.user) return { ok: false as const, error: "Invalid or expired OTP." };

  const session = userFromSupabase(data.user);
  saveSession(session);
  return { ok: true as const, user: session };
}

export async function sendPasswordReset(email: string) {
  if (!isSupabaseConfigured) {
    return { ok: false as const, error: "Password reset is unavailable in demo mode." };
  }

  const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
    redirectTo: `${window.location.origin}/login`,
  });

  if (error) return { ok: false as const, error: error.message };
  return { ok: true as const };
}

export async function logoutUser() {
  if (isSupabaseConfigured) {
    await supabase.auth.signOut();
  }
  localStorage.removeItem(SESSION_KEY);
}
