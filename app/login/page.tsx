"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Sign in failed.");
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="shell" style={{ maxWidth: 520, paddingTop: 55, paddingBottom: 70 }}>
      <Link className="brand" href="/">WORK<span>LIN</span></Link>
      <div className="job-card" style={{ marginTop: 28, padding: 28 }}>
        <span className="job-type">WELCOME BACK · MURAKAZA NEZA</span>
        <h1 style={{ fontSize: 32, letterSpacing: -1, margin: "17px 0 8px" }}>Sign in to WORKLIN</h1>
        <p style={{ color: "var(--muted)", fontSize: 14 }}>Injira muri konti yawe kugira ngo ukomeze.</p>
        <form onSubmit={submit} style={{ display: "grid", gap: 14 }}>
          <label style={{ display: "grid", gap: 6, fontSize: 13, fontWeight: 700 }}>Email / Imeyili
            <input required type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" style={fieldStyle} />
          </label>
          <label style={{ display: "grid", gap: 6, fontSize: 13, fontWeight: 700 }}>Password / Ijambo ry'ibanga
            <input required type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" style={fieldStyle} />
          </label>
          {error && <p role="alert" style={{ color: "#b42318", fontSize: 13, margin: 0 }}>{error}</p>}
          <button disabled={loading} className="btn btn-dark" type="submit">{loading ? "Signing in..." : "Sign in / Injira"}</button>
        </form>
        <p style={{ margin: "18px 0 0", fontSize: 13, color: "var(--muted)" }}>New to WORKLIN? / Nta konti urafungura? <Link href="/register" style={{ color: "var(--green)", fontWeight: 700 }}>Create account / Fungura konti</Link></p>
      </div>
    </main>
  );
}

const fieldStyle = { width: "100%", border: "1px solid var(--line)", borderRadius: 9, padding: "12px 13px", background: "#fff", outlineColor: "var(--green)" };
