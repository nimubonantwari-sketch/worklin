"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MapPin, Search } from "lucide-react";

type Job = { id: string; title: string; category: string; description: string; location: string; jobType: string; payRate: number; payPeriod: string; openings: number; employerName: string; requirements?: string; workingDays?: string; hoursPerDay?: number | null; duration?: string; featured?: boolean };

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [signedIn, setSignedIn] = useState(false);
  const [role, setRole] = useState("");
  const [notice, setNotice] = useState("");
  useEffect(() => { fetch("/api/auth/me").then(async r => { if (r.ok) { const d = await r.json(); setSignedIn(true); setRole(d.user.role); } }).catch(() => {}); }, []);
  async function apply(jobId: string) { setNotice(""); const response = await fetch("/api/applications", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ jobId }) }); const data = await response.json(); if (response.status === 401) { window.location.href = "/login"; return; } setNotice(response.ok ? "Application sent / Gusaba akazi byoherejwe." : (data.error || "Could not apply.")); }

  useEffect(() => {
    fetch("/api/jobs").then(async response => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load jobs.");
      setJobs(data.jobs);
    }).catch(err => setError(err.message)).finally(() => setLoading(false));
  }, []);

  const filtered = jobs.filter(job => [job.title, job.category, job.location, job.employerName].join(" ").toLowerCase().includes(query.toLowerCase()));
  return (
    <main className="shell" style={{ paddingTop: 35, paddingBottom: 70 }}>
      <Link className="brand" href="/">WORK<span>LIN</span></Link>
      <section style={{ padding: "45px 0 25px" }}>
        <span className="job-type">OPPORTUNITIES · AMAHIRWE</span>
        <h1 style={{ fontSize: 42, letterSpacing: -2, margin: "17px 0 8px" }}>Find work that fits you.</h1>
        <p style={{ color: "var(--muted)" }}>Shaka akazi kagukwiye. Explore opportunities from WORKLIN employers.</p>
        <div style={{ display: "flex", gap: 9, maxWidth: 560 }}>
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search jobs, skills or location..." style={{ flex: 1, minWidth: 0, border: "1px solid var(--line)", borderRadius: 9, padding: 13 }} />
          <button className="btn btn-dark" aria-label="Search"><Search size={17}/></button>
        </div>
      </section>
      {notice && <p role="status" style={{ color: "var(--green)" }}>{notice}</p>}
      {loading && <p>Loading jobs...</p>}
      {error && <p role="alert" style={{ color: "#b42318" }}>{error}</p>}
      {!loading && !error && filtered.length === 0 && <article className="job-card"><h3>No published jobs yet</h3><p>Akazi kazashyirwa hano abakoresha nibatangira kugatangaza.</p></article>}
      <div className="jobs">{filtered.map(job => <article className="job-card" key={job.id}>
        <span className="job-type">{job.featured?"FEATURED · ":""}{job.jobType}</span><h3>{job.title}</h3><p>{job.employerName} · {job.category}</p><p>{job.description}</p>{job.requirements&&<small style={{color:"var(--muted)"}}>Requirements: {job.requirements}</small>}{(job.workingDays||job.hoursPerDay||job.duration)&&<small style={{color:"var(--muted)",marginTop:7}}>Schedule: {job.workingDays||"Flexible"} · {job.hoursPerDay?job.hoursPerDay+" hrs/day":""} · {job.duration||""}</small>}
        <div className="job-meta"><span><MapPin size={12} style={{ verticalAlign: "middle", marginRight: 3 }}/>{job.location}</span><strong className="pay">{job.payRate.toLocaleString()} RWF / {job.payPeriod}</strong></div>
        <small style={{ color: "var(--muted)", marginTop: 10 }}>{job.openings} opening(s)</small>
        {(!signedIn || role === "worker") && <button className="btn btn-green" style={{ marginTop: 14 }} onClick={() => apply(job.id)}>Apply / Saba akazi</button>}
      </article>)}</div>
      <p style={{ marginTop: 25, fontSize: 13, color: "var(--muted)" }}>Employer? <Link href="/jobs/new" style={{ color: "var(--green)", fontWeight: 700 }}>Post a job / Tangaza akazi</Link></p>
    </main>
  );
}
