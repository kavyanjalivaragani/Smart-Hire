import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { assignInterview, interviewsForApplication } from './interview.api';
import InterviewReport from './InterviewReport';

export default function RecruiterInterviewPanel({ application }) {
  const [sessions, setSessions] = useState([]);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);

  const load = useCallback(() => {
    interviewsForApplication(application._id).then(({ data }) => setSessions(data.data)).catch(() => {});
  }, [application._id]);
  useEffect(load, [load]);

  const pending = sessions.find((s) => s.status !== 'completed');
  const done = sessions.find((s) => s.status === 'completed');

  const send = async () => {
    setBusy(true);
    try {
      await assignInterview(application._id, { numQuestions: 5 });
      toast.success('AI interview sent — candidate notified');
      load();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Could not send AI interview');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-3">
      <div className="flex flex-wrap items-center gap-3">
        {!pending && (
          <button onClick={send} disabled={busy} className="btn-secondary">
            {busy ? 'Sending…' : done ? 'Send another AI interview' : 'Send AI Interview'}
          </button>
        )}
        {pending && <span className="tag">AI interview sent — waiting for candidate</span>}
        {done && (
          <button onClick={() => setOpen((v) => !v)} className="text-sm text-brand-600 font-medium">
            {open ? 'Hide' : 'View'} AI interview report ({done.summary?.overall}/100)
          </button>
        )}
      </div>
      {open && done && (
        <div className="mt-4 border-t border-slate-200 pt-4">
          <InterviewReport summary={done.summary} audience="recruiter" />
        </div>
      )}
    </div>
  );
}
