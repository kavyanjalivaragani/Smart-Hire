import { useEffect, useState } from 'react';
import { getRecruiterAnalytics } from '../../api/analytics.api';
import Loader from '../../components/common/Loader';

const FUNNEL_ORDER = [
  'applied',
  'shortlisted',
  'interview_scheduled',
  'interviewed',
  'offered',
  'hired',
  'rejected',
];

export default function Analytics() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await getRecruiterAnalytics();
      setStats(data.data);
      setLoading(false);
    })();
  }, []);

  if (loading) return <Loader />;
  if (!stats) return null;

  const maxCount = Math.max(1, ...Object.values(stats.funnel));

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="font-display font-bold text-3xl text-ink mb-6">Analytics</h1>

      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="card text-center">
          <p className="text-2xl font-display font-bold text-brand-600">{stats.totalJobs}</p>
          <p className="text-xs text-slate-500 mt-1">Jobs Posted</p>
        </div>
        <div className="card text-center">
          <p className="text-2xl font-display font-bold text-brand-600">
            {stats.totalApplications}
          </p>
          <p className="text-xs text-slate-500 mt-1">Applications</p>
        </div>
        <div className="card text-center">
          <p className="text-2xl font-display font-bold text-brand-600">
            {stats.avgMatchScore}%
          </p>
          <p className="text-xs text-slate-500 mt-1">Avg Match Score</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4 mb-6">
        <div className="card"><h2 className="font-display font-semibold text-ink mb-4">Applicant Experience</h2>
          {Object.entries(stats.candidateInsights?.experienceBands || {}).map(([label,count]) => <div key={label} className="mb-3">
            <div className="flex justify-between text-xs mb-1"><span>{label}</span><b>{count}</b></div><div className="h-2 rounded bg-slate-100 overflow-hidden"><div className="h-full bg-brand-500" style={{width:`${stats.totalApplications ? count / stats.totalApplications * 100 : 0}%`}} /></div>
          </div>)}
        </div>
        <div className="card"><h2 className="font-display font-semibold text-ink mb-4">Match Score Distribution</h2>
          {Object.entries(stats.candidateInsights?.matchScoreBands || {}).map(([label,count]) => <div key={label} className="mb-3">
            <div className="flex justify-between text-xs mb-1"><span>{label}%</span><b>{count}</b></div><div className="h-2 rounded bg-slate-100 overflow-hidden"><div className="h-full bg-indigo-500" style={{width:`${stats.totalApplications ? count / stats.totalApplications * 100 : 0}%`}} /></div>
          </div>)}
        </div>
      </div>
      <div className="card mb-6"><h2 className="font-display font-semibold text-ink mb-4">Most Common Applicant Skills</h2>
        <div className="grid sm:grid-cols-2 gap-3">{(stats.candidateInsights?.topSkills || []).map(item=><div key={item.skill} className="flex items-center justify-between text-sm border-b border-slate-100 pb-2"><span>{item.skill}</span><b>{item.count}</b></div>)}</div>
      </div>
      <div className="card mb-6"><h2 className="font-display font-semibold text-ink mb-4">Applicant Profiles</h2>
        <div className="space-y-3">{(stats.candidateInsights?.applicants || []).map(candidate=><div key={candidate.candidateId} className="border border-slate-200 rounded-lg p-3">
          <div className="flex justify-between flex-wrap gap-2"><div><b>{candidate.name}</b><p className="text-xs text-slate-500">{candidate.email} · {candidate.yearsOfExperience} years experience</p></div><span className="text-sm font-semibold text-brand-700">Best match: {candidate.bestMatchScore}%</span></div>
          <p className="text-sm mt-2">{candidate.careerGoal || 'Career goal not provided'}</p><p className="text-xs text-slate-600 mt-1">Skills: {(candidate.skills || []).join(', ') || 'Not provided'}</p>
        </div>)}</div>
      </div>

      <div className="card">
        <h2 className="font-display font-semibold text-ink mb-4">Hiring Funnel</h2>
        <div className="space-y-3">
          {FUNNEL_ORDER.map((stage) => (
            <div key={stage} className="flex items-center gap-3">
              <span className="w-32 text-xs text-slate-500 capitalize shrink-0">
                {stage.replace('_', ' ')}
              </span>
              <div className="flex-1 bg-slate-100 rounded-full h-3 overflow-hidden">
                <div
                  className="bg-brand-500 h-full rounded-full"
                  style={{ width: `${(stats.funnel[stage] / maxCount) * 100}%` }}
                />
              </div>
              <span className="text-xs text-slate-600 w-6 text-right">
                {stats.funnel[stage]}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
