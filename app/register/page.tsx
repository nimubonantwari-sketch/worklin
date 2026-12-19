"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();
  const [role, setRole] = useState<"worker" | "employer">("worker");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, password, role }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Registration failed.");
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="shell" style={{ maxWidth: 520, paddingTop: 55, paddingBottom: 70 }}>
      <Link className="brand" href="/">WORK<span>LIN</span></Link>
      <div className="job-card" style={{ marginTop: 28, padding: 28 }}>
        <span className="job-type">JOIN WORKLIN · TANGIRA</span>
        <h1 style={{ fontSize: 32, letterSpacing: -1, margin: "17px 0 8px" }}>Create your account</h1>
        <p style={{ color: "var(--muted)", fontSize: 14 }}>Fungura konti yawe kuri WORKLIN. Start your journey with WORKLIN.</p>
        <form onSubmit={submit} style={{ display: "grid", gap: 14 }}>
          <label style={{ fontSize: 13, fontWeight: 700 }}>I am joining as / Ndi kwiyandikisha nka</label>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <button type="button" className={"btn " + (role === "worker" ? "btn-green" : "btn-light")} onClick={() => setRole("worker")}>Worker / Umukozi</button>
            <button type="button" className={"btn " + (role === "employer" ? "btn-green" : "btn-light")} onClick={() => setRole("employer")}>Employer / Umukoresha</button>
          </div>
          <label style={{ display: "grid", gap: 6, fontSize: 13, fontWeight: 700 }}>Full name / Amazina yose
            <input required minLength={2} maxLength={100} value={fullName} onChange={e => setFullName(e.target.value)} autoComplete="name" style={fieldStyle} />
          </label>
          <label style={{ display: "grid", gap: 6, fontSize: 13, fontWeight: 700 }}>Email / Imeyili
            <input required type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" style={fieldStyle} />
          </label>
          <label style={{ display: "grid", gap: 6, fontSize: 13, fontWeight: 700 }}>Password / Ijambo ry'ibanga
            <input required type="password" minLength={8} value={password} onChange={e => setPassword(e.target.value)} autoComplete="new-password" style={fieldStyle} />
            <small style={{ color: "var(--muted)", fontWeight: 400 }}>At least 8 characters / Inyuguti nibura 8</small>
          </label>
          {error && <p role="alert" style={{ color: "#b42318", fontSize: 13, margin: 0 }}>{error}</p>}
          <button disabled={loading} className="btn btn-dark" type="submit">{loading ? "Creating account..." : "Create account / Fungura konti"}</button>
        </form>
        <p style={{ margin: "18px 0 0", fontSize: 13, color: "var(--muted)" }}>Already have an account? / Usanzwe ufite konti? <Link href="/login" style={{ color: "var(--green)", fontWeight: 700 }}>Sign in / Injira</Link></p>
      </div>
      <p style={{ textAlign: "center", color: "var(--muted)", fontSize: 11, marginTop: 20 }}>WORK ANYTIME. EARN EVERY HOUR.</p>
    </main>
  );
}

const fieldStyle = { width: "100%", border: "1px solid var(--line)", borderRadius: 9, padding: "12px 13px", background: "#fff", outlineColor: "var(--green)" };
