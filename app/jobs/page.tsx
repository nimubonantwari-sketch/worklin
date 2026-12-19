"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MapPin, Search } from "lucide-react";

type Job = { id: string; title: string; category: string; description: string; location: string; jobType: string; payRate: number; payPeriod: string; openings: number; employerName: string };

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
      {loading && <p>Loading jobs...</p>}
      {error && <p role="alert" style={{ color: "#b42318" }}>{error}</p>}
      {!loading && !error && filtered.length === 0 && <article className="job-card"><h3>No published jobs yet</h3><p>Akazi kazashyirwa hano abakoresha nibatangira kugatangaza.</p></article>}
      <div className="jobs">{filtered.map(job => <article className="job-card" key={job.id}>
        <span className="job-type">{job.jobType}</span><h3>{job.title}</h3><p>{job.employerName} · {job.category}</p><p>{job.description}</p>
        <div className="job-meta"><span><MapPin size={12} style={{ verticalAlign: "middle", marginRight: 3 }}/>{job.location}</span><strong className="pay">{job.payRate.toLocaleString()} RWF / {job.payPeriod}</strong></div>
        <small style={{ color: "var(--muted)", marginTop: 10 }}>{job.openings} opening(s)</small>
      </article>)}</div>
      <p style={{ marginTop: 25, fontSize: 13, color: "var(--muted)" }}>Employer? <Link href="/jobs/new" style={{ color: "var(--green)", fontWeight: 700 }}>Post a job / Tangaza akazi</Link></p>
    </main>
  );
}
