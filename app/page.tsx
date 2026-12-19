"use client";

import { useMemo, useState } from "react";
import { ArrowRight, MapPin, BriefcaseBusiness, Clock3, Users, ShieldCheck, Languages } from "lucide-react";

type Language = "en" | "rw";
const copy = {
  en: {
    navJobs: "Find work", navHow: "How it works", signIn: "Sign in", join: "Get started",
    eyebrow: "RWANDA'S WORK & OPPORTUNITY NETWORK", titleA: "Your next", titleB: "opportunity", titleC: "starts here.",
    intro: "Connect with trusted employers and skilled workers. Find flexible work, hire with confidence, and make every hour count.",
    worker: "I'm looking for work", employer: "I want to hire", trust: "Built for Rwanda. Ready for Africa.",
    jobsTitle: "Explore opportunities", jobsSub: "A sample of the roles you can discover on WORKLIN.",
    all: "All jobs", full: "Full-time", part: "Part-time", casual: "Casual", online: "Online",
    howTitle: "Work should work for everyone.", howSub: "A simple, transparent way to connect people with the opportunities they need.",
    step1: "Create your profile", step1d: "Show your skills or tell us who you need.", step2: "Find your match", step2d: "Explore jobs or discover reliable workers.", step3: "Track every hour", step3d: "Record work time and review earnings.", step4: "Get paid", step4d: "Prepare for Mobile Money and bank payments.",
    ctaTitle: "Ready to make your next move?", ctaSub: "Join the WORKLIN community.", ctaButton: "Create an account",
    footer: "WORK ANYTIME. EARN EVERY HOUR.", browse: "Browse jobs"
  },
  rw: {
    navJobs: "Shaka akazi", navHow: "Uko bikora", signIn: "Injira", join: "Tangira",
    eyebrow: "URUBUGA RW'AKAZI N'AMAHIRWE MU RWANDA", titleA: "Amahirwe yawe", titleB: "y'akazi", titleC: "atangirira hano.",
    intro: "Huza n'abatanga akazi bizewe n'abakozi bafite ubumenyi. Shaka akazi kagukwiye, shaka abakozi wizeye, kandi buri saha igire agaciro.",
    worker: "Ndashaka akazi", employer: "Ndashaka abakozi", trust: "Yubakiwe u Rwanda. Yiteguye Afurika.",
    jobsTitle: "Reba amahirwe y'akazi", jobsSub: "Ingero z'imirimo ushobora kuzasanga kuri WORKLIN.",
    all: "Akazi kose", full: "Igihe cyose", part: "Igice cy'umunsi", casual: "Gahunda", online: "Kuri internet",
    howTitle: "Akazi kagirira buri wese akamaro.", howSub: "Uburyo bworoshye kandi buboneye bwo guhuza abantu n'amahirwe bakeneye.",
    step1: "Fungura konti", step1d: "Erekana ubumenyi bwawe cyangwa abo ukeneye.", step2: "Shaka igikubereye", step2d: "Reba akazi cyangwa abakozi bizewe.", step3: "Bara amasaha", step3d: "Andika igihe wakoze kandi urebe ibyo winjije.", step4: "Akira amafaranga", step4d: "Tegura kwishyurwa kuri Mobile Money cyangwa banki.",
    ctaTitle: "Witeguye gutera indi ntambwe?", ctaSub: "Ifatanye n'umuryango wa WORKLIN.", ctaButton: "Fungura konti",
    footer: "KORA IGIHE CYOSE. WINJIZE BURI SAHA.", browse: "Reba akazi"
  }
};
const jobs = [
  {id:1,title:"Customer support assistant",company:"Kigali Services",place:"Kigali",type:"Part-time",pay:"RWF 2,500 / hr",tag:"Part-time"},
  {id:2,title:"Shop attendant",company:"Local retail partner",place:"Remera, Kigali",type:"Full-time",pay:"RWF 180,000 / mo",tag:"Full-time"},
  {id:3,title:"Delivery rider",company:"City Logistics",place:"Kigali",type:"Casual",pay:"RWF 3,000 / hr",tag:"Casual"},
  {id:4,title:"Virtual assistant",company:"Remote opportunity",place:"Online",type:"Online",pay:"RWF 4,000 / hr",tag:"Online"},
  {id:5,title:"Event support crew",company:"Events Rwanda",place:"Kigali",type:"Casual",pay:"RWF 20,000 / day",tag:"Casual"},
  {id:6,title:"Office administrator",company:"Business partner",place:"Kigali",type:"Full-time",pay:"RWF 350,000 / mo",tag:"Full-time"}
];

