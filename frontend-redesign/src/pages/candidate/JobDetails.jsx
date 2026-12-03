import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getJobById } from '../../api/job.api';
import Loader from '../../components/common/Loader';
import toast from 'react-hot-toast';

export default function JobDetails() {
  const { jobId } = useParams();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadJob = async () => {
      try {
        const response = await getJobById(jobId);
        const result = response.data?.data;
        setJob(result?.job || result);
      } catch (error) {
        toast.error(error.response?.data?.message || 'Could not load job details');
      } finally {
        setLoading(false);
      }
    };
    loadJob();
  }, [jobId]);

  if (loading) return <Loader />;

  if (!job || !job._id) {
    return (
      <div className="max-w-3xl mx-auto p-8">
        <p className="text-slate-600">Job details could not be found.</p>
        <Link to="/candidate/jobs" className="btn-primary inline-block mt-4">Back to jobs</Link>
      </div>
    );
  }

  const external = job.isExternal === true;
  const validUrl = (() => {
    try {
      const url = new URL(job.externalUrl);
      return ['http:', 'https:'].includes(url.protocol) ? url.href : null;
    } catch {
      return null;
    }
  })();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <Link to="/candidate/jobs" className="text-brand-700 hover:underline">← Back to jobs</Link>
      <article className="card mt-5 space-y-5">
        <div>
          <h1 className="font-display font-bold text-3xl text-ink">{job.title}</h1>
          <p className="text-brand-700 font-semibold mt-2">{job.companyName}</p>
        </div>
        <div className="flex flex-wrap gap-2 text-sm">
          <span className="px-3 py-1 rounded-full bg-slate-100">{job.location}</span>
          <span className="px-3 py-1 rounded-full bg-slate-100">{job.employmentType}</span>
          <span className="px-3 py-1 rounded-full bg-slate-100">{external ? `External · ${job.sourceName || job.source}` : 'SmartHire recruiter posting'}</span>
        </div>
        {job.salaryRange && (job.salaryRange.min || job.salaryRange.max) && (
          <p className="font-medium">Salary: {job.salaryRange.min ?? 'Not specified'} – {job.salaryRange.max ?? 'Not specified'} {job.salaryRange.currency || 'INR'}</p>
        )}
        <section>
          <h2 className="font-semibold text-lg mb-2">Job description</h2>
          <p className="text-slate-600 whitespace-pre-line leading-7">{job.description}</p>
        </section>
        {job.requirements?.length > 0 && (
          <section>
            <h2 className="font-semibold text-lg mb-2">Required skills</h2>
            <div className="flex flex-wrap gap-2">
              {job.requirements.map((skill, index) => (
                <span key={`${skill}-${index}`} className="px-3 py-1 rounded-full bg-slate-100 text-sm">{skill}</span>
              ))}
            </div>
          </section>
        )}
        <div className="border-t pt-4">
          {external && validUrl ? (
            <a href={validUrl} target="_blank" rel="noopener noreferrer" className="btn-primary inline-block">Apply on company website ↗</a>
          ) : external ? (
            <p className="text-sm text-slate-500">Demonstration listing. No verified application link is available.</p>
          ) : (
            <p className="text-sm text-slate-600">This job was posted by a SmartHire recruiter.</p>
          )}
        </div>
      </article>
    </div>
  );
}
