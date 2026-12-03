require('dotenv').config();

const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');
const { parse } = require('csv-parse/sync');
const connectDB = require('../config/db');

const ResearchCandidate = require('../models/research/ResearchCandidate');
const ResearchJob = require('../models/research/ResearchJob');
const OccupationReference = require('../models/research/OccupationReference');
const SkillReference = require('../models/research/SkillReference');
const OccupationSkill = require('../models/research/OccupationSkill');
const ResearchRelevancePair = require('../models/research/ResearchRelevancePair');

const ROOT = path.join(
  __dirname,
  '../../research-data/raw/SmartHire_Synthetic_Datasets'
);

const FILES = {
  candidates: '01_Candidate_Resume_Dataset/candidates_resumes.csv',
  jobs: '02_Job_Postings_Dataset/job_postings.csv',
  occupations: '03_Occupation_Reference_Dataset/occupations.csv',
  skills: '04_Skills_Taxonomy_Dataset/skills.csv',
  occupationSkills: '04_Skills_Taxonomy_Dataset/occupation_skill_relationships.csv',
  relevance: '04_Skills_Taxonomy_Dataset/synthetic_candidate_job_relevance_pairs.csv',
};

function readCSV(file) {
  const filePath = path.join(ROOT, file);

  if (!fs.existsSync(filePath)) {
    throw new Error(`Missing CSV file: ${filePath}`);
  }

  return parse(fs.readFileSync(filePath, 'utf8'), {
    columns: true,
    skip_empty_lines: true,
    trim: true,
    bom: true,
  });
}

function numberOrNull(value, field) {
  if (value === undefined || value === null || value === '') return null;

  const result = Number(value);

  if (!Number.isFinite(result)) {
    throw new Error(`Invalid number in ${field}: ${value}`);
  }

  return result;
}

function splitSkills(value) {
  return value ? value.split('|').map(s => s.trim()).filter(Boolean) : [];
}

function uniqueIdMap(rows, field, label) {
  const map = new Map();

  for (const row of rows) {
    const id = row[field];

    if (!id || map.has(id)) {
      throw new Error(`Missing or duplicate ${label} ID: ${id}`);
    }

    map.set(id, row);
  }

  return map;
}

function validateReferences(occupationSkills, relevance, candidates, jobs, occupations, skills) {
  for (const row of occupationSkills) {
    if (!occupations.has(row.occupation_id)) {
      throw new Error(`Unknown occupation ID: ${row.occupation_id}`);
    }

    if (!skills.has(row.skill_id)) {
      throw new Error(`Unknown skill ID: ${row.skill_id}`);
    }
  }

  for (const row of relevance) {
    if (!candidates.has(row.candidate_id)) {
      throw new Error(`Unknown candidate ID: ${row.candidate_id}`);
    }

    if (!jobs.has(row.job_id)) {
      throw new Error(`Unknown job ID: ${row.job_id}`);
    }
  }

  console.log('✓ All dataset references validated');
}

