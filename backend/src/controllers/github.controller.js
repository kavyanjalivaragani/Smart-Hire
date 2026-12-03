const axios = require('axios');
const asyncHandler = require('express-async-handler');

const Application = require('../models/Application');
const CandidateProfile = require('../models/CandidateProfile');
const GithubAnalysis = require('../models/GithubAnalysis');

const {
  generateGithubProfileAnalysis,
} = require('../services/llm.service');

const { success, failure } = require('../utils/apiResponse');

const analyzeGithubProfile = asyncHandler(async (req, res) => {
  // 1. Find the application and its associated job
  const application = await Application.findById(
    req.params.applicationId
  ).populate('job');

  if (!application) {
    return failure(res, 404, 'Application not found');
  }

  // 2. Verify that the recruiter owns the job's organization
  if (
    !application.job ||
    String(application.job.organization) !==
      String(req.user.organization)
  ) {
    return failure(
      res,
      403,
      'Not authorized to analyze this application'
    );
  }

  // 3. Retrieve the candidate's saved GitHub URL
  const profile = await CandidateProfile.findOne({
    user: application.candidate,
  });

  if (!profile || !profile.githubUrl) {
    return failure(
      res,
      400,
      'Candidate has not added a GitHub profile URL'
    );
  }

  // 4. Validate the GitHub URL
  const match = profile.githubUrl.match(
    /^https?:\/\/(?:www\.)?github\.com\/([a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?)\/?$/
  );

  if (!match) {
    return failure(res, 400, 'Candidate GitHub URL is invalid');
  }

  const username = match[1];

  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'SmartHire-Portfolio-Analyzer',
  };

  let user;
  let repos;

  // 5. Retrieve GitHub profile and repositories
  try {
    const [userResult, reposResult] = await Promise.all([
      axios.get(
        `https://api.github.com/users/${encodeURIComponent(username)}`,
        {
          headers,
          timeout: 10000,
        }
      ),

      axios.get(
        `https://api.github.com/users/${encodeURIComponent(username)}/repos`,
        {
          headers,
          params: {
            per_page: 30,
            sort: 'updated',
            type: 'owner',
          },
          timeout: 10000,
        }
      ),
    ]);

    user = userResult.data;

    repos = reposResult.data
      .filter((repo) => !repo.fork)
      .slice(0, 20);

  } catch (error) {
    if (error.response?.status === 404) {
      return failure(res, 404, 'GitHub profile not found');
    }

    if (
      error.response?.status === 403 ||
      error.response?.status === 429
    ) {
      return failure(
        res,
        503,
        'GitHub API rate limit reached. Try again later.'
      );
    }

    return failure(
      res,
      502,
      'Unable to retrieve GitHub profile'
    );
  }

  // 6. Fetch README files from up to five repositories
  const repositoriesWithReadmes = await Promise.all(
    repos.slice(0, 5).map(async (repo) => {
      let readme = '';

      try {
        const response = await axios.get(
          `https://api.github.com/repos/${encodeURIComponent(username)}/${encodeURIComponent(repo.name)}/readme`,
          {
            headers,
            timeout: 10000,
          }
        );

        if (response.data.content) {
          readme = Buffer.from(
            response.data.content,
            'base64'
          )
            .toString('utf8')
            .slice(0, 4000);
        }
      } catch (error) {
        // A repository may not contain a README.
        readme = '';
      }

      return {
        ...repo,
        readme,
      };
    })
  );

  // 7. Calculate repository language counts
  const languages = {};

  repos.forEach((repo) => {
    if (repo.language) {
      languages[repo.language] =
        (languages[repo.language] || 0) + 1;
    }
  });

  // 8. Prepare evidence for the AI assessment
  const evidence = {
    profile: {
      username: user.login,
      publicRepos: user.public_repos,
      followers: user.followers,
      accountCreated: user.created_at,
      bio: user.bio,
      profileUrl: user.html_url,
    },

    job: {
      title: application.job.title,
      requirements: application.job.requirements,
      description: application.job.description,
    },

    repositories: repositoriesWithReadmes.map((repo) => ({
      name: repo.name,
      description: repo.description,
      language: repo.language,
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      updatedAt: repo.updated_at,
      topics: repo.topics,
      url: repo.html_url,
      readme: repo.readme,
    })),

    languageRepositoryCounts: languages,
  };

  // 9. Generate job-specific AI assessment
  const assessment =
    await generateGithubProfileAnalysis(evidence);

  // 10. Save or update the assessment
  const savedAnalysis = await GithubAnalysis.findOneAndUpdate(
    { application: application._id },

    {
      application: application._id,
      candidate: application.candidate,
      job: application.job._id,
      githubUsername: username,
      profileUrl: user.html_url,
      repositoryCount: repos.length,
      evidence,
      assessment,
      analyzedAt: new Date(),
    },

    {
      new: true,
      upsert: true,
      runValidators: true,
    }
  );

  return success(
    res,
    200,
    'GitHub portfolio analyzed',
    savedAnalysis
  );
});

module.exports = {
  analyzeGithubProfile,
};
