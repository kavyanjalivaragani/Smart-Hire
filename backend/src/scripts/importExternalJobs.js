require('dotenv').config();

const fs = require('fs');
const path = require('path');
const { parse } = require('csv-parse/sync');

const connectDB = require('../config/db');
const Job = require('../models/Job');

const csvPath = path.join(
  __dirname,
  '../../research-data/raw/SmartHire_Synthetic_Datasets/02_Job_Postings_Dataset/job_postings.csv'
);

async function importJobs() {
  try {
    if (!fs.existsSync(csvPath)) {
      throw new Error(`Dataset not found: ${csvPath}`);
    }

    const csvContent = fs.readFileSync(csvPath, 'utf8');

    const records = parse(csvContent, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    });

    console.log(`Found ${records.length} dataset job postings.`);

    const operations = records.map((record) => {
      const externalJobId = String(record.job_id || '').trim();

      if (!externalJobId || !record.job_title || !record.company_name) {
        throw new Error('A job record is missing its ID, title, or company.');
      }

      const postedDaysAgo = Number(record.posted_days_ago || 0);

      const job = {
        title: record.job_title,
        companyName: record.company_name,
        category: 'Technology',
        description: record.job_description || '',
        requirements: String(record.required_skills || '')
          .split('|')
          .map((skill) => skill.trim())
          .filter(Boolean),
        location: record.location || 'India',
        employmentType: String(record.employment_type || 'full-time')
          .toLowerCase()
          .replaceAll(' ', '-'),
        salaryRange: {
          min: Number(record.salary_min_lpa) || undefined,
          max: Number(record.salary_max_lpa) || undefined,
          currency: 'INR',
        },
        isExternal: true,
        source: 'dataset',
        sourceName: 'SmartHire Synthetic Demonstration Dataset',
        externalJobId,
        postedAt: new Date(Date.now() - postedDaysAgo * 86400000),
        lastSyncedAt: new Date(),
        status: 'open',
      };

      return {
        updateOne: {
          filter: {
            source: 'dataset',
            externalJobId,
            isExternal: true,
          },
          update: { $set: job },
          upsert: true,
        },
      };
    });

    await connectDB();

    const result = await Job.bulkWrite(operations, { ordered: false });

    console.log('\nJob import completed.');
    console.log(`New jobs: ${result.upsertedCount}`);
    console.log(`Updated jobs: ${result.modifiedCount}`);
    console.log(`Total processed: ${records.length}`);
  } catch (error) {
    console.error('Job import failed:', error.message);
    process.exitCode = 1;
  } finally {
    const mongoose = require('mongoose');
    await mongoose.disconnect();
  }
}

importJobs();
