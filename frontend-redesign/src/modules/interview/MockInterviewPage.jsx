import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import axiosInstance from '../../api/axiosInstance';
import { myInterviews, startPractice } from './interview.api';
import InterviewRunner from './InterviewRunner';

export default function MockInterviewPage() {
  const [sessionId, setSessionId] = useState(null);
  const [history, setHistory] = useState([]);
  const [applications, setApplications] = useState([]);
  const [form, setForm] = useState({ role: '', skills: '', difficulty: 'medium', numQuestions: 5, jobId: '' });
  const [starting, setStarting] = useState(false);

  const loadHistory = () => myInterviews().then(({ data }) => setHistory(data.data)).catch(() => {});

  useEffect(() => {
    loadHistory();
    axiosInstance.get('/applications/candidate').then(({ data }) => setApplications(data.data)).catch(() => {});
  }, []);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const start = async () => {
    if (!form.jobId && !form.role.trim()) return toast.error('Enter a role or pick one of your applied jobs');
    setStarting(true);
    try {
      const payload = {
        role: form.role.trim() || undefined,
        jobId: form.jobId || undefined,
        skills: form.skills.split(',').map((s) => s.trim()).filter(Boolean),
        difficulty: form.difficulty,
        numQuestions: Number(form.numQuestions),
      };
      const { data } = await startPractice(payload);
      setSessionId(data.data.id);
    } catch (e) {
      toast.error(e.response?.data?.message || 'Could not start interview');
    } finally {
      setStarting(false);
    }
  };

  if (sessionId) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
        <button className="text-sm text-slate-500 mb-4" onClick={() => { setSessionId(null); loadHistory(); }}>← Back</button>
        <InterviewRunner sessionId={sessionId} onDone={loadHistory} />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="font-display font-bold text-3xl text-ink">AI Mock Interview</h1>
      <p className="text-slate-500 mt-1 mb-6">
        Practice with an AI interviewer. Get instant feedback, a model answer, and a score report.
      </p>

      <div className="card space-y-4">
        {applications.length > 0 && (
          <div>
            <label className="text-sm font-medium text-ink">Practice for a job you applied to (optional)</label>
            <select className="input-field mt-1" value={form.jobId} onChange={set('jobId')}>
              <option value="">— none, I will type a role —</option>
              {applications.map((a) => (
                <option key={a._id} value={a.job?._id}>{a.job?.title} · {a.job?.companyName}</option>
              ))}
            </select>
          </div>
        )}
        {!form.jobId && (
          <>
            <div>
              <label className="text-sm font-medium text-ink">Role</label>
              <input className="input-field mt-1" placeholder="e.g. Frontend Developer" value={form.role} onChange={set('role')} />
            </div>
            <div>
              <label className="text-sm font-medium text-ink">Skills to be asked about (comma separated)</label>
              <input className="input-field mt-1" placeholder="React, JavaScript, SQL" value={form.skills} onChange={set('skills')} />
            </div>
          </>
        )}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-ink">Difficulty</label>
            <select className="input-field mt-1" value={form.difficulty} onChange={set('difficulty')}>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-ink">Questions</label>
            <select className="input-field mt-1" value={form.numQuestions} onChange={set('numQuestions')}>
              {[3, 5, 7, 10].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
        </div>
        <button className="btn-primary w-full" onClick={start} disabled={starting}>
          {starting ? 'Preparing your interview…' : 'Start interview'}
        </button>
      </div>

      {history.length > 0 && (
        <div className="mt-8">
          <h2 className="font-display font-semibold text-lg text-ink mb-3">Your interviews</h2>
          <div className="space-y-2">
            {history.map((h) => (
              <button key={h.id} onClick={() => setSessionId(h.id)} className="card w-full text-left flex items-center justify-between py-3">
                <span className="text-sm">
                  <strong>{h.role || h.job?.title}</strong>
                  <span className="text-slate-400"> · {h.mode === 'screening' ? 'Recruiter AI interview' : 'Practice'}</span>
                </span>
                <span className="tag">{h.status === 'completed' ? (h.overall !== null ? `${h.overall}/100` : 'Submitted') : h.status.replace('_', ' ')}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
