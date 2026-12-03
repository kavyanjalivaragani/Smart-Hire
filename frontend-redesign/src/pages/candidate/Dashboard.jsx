import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { useMatches } from '../../hooks/useMatches';
import { applyToJob, getMyApplications, getMyInterviews } from '../../api/application.api';
import MatchCard from '../../components/candidate/MatchCard';
import ApplicationCard from '../../components/candidate/ApplicationCard';
import InterviewCard from '../../components/candidate/InterviewCard';
import Loader from '../../components/common/Loader';
import { myInterviews } from '../../modules/interview/interview.api';

const TABS = ['Matches', 'Applications', 'Interviews'];

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('Matches');
  const { matches, loading: matchesLoading, error: matchesError, refetch } = useMatches();
  const [applications, setApplications] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [aiInterviews, setAiInterviews] = useState([]);
  const [loadingSecondary, setLoadingSecondary] = useState(true);
  const [applyingId, setApplyingId] = useState(null);

  const loadSecondary = async () => {
    setLoadingSecondary(true);
    const [appsResult, interviewsResult, aiResult] = await Promise.allSettled([
      getMyApplications(),
      getMyInterviews(),
      myInterviews(),
    ]);
    if (appsResult.status === 'fulfilled') setApplications(appsResult.value.data.data);
    if (interviewsResult.status === 'fulfilled') setInterviews(interviewsResult.value.data.data);
    if (aiResult.status === 'fulfilled') setAiInterviews(aiResult.value.data.data || []);
    setLoadingSecondary(false);
  };

  useEffect(() => {
    loadSecondary();
  }, []);

  const handleApply = async (match) => {
    setApplyingId(match._id);
    try {
      await applyToJob(match._id);
      toast.success('Application submitted');
      refetch();
      loadSecondary();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to apply');
    } finally {
      setApplyingId(null);
    }
  };

  return (
    <div className="page-shell">
      <div className="flex items-center justify-between flex-wrap gap-4 mb-6">
        <div>
          <h1 className="page-title">Your dashboard</h1>
          <p className="page-subtitle">
            Jobs matched to your skills and your application statuses
          </p>
        </div>
        <Link to="/candidate/profile" className="btn-secondary">
          Update Profile
        </Link>
      </div>

      <div className="inline-flex flex-wrap gap-1.5 bg-white border border-slate-200 rounded-xl p-1.5 shadow-sm mb-7">
        {TABS.map((tab) => {
          const count =
            tab === 'Matches'
              ? matches.length
              : tab === 'Applications'
                ? applications.length
                : interviews.length + aiInterviews.filter((i) => i.mode === 'screening').length;
          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                activeTab === tab ? 'bg-brand-600 shadow-sm text-white' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {tab} ({count})
            </button>
          );
        })}
      </div>

      {activeTab === 'Matches' &&
        (matchesLoading ? (
          <Loader label="Finding your best matches..." />
        ) : matchesError ? (
          <p className="text-sm text-amber-600 bg-amber-50 rounded-lg p-4">{matchesError}</p>
        ) : matches.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-16">
            No matches yet — upload a resume on your Profile page to get started.
          </p>
        ) : (
          <div className="space-y-4">
            {matches.map((m) => (
              <MatchCard
                key={m._id}
                match={m}
                onApply={handleApply}
                onViewDetails={(job) => toast(job.description || 'No description available')}
                applying={applyingId === m._id}
              />
            ))}
          </div>
        ))}

      {activeTab === 'Applications' &&
        (loadingSecondary ? (
          <Loader />
        ) : applications.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-16">No applications yet.</p>
        ) : (
          <div className="space-y-4">
            {applications.map((a) => (
              <ApplicationCard key={a._id} application={a} />
            ))}
          </div>
        ))}

      {activeTab === 'Interviews' &&
        (loadingSecondary ? (
          <Loader />
        ) : interviews.length === 0 &&
          aiInterviews.filter((i) => i.mode === 'screening').length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-16">
            No interviews scheduled yet.
          </p>
        ) : (
          <div className="space-y-4">
            {aiInterviews.filter((i) => i.mode === 'screening').map((i) => (
              <div key={i.id} className="card flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-semibold text-ink">{i.role || i.job?.title || 'AI Interview'}</h3>
                  <p className="text-sm text-slate-500">Recruiter AI Interview</p>
                  <span className="tag mt-2 inline-block">{i.status?.replace('_', ' ')}</span>
                </div>
                {i.status !== 'completed' ? (
                  <Link to={`/candidate/ai-interview/${i.id}`} className="btn-primary">
                    {i.status === 'in_progress' ? 'Continue Interview' : 'Start Interview'}
                  </Link>
                ) : (
                  <span className="text-sm text-green-600 font-medium">Submitted</span>
                )}
              </div>
            ))}
            {interviews.map((i) => (
              <InterviewCard key={i._id} interview={i} />
            ))}
          </div>
        ))}
    </div>
  );
}
