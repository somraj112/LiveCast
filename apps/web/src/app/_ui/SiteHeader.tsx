"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { logout } from "@/lib/auth";
import { useAuthSession } from "./AuthSession";
export function SignalMark() {
  return (
    <svg viewBox="0 0 36 32" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="4" strokeLinecap="round">
        <path d="M3 13v6m7-13v20m7-23v26m7-21v16m7-12v8" />
      </g>
    </svg>
  );
}
export function SiteHeader() {
  const path = usePathname();
  const router = useRouter();
  const { session, setSessionUser } = useAuthSession();
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState("");

  async function signOut() {
    setSigningOut(true);
    setSignOutError("");
    try {
      await logout();
      setSessionUser(null);
      router.replace("/");
    } catch (error) {
      setSignOutError(error instanceof Error ? error.message : "Could not sign out. Try again.");
    } finally {
      setSigningOut(false);
    }
  }
  return (
    <header className="masthead">
      <div className="wrap mast-inner">
        <Link href="/" className="wordmark" aria-label="LiveCast home">
          <SignalMark />
          LiveCast
        </Link>
        <nav aria-label="Main navigation">
          {[
            ["/", "Discover"],
            ["/history", "History"],
            ["/creator", "Creator studio"],
            ["/components", "Component library"],
          ].map(([href, label]) => (
            <Link
              key={href}
              href={href}
              aria-current={path === href ? "page" : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="account-links">
          {session.user ? (
            <>
              <span>{session.user.username}</span>
              <button type="button" className="lc-button lc-button--ghost" onClick={signOut} disabled={signingOut}>
                {signingOut ? "Signing out…" : "Sign out"}
              </button>
            </>
          ) : session.status !== "loading" ? (
            <>
              <Link href="/login">Log in</Link>
              <Link href="/signup" className="lc-button lc-button--primary">
                Join LiveCast <span aria-hidden="true">↗</span>
              </Link>
            </>
          ) : null}
        </div>
      </div>
      {signOutError && <p className="wrap form-error" role="alert">{signOutError}</p>}
    </header>
  );
}
