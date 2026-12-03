import { useEffect, useState } from 'react';
import { getJobs } from '../../api/job.api';
import { Link } from 'react-router-dom';
import Loader from '../../components/common/Loader';
import toast from 'react-hot-toast';

export default function JobSearch() {
  const [filters, setFilters] = useState({
    q: '',
    location: '',
    company: '',
    datePosted: '',
    sort: 'recent',
  });

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  const update = (key, value) => {
    setFilters((old) => ({ ...old, [key]: value }));
  };

  const search = async (nextPage = 1) => {
    setLoading(true);

    try {
      const { data } = await getJobs({
        ...filters,
        page: nextPage,
      });

      setJobs(data.data.jobs || []);
      setPagination(data.data.pagination);
      setPage(nextPage);
    } catch (error) {
      toast.error('Could not load jobs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    search(1);
  }, []);

  const getApplicationUrl = (url) => {
    if (!url) return null;

    try {
      const parsed = new URL(url);

      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.href;
      }
    } catch {
      return null;
    }

    return null;
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6">

      <div>
        <h1 className="font-display font-bold text-3xl text-ink">
          Explore Jobs
        </h1>

        <p className="text-slate-500 mt-1">
          Discover opportunities from companies and recruiters.
        </p>

        <div className="flex flex-wrap gap-3 mt-4 text-sm">
          <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-700">
            External job listings
          </span>

          <span className="px-3 py-1 rounded-full bg-green-100 text-green-700">
            Recruiter postings
          </span>
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          search(1);
        }}
        className="card grid sm:grid-cols-2 lg:grid-cols-3 gap-3"
      >
        <input
          className="border rounded-lg p-3"
          placeholder="Job title or skills"
          value={filters.q}
          onChange={(e) => update('q', e.target.value)}
        />

        <input
          className="border rounded-lg p-3"
          placeholder="Area / city / remote"
          value={filters.location}
          onChange={(e) => update('location', e.target.value)}
        />

        <input
          className="border rounded-lg p-3"
          placeholder="Company"
          value={filters.company}
          onChange={(e) => update('company', e.target.value)}
        />

        <select
          className="border rounded-lg p-3"
          value={filters.datePosted}
          onChange={(e) => update('datePosted', e.target.value)}
        >
          <option value="">Any date</option>
          <option value="24h">Last 24 hours</option>
          <option value="7d">Last 7 days</option>
          <option value="30d">Last 30 days</option>
        </select>

        <select
          className="border rounded-lg p-3"
          value={filters.sort}
          onChange={(e) => update('sort', e.target.value)}
        >
          <option value="recent">Most recent</option>
          <option value="oldest">Oldest first</option>
        </select>

        <button type="submit" className="btn-primary">
          Search jobs
        </button>
      </form>

      {loading ? (
        <Loader />
      ) : (
        <div className="space-y-4">

          <p className="text-sm text-slate-500">
            {pagination?.total || 0} jobs found
          </p>

          {jobs.map((job) => {
            const external = job.isExternal === true;
            const applicationUrl = external
              ? getApplicationUrl(job.externalUrl)
              : null;

            return (
              <article
                className="card space-y-3"
                key={job._id}
              >
                <div className="flex justify-between gap-3 flex-wrap">
                  <div>
                    <h2 className="font-semibold text-xl text-ink">
                      {job.title}
                    </h2>

                    <p className="text-sm text-brand-700 font-medium mt-1">
                      {job.companyName}
                    </p>
                  </div>

                  <span className="text-xs text-slate-500">
                    {new Date(
                      job.postedAt || job.createdAt
                    ).toLocaleDateString()}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 text-xs">
                  <span className="px-3 py-1 rounded-full bg-slate-100">
                    {job.location}
                  </span>

                  <span className="px-3 py-1 rounded-full bg-slate-100">
                    {job.employmentType}
                  </span>

                  {external ? (
                    <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-700">
                      External · {job.sourceName || job.source}
                    </span>
                  ) : (
                    <span className="px-3 py-1 rounded-full bg-green-100 text-green-700">
                      Recruiter posting
                    </span>
                  )}
                </div>

                {job.salaryRange &&
                  (job.salaryRange.min || job.salaryRange.max) && (
                    <p className="text-sm font-medium text-slate-700">
                      Salary: {job.salaryRange.min || 'Not specified'}
                      {' - '}
                      {job.salaryRange.max || 'Not specified'}
                      {' '}
                      {job.salaryRange.currency || 'INR'}
                    </p>
                  )}

                <p className="text-sm text-slate-600 leading-relaxed">
                  {job.description}
                </p>

                {job.requirements?.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-slate-600 mb-2">
                      Required skills
                    </p>

                    <div className="flex flex-wrap gap-2">
                      {job.requirements.map((skill, index) => (
                        <span
                          key={`${skill}-${index}`}
                          className="px-2 py-1 rounded-md bg-slate-100 text-xs text-slate-700"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="border-t pt-3 flex flex-wrap items-center justify-between gap-3">

                  <Link
                    to={`/candidate/jobs/${job._id}`}
                    className="btn-secondary inline-block"
                  >
                    View Details
                  </Link>

                  <Link
                    to={`/candidate/jobs/${job._id}`}
                    className="btn-secondary inline-block"
                  >
                    View Details
                  </Link>

                  {external ? (
                    applicationUrl ? (
                      <a
                        href={applicationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-primary inline-block"
                      >
                        Apply on Company Website ↗
                      </a>
                    ) : (
                      <span className="text-xs text-slate-500">
                        Demonstration listing · No live application link
                      </span>
                    )
                  ) : (
                    <span className="text-xs text-green-700">
                      Posted by a SmartHire recruiter
                    </span>
                  )}

                </div>
              </article>
            );
          })}

          {jobs.length === 0 && (
            <p className="text-center text-slate-500 py-8">
              No jobs match these filters.
            </p>
          )}
        </div>
      )}

      {pagination?.pages > 1 && (
        <div className="flex justify-center items-center gap-4">
          <button
            disabled={page <= 1 || loading}
            className="btn-secondary"
            onClick={() => search(page - 1)}
          >
            Previous
          </button>

          <span className="text-sm">
            Page {page} of {pagination.pages}
          </span>

          <button
            disabled={page >= pagination.pages || loading}
            className="btn-secondary"
            onClick={() => search(page + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
