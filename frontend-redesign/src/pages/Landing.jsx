import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, BrainCircuit, FileCheck2, MessageSquareText, CheckCircle2, Users, TrendingUp, ShieldCheck } from 'lucide-react';

const features = [
  { icon: BrainCircuit, title: 'Meaningful AI matching', text: 'Go beyond keyword overlap. Surface opportunities based on the skills and experience behind a profile.' },
  { icon: FileCheck2, title: 'Career tools that guide', text: 'Get practical resume feedback, skill-gap insights and a clearer path to your next role.' },
  { icon: MessageSquareText, title: 'One connected workspace', text: 'Keep applications, recruiter conversations and interview preparation in one place.' },
];
const steps = ['Build a profile that reflects your strengths', 'Discover roles aligned with your experience', 'Track applications and prepare with confidence'];

export default function Landing() {
  return (
    <div className="overflow-hidden">
      <section className="relative">
        <div className="absolute inset-0 soft-panel"/>
        <div className="absolute -top-28 -right-20 w-[460px] h-[460px] rounded-full bg-blue-200/30 blur-3xl"/>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-16 sm:pt-24 pb-20 sm:pb-28 grid lg:grid-cols-[1.08fr_.92fr] gap-14 items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/80 px-3.5 py-2 text-xs font-bold tracking-wide text-brand-700 shadow-sm"><Sparkles size={14}/> A smarter way to find the right fit</span>
            <h1 className="mt-7 max-w-2xl text-[42px] leading-[1.08] sm:text-[60px] font-extrabold text-slate-950">The right talent.<br/><span className="text-brand-600">The right opportunity.</span></h1>
            <p className="mt-6 max-w-xl text-base sm:text-lg leading-8 text-slate-600">SmartHire brings candidates and recruiters together with AI-powered matching, useful career insights and a simpler hiring journey.</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link to="/register" className="btn-primary !px-6 !py-3.5">Get started for free <ArrowRight size={17}/></Link>
              <Link to="/login" className="btn-secondary !px-6 !py-3.5">Explore your workspace</Link>
            </div>
            <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-xs font-semibold text-slate-500">
              {['Candidate and recruiter workspaces','AI-assisted career tools','Simple application tracking'].map(x=><span key={x} className="flex items-center gap-2"><CheckCircle2 size={15} className="text-emerald-500"/>{x}</span>)}
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-[510px]">
            <div className="absolute -inset-5 rounded-[34px] bg-gradient-to-br from-blue-200/60 via-indigo-100/50 to-violet-100/60 blur-xl"/>
            <div className="relative rounded-[28px] border border-white bg-white p-5 sm:p-6 shadow-[0_30px_90px_rgba(40,67,130,.17)]">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div><p className="text-xs font-bold uppercase tracking-wider text-slate-400">Your opportunity feed</p><p className="mt-1 font-display text-lg font-extrabold text-slate-900">Top job matches</p></div>
                <span className="rounded-xl bg-brand-50 p-2.5 text-brand-700"><BrainCircuit size={21}/></span>
              </div>
              <div className="mt-5 rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 to-indigo-50 p-4">
                <div className="flex justify-between gap-3"><div><p className="font-bold text-slate-900">Frontend Developer</p><p className="mt-1 text-xs text-slate-500">Northstar Digital · Full-time</p></div><span className="text-right text-xl font-extrabold text-brand-700">94%<small className="block text-[10px] font-semibold text-slate-400">MATCH</small></span></div>
                <div className="mt-4 h-2 rounded-full bg-white"><div className="h-2 w-[94%] rounded-full bg-gradient-to-r from-brand-500 to-indigo-400"/></div>
                <div className="mt-3 flex flex-wrap gap-1.5">{['React','TypeScript','UI Design'].map(s=><span key={s} className="rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-slate-600">{s}</span>)}</div>
              </div>
              <div className="mt-3 space-y-3">
                {[['Product UI Engineer','BrightLabs','88%'],['Web Developer','Orbit Systems','82%']].map(([role,company,score])=><div key={role} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-slate-100 text-sm font-extrabold text-slate-500">{company[0]}</div><div className="min-w-0 flex-1"><p className="truncate text-sm font-bold text-slate-800">{role}</p><p className="text-xs text-slate-400">{company}</p></div><span className="text-sm font-extrabold text-emerald-600">{score}</span></div>)}
              </div>
              <div className="mt-5 flex items-center gap-3 rounded-xl bg-slate-950 p-4 text-white"><div className="rounded-lg bg-white/10 p-2"><Sparkles size={17}/></div><div><p className="text-xs font-bold">Your next move starts here</p><p className="mt-0.5 text-[11px] text-slate-300">Explore roles that fit your skills and goals.</p></div></div>
            </div>
            <div className="absolute -left-7 top-20 hidden sm:flex items-center gap-2 rounded-xl border border-slate-100 bg-white px-3 py-2.5 shadow-lg"><span className="rounded-lg bg-emerald-50 p-2 text-emerald-600"><TrendingUp size={16}/></span><span className="text-xs font-bold text-slate-700">Skills-first matching</span></div>
            <div className="absolute -right-5 bottom-12 hidden sm:flex items-center gap-2 rounded-xl border border-slate-100 bg-white px-3 py-2.5 shadow-lg"><span className="rounded-lg bg-violet-50 p-2 text-violet-600"><ShieldCheck size={16}/></span><span className="text-xs font-bold text-slate-700">Your journey, organized</span></div>
          </div>
        </div>
      </section>
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <div className="mx-auto max-w-2xl text-center"><span className="tag">Built for better decisions</span><h2 className="mt-4 text-3xl sm:text-4xl font-extrabold text-slate-900">Everything you need to move forward</h2><p className="mt-4 text-slate-500 leading-7">A focused set of tools that makes discovering, evaluating and managing opportunities feel effortless.</p></div>
        <div className="mt-11 grid md:grid-cols-3 gap-5">{features.map(({icon:Icon,title,text},i)=><article key={title} className="card !p-7"><div className={`grid h-12 w-12 place-items-center rounded-2xl ${['bg-blue-50 text-blue-700','bg-violet-50 text-violet-700','bg-emerald-50 text-emerald-700'][i]}`}><Icon size={22}/></div><h3 className="mt-5 text-lg font-extrabold text-slate-900">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-500">{text}</p></article>)}</div>
      </section>
      <section className="bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20 grid md:grid-cols-[.8fr_1.2fr] gap-12 items-center">
          <div><span className="text-xs font-bold uppercase tracking-[.18em] text-blue-300">A clearer process</span><h2 className="mt-4 text-3xl sm:text-4xl font-extrabold text-white">Less searching.<br/>More forward motion.</h2><p className="mt-4 text-sm leading-7 text-slate-400">From your first profile update to your next interview, keep each step moving in one connected place.</p><Link to="/register" className="mt-7 inline-flex items-center gap-2 font-bold text-blue-300 hover:text-white">Start your journey <ArrowRight size={16}/></Link></div>
          <div className="space-y-3">{steps.map((s,i)=><div key={s} className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[.04] p-4 sm:p-5"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-500/20 text-sm font-extrabold text-blue-200">0{i+1}</span><p className="text-sm sm:text-base font-semibold text-slate-100">{s}</p></div>)}</div>
        </div>
      </section>
      <footer className="border-t border-slate-200 bg-white"><div className="max-w-7xl mx-auto px-4 sm:px-6 py-7 flex flex-col sm:flex-row items-center justify-between gap-3"><p className="font-display font-extrabold text-slate-900">Smart<span className="text-brand-600">Hire</span></p><p className="text-xs text-slate-400">Make your next move a smarter one.</p><div className="flex gap-4 text-xs font-semibold text-slate-500"><Link to="/login" className="button-link">Log in</Link><Link to="/register" className="button-link">Create account</Link></div></div></footer>
    </div>
  );
}
