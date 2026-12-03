import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { isCandidate, isRecruiter } from '../../utils/roleCheck';
import { BriefcaseBusiness, Menu, X, Sparkles, LogOut } from 'lucide-react';

const linkClass = ({ isActive }) =>
  `rounded-xl border px-3.5 py-2 text-[13px] font-semibold transition-all ${
    isActive ? 'nav-link-active' : 'border-transparent bg-slate-100/70 text-slate-500 hover:border-slate-600 hover:bg-slate-800 hover:text-white'
  }`;
const mobileLinkClass = ({ isActive }) =>
  `block mx-3 my-1 rounded-xl px-4 py-3 text-sm font-semibold border border-transparent ${
    isActive ? 'text-blue-100 bg-blue-950/60 border-blue-800' : 'text-slate-300 bg-slate-900/50'
  }`;

export default function Navbar() {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/login');
  };
  const candidateLinks = [
    { to: '/candidate', label: 'Overview', end: true },
    { to: '/candidate/jobs', label: 'Find jobs' },
    { to: '/candidate/network', label: 'Network' },
    { to: '/candidate/profile', label: 'My profile' },
    { to: '/candidate/career-tools', label: 'Career tools' },
    { to: '/candidate/github-analysis', label: 'GitHub AI' },
    { to: '/candidate/mock-interview', label: 'Mock interview' },
    { to: '/candidate/messages', label: 'Messages' },
  ];
  const recruiterLinks = [
    { to: '/recruiter', label: 'Overview', end: true },
    { to: '/recruiter/jobs', label: 'Jobs' },
    { to: '/recruiter/network', label: 'Network' },
    { to: '/recruiter/analytics', label: 'Analytics' },
    { to: '/recruiter/messages', label: 'Messages' },
  ];
  const links = isCandidate(role) ? candidateLinks : isRecruiter(role) ? recruiterLinks : [];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto h-[72px] px-4 sm:px-6 flex items-center justify-between gap-4">
        <Link to={user ? (isCandidate(role) ? '/candidate' : isRecruiter(role) ? '/recruiter' : '/') : '/'} onClick={() => setMenuOpen(false)} className="flex items-center gap-2.5 shrink-0">
          <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#416ee4] to-[#2449b5] text-white grid place-items-center shadow-md shadow-blue-200">
            <BriefcaseBusiness size={19} strokeWidth={2.4} />
          </span>
          <span className="font-display font-extrabold text-[20px] tracking-tight text-slate-900">Smart<span className="text-brand-600">Hire</span></span>
        </Link>
        {user && <nav className="hidden lg:flex items-center gap-1">{links.map(l => <NavLink key={l.to} to={l.to} end={l.end} className={linkClass}>{l.label}</NavLink>)}</nav>}
        <div className="flex items-center gap-3">
          {user ? <>
            <span className="hidden sm:flex items-center gap-2 rounded-full bg-slate-50 border border-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600 capitalize">
              <span className="w-2 h-2 rounded-full bg-emerald-500" /> {role}
            </span>
            <button onClick={handleLogout} className="hidden md:inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-rose-600 transition"><LogOut size={16}/> Logout</button>
            <button onClick={() => setMenuOpen(v => !v)} aria-label="Toggle menu" className="lg:hidden w-10 h-10 rounded-xl border border-slate-200 grid place-items-center text-slate-700">
              {menuOpen ? <X size={19}/> : <Menu size={19}/>}
            </button>
          </> : <>
            <Link to="/login" className="text-sm font-semibold text-slate-600 hover:text-brand-700">Log in</Link>
            <Link to="/register" className="btn-primary text-sm !py-2.5">Get started <Sparkles size={15}/></Link>
          </>}
        </div>
      </div>
      {user && menuOpen && <div className="lg:hidden border-t border-slate-100 bg-white shadow-lg">
        {links.map(l => <NavLink key={l.to} to={l.to} end={l.end} onClick={() => setMenuOpen(false)} className={mobileLinkClass}>{l.label}</NavLink>)}
        <button onClick={handleLogout} className="w-full text-left px-5 py-3.5 text-sm font-semibold text-rose-600">Logout</button>
      </div>}
    </header>
  );
}
