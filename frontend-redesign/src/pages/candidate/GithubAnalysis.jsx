import { useState } from 'react';
import toast from 'react-hot-toast';
import { analyzeGithubProfile } from '../../api/github.api';
import Loader from '../../components/common/Loader';

export default function GithubAnalysis() {
  const [username, setUsername] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setLoading(true); setResult(null);
    try { const { data } = await analyzeGithubProfile(username); setResult(data.data); }
    catch (err) { toast.error(err.response?.data?.message || 'GitHub analysis failed'); }
    finally { setLoading(false); }
  };
  const analysis = result?.analysis;
  return <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-5">
    <div><h1 className="font-display font-bold text-3xl text-ink">GitHub Portfolio Analysis</h1>
    <p className="text-slate-500 mt-1">Analyze public repositories and receive AI feedback grounded in repository evidence.</p></div>
    <form onSubmit={submit} className="card flex gap-3 flex-wrap">
      <input value={username} onChange={e=>setUsername(e.target.value)} placeholder="GitHub username" required className="input flex-1 min-w-0" />
      <button disabled={loading} className="btn-primary">{loading ? 'Analyzing…' : 'Analyze profile'}</button>
    </form>
    {loading && <Loader label="Reviewing public repositories…" />}
    {result && <div className="space-y-4">
      <div className="card"><div className="flex justify-between gap-3"><h2 className="font-semibold text-lg">{result.username}</h2><a className="text-brand-600 underline" href={result.profileUrl} target="_blank" rel="noreferrer">Open GitHub</a></div><p className="text-sm text-slate-500">{result.repositoryCountAnalyzed} repositories analyzed</p><p className="mt-3">{analysis?.overallSummary}</p></div>
      {['strengths','improvementAreas'].map(key=><div className="card" key={key}><h3 className="font-semibold mb-2">{key==='strengths'?'Strengths found':'Improvement areas'}</h3><ul className="list-disc pl-5 space-y-1 text-sm">{(analysis?.[key]||[]).map((v,i)=><li key={i}>{typeof v==='string'?v:JSON.stringify(v)}</li>)}</ul></div>)}
      <div className="card"><h3 className="font-semibold mb-2">Demonstrated skills and evidence</h3>{(analysis?.demonstratedSkills||[]).map((v,i)=><div className="border-b py-2 text-sm" key={i}><b>{v.skill}</b> — {v.evidence} <span className="text-slate-500">({v.confidence})</span></div>)}</div>
      <p className="text-xs text-slate-500">This is portfolio feedback, not a hiring score. GitHub activity alone cannot establish a candidate’s competence or contribution to every repository.</p>
    </div>}
  </div>;
}
