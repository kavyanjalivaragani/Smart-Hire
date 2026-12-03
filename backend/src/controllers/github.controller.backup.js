const axios = require('axios');
const asyncHandler = require('express-async-handler');
const { generateGithubProfileAnalysis } = require('../services/llm.service');
const { success, failure } = require('../utils/apiResponse');

const analyzeGithubProfile = asyncHandler(async (req, res) => {
  const username = String(req.body.username || '').trim();
  if (!/^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/.test(username)) {
    return failure(res, 400, 'Enter a valid GitHub username');
  }
  const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'SmartHire-Portfolio-Analyzer' };
  const [userResult, reposResult] = await Promise.all([
    axios.get(`https://api.github.com/users/${encodeURIComponent(username)}`, { headers, timeout: 10000 }),
    axios.get(`https://api.github.com/users/${encodeURIComponent(username)}/repos`, { headers, params: { per_page: 30, sort: 'updated', type: 'owner' }, timeout: 10000 }),
  ]);
  const user = userResult.data;
  const repos = reposResult.data.filter((r) => !r.fork).slice(0, 20);
  const languages = {};
  repos.forEach((r) => { if (r.language) languages[r.language] = (languages[r.language] || 0) + 1; });
  const evidence = {
    profile: { username: user.login, publicRepos: user.public_repos, followers: user.followers, accountCreated: user.created_at, bio: user.bio, profileUrl: user.html_url },
    repositories: repos.map((r) => ({ name: r.name, description: r.description, language: r.language, stars: r.stargazers_count, forks: r.forks_count, updatedAt: r.updated_at, topics: r.topics, url: r.html_url })),
    languageRepositoryCounts: languages,
  };
  const analysis = await generateGithubProfileAnalysis(evidence);
  return success(res, 200, 'GitHub profile analyzed', { username, profileUrl: user.html_url, repositoryCountAnalyzed: repos.length, languageRepositoryCounts: languages, analysis, evidence });
});
module.exports = { analyzeGithubProfile };
