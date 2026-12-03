import { useState } from 'react';
import toast from 'react-hot-toast';
import { updateApplicationStatus } from '../../api/application.api';
import api from '../../api/axiosInstance';
import RecruiterInterviewPanel from '../../modules/interview/RecruiterInterviewPanel';
import { formatDateTime } from '../../utils/formatDate';

const STATUSES = [
  'applied',
  'shortlisted',
  'interview_scheduled',
  'interviewed',
  'offered',
  'hired',
  'rejected',
];

export default function PipelineBoard({ applications, onUpdated }) {
  const [scheduling, setScheduling] = useState(null);
  const [interviewDate, setInterviewDate] = useState('');
  const [meetingLink, setMeetingLink] = useState('');
  const [analyzing, setAnalyzing] = useState(null);
  const [results, setResults] = useState({});

  const handleStatusChange = async (application, status) => {
    if (status === 'interview_scheduled') {
      setScheduling(application._id);
      return;
    }

    try {
      await updateApplicationStatus(application._id, { status });
      toast.success('Status updated');
      onUpdated?.();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    }
  };

  const confirmSchedule = async (application) => {
    if (!interviewDate) return toast.error('Pick an interview date/time');

    const cleanLink = meetingLink.trim();

    if (cleanLink) {
      try {
        const url = new URL(cleanLink);
        if (!['https:', 'http:'].includes(url.protocol) || !url.hostname.includes('.')) {
          throw new Error('Invalid URL');
        }
      } catch {
        return toast.error('Enter a valid meeting URL, including https://');
      }
    }

    try {
      await updateApplicationStatus(application._id, {
        status: 'interview_scheduled',
        interviewDate,
        meetingLink: cleanLink,
      });

      toast.success('Interview scheduled — candidate notified');
      setScheduling(null);
      setInterviewDate('');
      setMeetingLink('');
      onUpdated?.();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to schedule interview');
    }
  };

  const analyzeGithub = async (applicationId) => {
    setAnalyzing(applicationId);

    try {
      const { data } = await api.post(
        `/github/applications/${applicationId}/analyze`
      );

      setResults((previous) => ({
        ...previous,
        [applicationId]: data.data,
      }));

      toast.success('GitHub portfolio analysis completed');
    } catch (err) {
      toast.error(
        err.response?.data?.message || 'GitHub analysis failed'
      );
    } finally {
      setAnalyzing(null);
    }
  };

  return (
    <div className="space-y-4">
      {applications.map((app) => {
        const result = results[app._id];
        const assessment = result?.assessment;

        return (
          <div key={app._id} className="card">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div>
                <h3 className="font-semibold text-ink">
                  {app.candidate?.name}
                </h3>
                <p className="text-sm text-slate-500">
                  {app.candidate?.email}
                </p>
              </div>

              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-brand-50 text-brand-700">
                {app.matchScore}% match
              </span>

              <select
                className="input-field w-auto"
                value={app.status}
                onChange={(e) => handleStatusChange(app, e.target.value)}
              >
                {STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status.replace('_', ' ')}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-4">
              <button
                onClick={() => analyzeGithub(app._id)}
                disabled={analyzing === app._id}
                className="btn-primary disabled:opacity-50"
              >
                {analyzing === app._id
                  ? 'Analyzing GitHub...'
                  : 'Analyze GitHub Portfolio'}
              </button>
            </div>

            {app.status === 'interview_scheduled' && app.interview?.date && (
              <p className="mt-3 text-sm text-slate-600">
                Interview: <strong>{formatDateTime(app.interview.date)}</strong>
                {app.interview.meetingLink && (
                  <>
                    {' · '}
                    <a href={app.interview.meetingLink} target="_blank" rel="noreferrer" className="text-brand-600 hover:underline">
                      Meeting link
                    </a>
                  </>
                )}
              </p>
            )}

            <RecruiterInterviewPanel application={app} />

            {assessment && (
              <div className="mt-5 border-t border-slate-200 pt-4 space-y-4">
                <h4 className="font-semibold text-ink">
                  GitHub Portfolio Assessment
                </h4>

                <p className="text-sm text-slate-600">
                  {assessment.overallSummary}
                </p>

                <div>
                  <h5 className="font-semibold text-sm">Job relevance</h5>
                  <p className="text-sm text-slate-600">
                    {assessment.jobRelevance}
                  </p>
                </div>

                <div>
                  <h5 className="font-semibold text-sm">Demonstrated skills</h5>
                  {assessment.demonstratedSkills?.map((skill, index) => (
                    <div key={index} className="text-sm mt-2">
                      <strong>{skill.skill}</strong> — {skill.confidence}
                      <p className="text-slate-500">{skill.evidence}</p>
                    </div>
                  ))}
                </div>

                <div>
                  <h5 className="font-semibold text-sm">
                    Job requirement coverage
                  </h5>
                  {assessment.requirementCoverage?.map((item, index) => (
                    <div key={index} className="text-sm mt-2">
                      <strong>{item.requirement}</strong> — {item.status}
                      <p className="text-slate-500">{item.evidence}</p>
                    </div>
                  ))}
                </div>

                <div>
                  <h5 className="font-semibold text-sm">Project highlights</h5>
                  {assessment.projectHighlights?.map((project, index) => (
                    <p key={index} className="text-sm text-slate-600 mt-2">
                      <strong>{project.repository}</strong>: {project.whyItMatters}
                    </p>
                  ))}
                </div>

                <div>
                  <h5 className="font-semibold text-sm">Improvement areas</h5>
                  <ul className="list-disc pl-5 text-sm text-slate-600">
                    {assessment.improvementAreas?.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h5 className="font-semibold text-sm">Limitations</h5>
                  <ul className="list-disc pl-5 text-sm text-slate-600">
                    {assessment.limitations?.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>

                <p className="text-xs text-slate-400">
                  AI-generated evidence summary. Recruiters must independently
                  review the candidate's work.
                </p>
              </div>
            )}

            {scheduling === app._id && (
              <div className="mt-4 border-t border-slate-100 pt-4 grid sm:grid-cols-2 gap-3">
                <input
                  type="datetime-local"
                  className="input-field"
                  value={interviewDate}
                  onChange={(e) => setInterviewDate(e.target.value)}
                />

                <input
                  type="url"
                  placeholder="Paste full meeting URL (https://...) — optional"
                  className="input-field"
                  value={meetingLink}
                  autoComplete="url"
                  onChange={(e) => setMeetingLink(e.target.value)}
                />

                <button
                  onClick={() => confirmSchedule(app)}
                  className="btn-primary sm:col-span-2"
                >
                  Confirm Interview
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
