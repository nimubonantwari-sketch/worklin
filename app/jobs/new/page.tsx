"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function NewJobPage() {
  const router = useRouter();
  const [form, setForm] = useState({ title: "", category: "", description: "", location: "Kigali, Rwanda", jobType: "Part-time", payRate: "2500", payPeriod: "hour", openings: "1", startDate: "", requirements: "", workingDays: "", hoursPerDay: "8", duration: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  function update(key: keyof typeof form, value: string) { setForm(current => ({ ...current, [key]: value })); }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setLoading(true);
    try {
      const response = await fetch("/api/jobs", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, payRate: Number(form.payRate), openings: Number(form.openings), hoursPerDay: Number(form.hoursPerDay) }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not publish this job.");
      router.push("/jobs");
    } catch (err) { setError(err instanceof Error ? err.message : "Could not publish this job."); }
    finally { setLoading(false); }
  }

  return <main className="shell" style={{ maxWidth: 700, paddingTop: 35, paddingBottom: 70 }}>
    <Link className="brand" href="/">WORK<span>LIN</span></Link>
    <section style={{ padding: "40px 0 20px" }}><span className="job-type">EMPLOYER · UMUKORESHA</span><h1 style={{ fontSize: 38, letterSpacing: -2, margin: "15px 0 7px" }}>Post an opportunity</h1><p style={{ color: "var(--muted)" }}>Sobanura akazi ushaka gutanga kugira ngo ugere ku bakozi bakwiye.</p></section>
    <form className="job-card" onSubmit={submit} style={{ gap: 14 }}>
      {field("Job title / Izina ry'akazi", <input required minLength={3} value={form.title} onChange={e => update("title", e.target.value)} style={inputStyle}/> )}
      {field("Category / Icyiciro", <input required value={form.category} onChange={e => update("category", e.target.value)} placeholder="Hospitality, construction, IT..." style={inputStyle}/> )}
      {field("Description / Ibisobanuro", <textarea required minLength={20} rows={5} value={form.description} onChange={e => update("description", e.target.value)} style={inputStyle}/> )}
      {field("Location / Aho akazi kazakorerwa", <input required value={form.location} onChange={e => update("location", e.target.value)} style={inputStyle}/> )}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        {field("Job type / Ubwoko", <select value={form.jobType} onChange={e => update("jobType", e.target.value)} style={inputStyle}>{["Temporary","Part-time","Full-time","Casual","Skilled","Unskilled","Online"].map(x=><option key={x}>{x}</option>)}</select>)}
        {field("Openings / Abakozi", <input required type="number" min="1" value={form.openings} onChange={e => update("openings", e.target.value)} style={inputStyle}/>)}
        {field("Pay amount / Igiciro (RWF)", <input required type="number" min="1" value={form.payRate} onChange={e => update("payRate", e.target.value)} style={inputStyle}/>)}
        {field("Pay period / Igihe", <select value={form.payPeriod} onChange={e => update("payPeriod", e.target.value)} style={inputStyle}><option value="hour">Per hour / Isaha</option><option value="day">Per day / Umunsi</option><option value="month">Per month / Ukwezi</option><option value="project">Per project / Umushinga</option></select>)}
      </div>
      {field("Required skills and qualifications / Ibisabwa", <textarea rows={3} value={form.requirements} onChange={e => update("requirements", e.target.value)} placeholder="Skills, certificates, experience..." style={inputStyle}/>)}
      {field("Working days / Iminsi y’akazi", <input value={form.workingDays} onChange={e => update("workingDays", e.target.value)} placeholder="Monday to Friday" style={inputStyle}/>)}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>{field("Hours per day / Amasaha ku munsi", <input type="number" min="0.5" max="24" step="0.5" value={form.hoursPerDay} onChange={e => update("hoursPerDay", e.target.value)} style={inputStyle}/>)}{field("Expected duration / Igihe akazi kazamara", <input value={form.duration} onChange={e => update("duration", e.target.value)} placeholder="3 weeks, 6 months..." style={inputStyle}/>)}</div>
      {field("Start date / Itariki yo gutangira", <input type="date" value={form.startDate} onChange={e => update("startDate", e.target.value)} style={inputStyle}/>)}
      {error && <p role="alert" style={{ color: "#b42318", fontSize: 13 }}>{error}</p>}
      <button className="btn btn-dark" disabled={loading} type="submit">{loading ? "Publishing..." : "Publish job / Tangaza akazi"}</button>
    </form>
  </main>;
}

function field(label: string, control: React.ReactNode) { return <label style={{ display: "grid", gap: 6, fontSize: 13, fontWeight: 700 }}>{label}{control}</label>; }
const inputStyle = { width: "100%", border: "1px solid var(--line)", borderRadius: 9, padding: "11px 12px", background: "#fff", font: "inherit" };
