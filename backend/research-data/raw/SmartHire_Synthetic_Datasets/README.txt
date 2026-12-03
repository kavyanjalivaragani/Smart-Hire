# SmartHire Synthetic Datasets

All records in this package are artificially generated for software development, demos, and testing.
They are NOT real people, resumes, companies, vacancies, salaries, O*NET records, or ESCO records.

## Four datasets
1. Candidate Resume Dataset: 100 synthetic candidate profiles and resume text.
2. Job Postings Dataset: 200 synthetic job postings with skills, experience, salary (LPA), and employment type.
3. Occupation Reference Dataset: 20 illustrative occupations and typical tasks/core skills. Inspired by the general purpose of occupational taxonomies, but NOT copied from or equivalent to official O*NET.
4. Skills Taxonomy Dataset: synthetic skill labels, alternative labels, occupation-skill relationships, plus synthetic candidate-job relevance pairs for testing.

## Files
- 01_Candidate_Resume_Dataset/candidates_resumes.csv
- 02_Job_Postings_Dataset/job_postings.csv
- 03_Occupation_Reference_Dataset/occupations.csv
- 04_Skills_Taxonomy_Dataset/skills.csv
- 04_Skills_Taxonomy_Dataset/occupation_skill_relationships.csv
- 04_Skills_Taxonomy_Dataset/synthetic_candidate_job_relevance_pairs.csv

## Important usage notes
- Salary values are annual LPA (lakhs per annum), illustrative India-oriented values.
- Skills are pipe-separated with |.
- Employment types: Full-time, Part-time, Internship, Contract.
- IDs link candidates, jobs, occupations, and skills.
- Synthetic relevance labels are generated from simple rules. They are NOT human judgments or real hiring outcomes and must not be presented as model accuracy ground truth.
- Use the relevance-pairs file only for pipeline smoke tests or preliminary experiments. For a research evaluation, create human-reviewed relevance labels.
- Replace or supplement these records with consented, licensed, real-world data before production use.
