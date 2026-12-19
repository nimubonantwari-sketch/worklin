"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type User = { id: string; fullName: string; email: string; role: "worker" | "employer"; verified?: boolean };

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me").then(async response => {
      if (!response.ok) throw new Error("not signed in");
      const data = await response.json();
      setUser(data.user);
    }).catch(() => router.replace("/login")).finally(() => setLoading(false));
  }, [router]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/");
  }

  if (loading || !user) return <main className="shell" style={{ paddingTop: 70 }}>Loading your WORKLIN dashboard...</main>;

  const isWorker = user.role === "worker";
  return (
    <main className="shell" style={{ paddingTop: 35, paddingBottom: 70 }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 15 }}>
        <Link className="brand" href="/">WORK<span>LIN</span></Link>
        <button className="btn btn-light" onClick={logout}>Sign out / Sohoka</button>
      </header>
      <section style={{ padding: "55px 0 30px" }}>
        <span className="job-type">{isWorker ? "WORKER SPACE · AHABWA ABASHAKA AKAZI" : "EMPLOYER SPACE · ABATANGA AKAZI"}</span>
        <h1 style={{ fontSize: 42, letterSpacing: -2, margin: "18px 0 8px" }}>Murakaza neza, {user.fullName}.</h1>
        <p style={{ color: "var(--muted)" }}>{user.email} · {isWorker ? "Worker account / Konti y'umukozi" : "Employer account / Konti y'umukoresha"}</p>
      </section>
      <div className="jobs">
        <article className="job-card"><span className="job-type">PROFILE · UMwirondoro</span><h3>Complete your profile</h3><p>Add your location, phone number, skills, experience and availability.</p><span className="job-meta">Profile setup is coming next</span></article>
        <article className="job-card"><span className="job-type">OPPORTUNITIES · AMAHIRWE</span><h3>{isWorker ? "Explore available jobs" : "Create a job post"}</h3><p>{isWorker ? "Browse opportunities and prepare to apply." : "Publish a role and find suitable workers."}</p><Link href={isWorker ? "/jobs" : "/jobs/new"} className="btn btn-light" style={{ marginTop: "auto", textAlign: "center" }}>{isWorker ? "Browse jobs" : "View opportunities"}</Link></article>
        <article className="job-card"><span className="job-type">WORKLIN ACCOUNT</span><h3>Account created</h3><p>Your login is active. Identity verification and additional account details will be added in the next stage.</p><span className="job-meta">Verification: {user.verified ? "Verified" : "Not yet verified"}</span></article>
      </div>
      <p style={{ color: "var(--muted)", fontSize: 12, marginTop: 25 }}>This is the first dashboard version. Job applications, employer job publishing, time tracking and payments are still under development.</p>
    </main>
  );
}
