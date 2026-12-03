
async function generateGithubProfileAnalysis(githubData) {
  const messages = [
    {
      role: 'system',
      content: `You are an evidence-based technical portfolio reviewer.

Evaluate the candidate's public GitHub portfolio against the supplied job requirements.

Return valid JSON with exactly these keys:

{
  "overallSummary": "Summary of portfolio evidence",
  "jobRelevance": "How repositories relate to the job",
  "strengths": [],
  "improvementAreas": [],
  "demonstratedSkills": [
    {
      "skill": "",
      "evidence": "",
      "confidence": "High, Medium, or Low"
    }
  ],
  "projectHighlights": [
    {
      "repository": "",
      "whyItMatters": ""
    }
  ],
  "requirementCoverage": [
    {
      "requirement": "",
      "evidence": "",
      "status": "Demonstrated, Partial, or Not Evident"
    }
  ],
  "limitations": []
}

Rules:
- Compare GitHub evidence with actual job requirements.
- Use only the supplied evidence.
- Do not assume a candidate knows a language just because it appears in a repository.
- Do not infer personality, protected traits, or hiring suitability.
- Clearly identify missing or insufficient evidence.
- Never invent repository details.
- Return JSON only.`
    },
    {
      role: 'user',
      content: JSON.stringify(githubData).slice(0, 12000)
    }
  ];

  const content = await callGroq(messages, {
    json: true,
    temperature: 0.2,
    maxTokens: 1800
  });

  try {
    return JSON.parse(content);
  } catch {
    return {
      overallSummary: content,
      jobRelevance: 'Unable to generate structured assessment.',
      strengths: [],
      improvementAreas: [],
      demonstratedSkills: [],
      projectHighlights: [],
      requirementCoverage: [],
      limitations: ['Structured output could not be parsed.']
    };
  }
}

module.exports = { generateGithubProfileAnalysis };
