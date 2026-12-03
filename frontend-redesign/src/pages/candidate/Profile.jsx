
import { useEffect, useState } from 'react';
import { getMyProfile } from '../../api/candidateProfile.api';
import { getMyResumes } from '../../api/resume.api';
import ResumeUploadBox from '../../components/candidate/ResumeUploadBox';
import ProfileForm from '../../components/candidate/ProfileForm';
import EmbeddingRegenerateButton from '../../components/candidate/EmbeddingRegenerateButton';
import Loader from '../../components/common/Loader';

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadProfile = async () => {
    try {
      const { data } = await getMyProfile();
      setProfile(data.data);
    } catch (err) {
      console.error('Failed to load profile:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadResumes = async () => {
    try {
      const { data } = await getMyResumes();
      setResumes(data.data || []);
    } catch (err) {
      console.error('Failed to load resumes:', err);
    }
  };

  useEffect(() => {
    loadProfile();
    loadResumes();
  }, []);

  if (loading) return <Loader />;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div>
        <h1 className="font-display font-bold text-3xl text-ink">
          My Profile
        </h1>
        <p className="text-slate-500 mt-1">
          Keep your profile updated so the AI can match you with the best opportunities.
        </p>
      </div>

      <ResumeUploadBox
        onUploaded={({ profile }) => {
          setProfile(profile);
          loadResumes();
        }}
      />

      {/* Previously Uploaded Resumes */}
      <div className="card">
        <h3 className="font-display font-semibold text-ink">
          My Uploaded Resumes
        </h3>

        {resumes.length === 0 ? (
          <p className="text-sm text-slate-500 mt-3">
            No resumes uploaded yet.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {resumes.map((resume) => (
              <div
                key={resume._id}
                className="flex items-center justify-between gap-3 border border-slate-200 rounded-lg p-3"
              >
                <div className="min-w-0">
                  <p className="font-medium text-ink truncate">
                    {resume.fileName}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Uploaded:{' '}
                    {resume.createdAt
                      ? new Date(resume.createdAt).toLocaleDateString()
                      : 'Date unavailable'}
                  </p>
                </div>

                <a
                  href={resume.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 px-4 py-2 rounded-lg bg-brand-600 text-white text-sm hover:bg-brand-700"
                >
                  View PDF
                </a>
              </div>
            ))}
          </div>
        )}
      </div>

      <ProfileForm profile={profile} onSaved={setProfile} />

      <EmbeddingRegenerateButton onRegenerated={loadProfile} />
    </div>
  );
}