export default function Home() {
  const [language,setLanguage] = useState<Language>("en");
  const [filter,setFilter] = useState("All jobs");
  const t = copy[language];
  const filters = [t.all,t.full,t.part,t.casual,t.online];
  const visible = useMemo(() => jobs.filter(j => filter===t.all || j.type === ({[t.full]:"Full-time",[t.part]:"Part-time",[t.casual]:"Casual",[t.online]:"Online"} as Record<string,string>)[filter]),[filter,t]);
  return (
    <>
      <header className="topbar"><div className="shell" style={{display:"flex",alignItems:"center",justifyContent:"space-between",width:"100%"}}>
        <a className="brand" href="#">WORK<span>LIN</span></a>
        <nav className="navlinks"><a href="#jobs">{t.navJobs}</a><a href="#how">{t.navHow}</a></nav>
        <div className="nav-actions"><button className="btn btn-light" onClick={()=>setLanguage(language==="en"?"rw":"en")} aria-label="Change language"><Languages size={15} style={{verticalAlign:"middle",marginRight:6}}/>{language==="en"?"RW":"EN"}</button><a className="btn btn-light" href="#join">{t.signIn}</a><a className="btn btn-dark" href="#join">{t.join}</a></div>
      </div></header>
      <main className="shell">
        <section className="hero">
          <div><div className="eyebrow"><span className="dot"/>{t.eyebrow}</div>
            <h1>{t.titleA}<br/><em>{t.titleB}</em><br/>{t.titleC}</h1>
            <p className="hero-copy">{t.intro}</p>
            <div className="hero-ctas"><a className="btn btn-green" href="#join">{t.worker} <ArrowRight size={16} style={{verticalAlign:"middle",marginLeft:7}}/></a><a className="btn btn-light" href="#join">{t.employer}</a></div>
            <div className="trust"><ShieldCheck size={14} style={{verticalAlign:"middle",marginRight:6}}/>{t.trust}</div>
          </div>
          <div className="hero-panel"><div className="panel-head"><span>✳ WORKLIN {language==="rw"?"AMAHIRWE":"OPPORTUNITIES"}</span><span className="live">● LIVE PREVIEW</span></div>
            <div className="job-mini"><div><h3>Housekeeping assistant</h3><p><MapPin size={11} style={{verticalAlign:"middle"}}/> Kigali · Flexible</p></div><span className="pay">2,800 RWF/hr</span></div>
            <div className="job-mini"><div><h3>Restaurant service crew</h3><p><MapPin size={11} style={{verticalAlign:"middle"}}/> Kimihurura · Part-time</p></div><span className="pay">2,500 RWF/hr</span></div>
            <div className="job-mini"><div><h3>Online data assistant</h3><p><MapPin size={11} style={{verticalAlign:"middle"}}/> Remote · Online</p></div><span className="pay">3,500 RWF/hr</span></div>
            <div className="panel-foot"><Users size={13} style={{verticalAlign:"middle",marginRight:5}}/> {language==="rw"?"Abakozi n'abakoresha bahurira hamwe.":"Workers and employers, in one place."}</div>
          </div>
        </section>
        <section className="section" id="jobs"><div className="section-head"><div><h2>{t.jobsTitle}</h2><p>{t.jobsSub}</p></div><a href="#join" className="btn btn-light">{t.browse} <ArrowRight size={14} style={{verticalAlign:"middle"}}/></a></div>
          <div className="filters">{filters.map(f=><button key={f} onClick={()=>setFilter(f)} className={"chip "+(filter===f?"active":"")}>{f}</button>)}</div>
          <div className="jobs">{visible.map(job=><article className="job-card" key={job.id}><span className="job-type">{job.type}</span><h3>{job.title}</h3><p>{job.company}</p><div className="job-meta"><span><MapPin size={12} style={{verticalAlign:"middle",marginRight:3}}/>{job.place}</span><strong className="pay">{job.pay}</strong></div></article>)}</div>
        </section>
        <section className="section" id="how"><div className="how"><div><div className="eyebrow" style={{background:"transparent",borderColor:"#405048",color:"#d9f36a"}}><Clock3 size={13}/> WORK. TRACK. EARN.</div><h2 style={{marginTop:18}}>{t.howTitle}</h2><p>{t.howSub}</p></div><div className="steps"><div className="step"><b>01</b><h3>{t.step1}</h3><span>{t.step1d}</span></div><div className="step"><b>02</b><h3>{t.step2}</h3><span>{t.step2d}</span></div><div className="step"><b>03</b><h3>{t.step3}</h3><span>{t.step3d}</span></div><div className="step"><b>04</b><h3>{t.step4}</h3><span>{t.step4d}</span></div></div></div></section>
        <section className="cta" id="join"><div><h2>{t.ctaTitle}</h2><p>{t.ctaSub}</p></div><a href="mailto:hello@worklin.rw" className="btn btn-dark">{t.ctaButton} <ArrowRight size={15} style={{verticalAlign:"middle",marginLeft:6}}/></a></section>
      </main>
      <footer className="shell footer"><a className="brand" href="#">WORK<span>LIN</span></a><span>{t.footer}</span><span>© {new Date().getFullYear()} WORKLIN</span></footer>
    </>
  );
}