function prepareData() {
  const raw = {};

  for (const [key, file] of Object.entries(FILES)) {
    raw[key] = readCSV(file);
  }

  const candidateIds = uniqueIdMap(raw.candidates, 'candidate_id', 'candidate');
  const jobIds = uniqueIdMap(raw.jobs, 'job_id', 'job');
  const occupationIds = uniqueIdMap(raw.occupations, 'occupation_id', 'occupation');
  const skillIds = uniqueIdMap(raw.skills, 'skill_id', 'skill');

  validateReferences(
    raw.occupationSkills,
    raw.relevance,
    candidateIds,
    jobIds,
    occupationIds,
    skillIds
  );

  const candidates = raw.candidates.map(r => ({
    candidateId: r.candidate_id,
    candidateName: r.candidate_name,
    targetRole: r.target_role,
    resumeText: r.resume_text,
    education: r.education,
    yearsExperience: numberOrNull(r.years_experience, 'years_experience') ?? 0,
    skills: splitSkills(r.skills),
    preferredWorkType: r.preferred_work_type,
    expectedSalaryMinLpa: numberOrNull(r.expected_salary_min_lpa, 'expected_salary_min_lpa'),
    expectedSalaryMaxLpa: numberOrNull(r.expected_salary_max_lpa, 'expected_salary_max_lpa'),
    locationPreference: r.location_preference,
    dataType: r.data_type,
  }));

  const jobs = raw.jobs.map(r => ({
    jobId: r.job_id,
    jobTitle: r.job_title,
    companyName: r.company_name,
    jobDescription: r.job_description,
    requiredSkills: splitSkills(r.required_skills),
    experienceMinYears: numberOrNull(r.experience_min_years, 'experience_min_years') ?? 0,
    experienceMaxYears: numberOrNull(r.experience_max_years, 'experience_max_years') ?? 0,
    salaryMinLpa: numberOrNull(r.salary_min_lpa, 'salary_min_lpa'),
    salaryMaxLpa: numberOrNull(r.salary_max_lpa, 'salary_max_lpa'),
    employmentType: r.employment_type,
    location: r.location,
    postedDaysAgo: numberOrNull(r.posted_days_ago, 'posted_days_ago') ?? 0,
    jobStatus: r.job_status,
    dataType: r.data_type,
  }));

  const occupations = raw.occupations.map(r => ({
    occupationId: r.occupation_id,
    occupationTitle: r.occupation_title,
    occupationDescription: r.occupation_description,
    typicalTasks: splitSkills(r.typical_tasks),
    coreSkills: splitSkills(r.core_skills),
    typicalExperienceBand: r.typical_experience_band,
    dataType: r.data_type,
  }));

  const skills = raw.skills.map(r => ({
    skillId: r.skill_id,
    preferredSkillLabel: r.preferred_skill_label,
    alternativeLabels: splitSkills(r.alternative_labels),
    skillDescription: r.skill_description,
    skillCategory: r.skill_category,
    dataType: r.data_type,
  }));

  const occupationSkillRows = raw.occupationSkills.map(r => ({
    occupationId: r.occupation_id,
    occupationTitle: r.occupation_title,
    skillId: r.skill_id,
    skillLabel: r.skill_label,
    relationshipType: r.relationship_type,
    importanceLevel: r.importance_level,
    dataType: r.data_type,
  }));

  const relevance = raw.relevance.map(r => ({
    candidateId: r.candidate_id,
    jobId: r.job_id,
    skillOverlapRatio: numberOrNull(r.skill_overlap_ratio, 'skill_overlap_ratio') ?? 0,
    roleMatch: numberOrNull(r.role_match, 'role_match') ?? 0,
    workTypeMatch: numberOrNull(r.work_type_match, 'work_type_match') ?? 0,
    salaryOverlap: numberOrNull(r.salary_overlap, 'salary_overlap') ?? 0,
    syntheticRelevanceLabel: r.synthetic_relevance_label,
    syntheticScore: numberOrNull(r.synthetic_score, 'synthetic_score') ?? 0,
    dataType: 'synthetic',
  }));

  const all = [
    ['Candidates', candidates],
    ['Jobs', jobs],
    ['Occupations', occupations],
    ['Skills', skills],
    ['Occupation skills', occupationSkillRows],
    ['Relevance pairs', relevance],
  ];

  for (const [name, rows] of all) {
    if (rows.some(row => Object.values(row).some(v => typeof v === 'number' && !Number.isFinite(v)))) {
      throw new Error(`Invalid numeric value found in ${name}`);
    }
  }

  return { candidates, jobs, occupations, skills, occupationSkillRows, relevance };
}

async function upsert(Model, rows, idFields) {
  if (!rows.length) return;

  const fields = Array.isArray(idFields) ? idFields : [idFields];

  const operations = rows.map(row => ({
    updateOne: {
      filter: Object.fromEntries(fields.map(field => [field, row[field]])),
      update: { $set: row },
      upsert: true,
    },
  }));

  await Model.bulkWrite(operations, { ordered: true });
}

async function main() {
  try {
    console.log('\nSmartHire Research Dataset Importer');
    console.log('===================================\n');

    const data = prepareData();

    const counts = [
      ['Candidates', data.candidates.length],
      ['Jobs', data.jobs.length],
      ['Occupations', data.occupations.length],
      ['Skills', data.skills.length],
      ['Occupation skills', data.occupationSkillRows.length],
      ['Relevance pairs', data.relevance.length],
    ];

    counts.forEach(([name, count]) => console.log(`${name}: ${count}`));

    if (!process.argv.includes('--apply')) {
      console.log('\n✓ DRY RUN PASSED');
      console.log('No MongoDB records were changed.');
      console.log('Run with --apply only after reviewing these counts.');
      return;
    }

    await connectDB();

    await upsert(ResearchCandidate, data.candidates, 'candidateId');
    await upsert(ResearchJob, data.jobs, 'jobId');
    await upsert(OccupationReference, data.occupations, 'occupationId');
    await upsert(SkillReference, data.skills, 'skillId');

    await upsert(
      OccupationSkill,
      data.occupationSkillRows,
      ['occupationId', 'skillId']
    );

    await upsert(
      ResearchRelevancePair,
      data.relevance,
      ['candidateId', 'jobId']
    );

    console.log('\n✓ Research dataset import completed');
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
}

main().catch(error => {
  console.error('\n✗ Import failed:', error.message);
  process.exitCode = 1;
});
