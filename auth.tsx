import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { isAuthRetryableFetchError, type Session } from "@supabase/supabase-js";
import { supabase } from "./supabase";

export type SignInResult =
  | { ok: true }
  | { ok: false; reason: "invalid" | "network" | "rate" | "other" };

type State = {
  status: "loading" | "guest" | "authed";
  email: string | null;
  // true while we trust the saved login but could not reach the server yet
  offlineMode: boolean;
};

type AuthValue = State & {
  signIn: (email: string, password: string) => Promise<SignInResult>;
  signOut: () => Promise<void>;
};

const LAST_USER_KEY = "lifeos:last-user";
const GUEST: State = { status: "guest", email: null, offlineMode: false };

function readLast(): string | null {
  try {
    return localStorage.getItem(LAST_USER_KEY);
  } catch {
    return null;
  }
}
function rememberUser(email: string | null) {
  try {
    if (email) localStorage.setItem(LAST_USER_KEY, email);
  } catch {
    // storage not available
  }
}
function forgetUser() {
  try {
    localStorage.removeItem(LAST_USER_KEY);
  } catch {
    // storage not available
  }
}

// Removes the saved login from this phone even when there is no internet.
function purgeStoredSession() {
  try {
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith("sb-") && k.includes("-auth-token")) keys.push(k);
    }
    keys.forEach((k) => localStorage.removeItem(k));
  } catch {
    // storage not available
  }
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>({ status: "loading", email: null, offlineMode: false });
  const offlineRef = useRef(false);
  offlineRef.current = state.offlineMode;

  useEffect(() => {
    let alive = true;
    const apply = (next: State) => {
      if (alive) setState(next);
    };

    async function init() {
      let session: Session | null = null;
      let unreachable = false;
      try {
        const res = await Promise.race([
          supabase.auth.getSession(),
          new Promise<"timeout">((resolve) => setTimeout(() => resolve("timeout"), 4000)),
        ]);
        if (res === "timeout") {
          unreachable = true;
        } else {
          session = res.data.session;
          if (!session && res.error && isAuthRetryableFetchError(res.error)) unreachable = true;
        }
      } catch {
        unreachable = true;
      }

      if (session) {
        rememberUser(session.user.email ?? null);
        apply({ status: "authed", email: session.user.email ?? null, offlineMode: false });
        return;
      }
      const last = readLast();
      if (last && (unreachable || !navigator.onLine)) {
        apply({ status: "authed", email: last, offlineMode: true });
      } else {
        apply(GUEST);
      }
    }

    void init();

    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT") {
        forgetUser();
        apply(GUEST);
        return;
      }
      if (session) {
        rememberUser(session.user.email ?? null);
        apply({ status: "authed", email: session.user.email ?? null, offlineMode: false });
      }
    });

    // when the internet comes back, check the saved login again
    const onOnline = () => {
      if (offlineRef.current) void init();
    };
    window.addEventListener("online", onOnline);

    return () => {
      alive = false;
      data.subscription.unsubscribe();
      window.removeEventListener("online", onOnline);
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string): Promise<SignInResult> => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        if (isAuthRetryableFetchError(error) || !navigator.onLine) {
          return { ok: false, reason: "network" };
        }
        if (error.status === 429) return { ok: false, reason: "rate" };
        if (error.code === "invalid_credentials" || (error.status === 400 && !error.code)) {
          return { ok: false, reason: "invalid" };
        }
        return { ok: false, reason: "other" };
      }
      const mail = data.user?.email ?? email.trim();
      rememberUser(mail);
      setState({ status: "authed", email: mail, offlineMode: false });
      return { ok: true };
    } catch {
      return { ok: false, reason: "network" };
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      await supabase.auth.signOut({ scope: "local" });
    } catch {
      // no internet: the saved login is removed below anyway
    }
    purgeStoredSession();
    forgetUser();
    setState(GUEST);
  }, []);

  const value = useMemo<AuthValue>(
    () => ({ ...state, signIn, signOut }),
    [state, signIn, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
