import { useParams } from 'react-router-dom';
import InterviewRunner from './InterviewRunner';

// Candidate opens this from the notification link sent by a recruiter.
export default function TakeInterviewPage() {
  const { id } = useParams();
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="font-display font-bold text-3xl text-ink">AI Interview</h1>
      <p className="text-slate-500 mt-1 mb-6">
        Answer each question in your own words. Your answers will be reviewed by the recruiter; AI scoring is advisory only.
      </p>
      <InterviewRunner sessionId={id} />
    </div>
  );
}
