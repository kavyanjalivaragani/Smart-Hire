import { formatDateTime } from '../../utils/formatDate';
import toast from 'react-hot-toast';

export default function InterviewCard({ interview }) {
  const rawLink = interview.interview?.meetingLink?.trim();

  const openMeeting = () => {
    if (!rawLink) {
      toast.error('Meeting link is not available');
      return;
    }

    try {
      const url = new URL(rawLink);

      if (!['https:', 'http:'].includes(url.protocol) || !url.hostname.includes('.')) {
        throw new Error('Invalid meeting URL');
      }

      window.open(url.href, '_blank', 'noopener,noreferrer');
    } catch {
      toast.error('Invalid meeting link. Please contact the recruiter.');
    }
  };

  return (
    <div className="card">
      <h3 className="font-display font-semibold text-ink">{interview.job?.title}</h3>
      <p className="text-sm text-slate-500">{interview.job?.companyName}</p>

      <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
        <span className="tag">{formatDateTime(interview.interview?.date)}</span>
        {rawLink && (
          <button
            type="button"
            onClick={openMeeting}
            className="text-brand-600 font-medium hover:underline"
          >
            Join meeting →
          </button>
        )}
      </div>

      {interview.interview?.notes && (
        <p className="text-sm text-slate-500 mt-2">{interview.interview.notes}</p>
      )}
    </div>
  );
}
