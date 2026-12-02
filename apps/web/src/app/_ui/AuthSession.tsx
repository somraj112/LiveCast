"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { AuthApiError, getCurrentUser, type AuthUser } from "@/lib/auth";

type Session =
  | { status: "loading" | "signed-out"; user: null }
  | { status: "error"; user: null; message: string }
  | { status: "signed-in"; user: AuthUser };

const AuthSession = createContext<{
  session: Session;
  setSessionUser: (user: AuthUser | null) => void;
} | null>(null);

export function AuthSessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session>({ status: "loading", user: null });

  useEffect(() => {
    let active = true;
    function finish(next: Session) {
      if (active) setSession((current) => current.status === "loading" ? next : current);
    }
    getCurrentUser().then(
      (user) => finish({ status: "signed-in", user }),
      (error: unknown) => finish(error instanceof AuthApiError && error.status === 401
        ? { status: "signed-out", user: null }
        : { status: "error", user: null, message: error instanceof AuthApiError ? error.message : "Could not load your session. Reload the page and try again." }),
    );
    return () => { active = false; };
  }, []);

  function setSessionUser(user: AuthUser | null) {
    setSession(user ? { status: "signed-in", user } : { status: "signed-out", user: null });
  }

  return <AuthSession.Provider value={{ session, setSessionUser }}>{children}</AuthSession.Provider>;
}

export function useAuthSession() {
  const value = useContext(AuthSession);
  if (!value) throw new Error("AuthSessionProvider is required.");
  return value;
}
