import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import mongoose from 'mongoose';
import {
  JOB_STATUSES,
  type CreateJobInput,
  type JobApplication,
  type JobStatus,
  type UpdateJobInput,
} from '../src/types/job.ts';
import { JobModel, type JobDocument } from './models/Job.ts';

let activeDataDir = path.resolve(process.cwd(), 'data');
let memoryFallbackJobs: JobApplication[] | null = null;

const SEED_APPLICATIONS: Array<Omit<JobApplication, 'id' | 'createdAt' | 'updatedAt'>> = [
  {
    company: 'Stripe',
    role: 'Full Stack Software Engineer',
    date: '2026-11-28',
    status: 'Interview',
  },
  {
    company: 'Linear',
    role: 'Product Engineer',
    date: '2026-11-25',
    status: 'Offer',
  },
  {
    company: 'Vercel',
    role: 'Frontend Platform Engineer',
    date: '2026-11-21',
    status: 'Applied',
  },
  {
    company: 'Figma',
    role: 'Software Engineer, Design Systems',
    date: '2026-11-16',
    status: 'Interview',
  },
  {
    company: 'Datadog',
    role: 'Backend Engineer, Ingestion',
    date: '2026-11-10',
    status: 'Rejected',
  },
  {
    company: 'Notion',
    role: 'Software Engineer, Core Workspace',
    date: '2026-11-04',
    status: 'Applied',
  },
];

let useMongo = false;

function buildSeedJobs(): JobApplication[] {
  const now = Date.now();
  return SEED_APPLICATIONS.map((item, idx) => {
    const ts = new Date(now - idx * 86_400_000).toISOString();
    return {
      id: crypto.randomBytes(12).toString('hex'),
      company: item.company,
      role: item.role,
      date: item.date,
      status: item.status,
      createdAt: ts,
      updatedAt: ts,
    };
  });
}

function serializeMongoDoc(doc: JobDocument): JobApplication {
  return {
    id: doc._id.toString(),
    company: doc.company,
    role: doc.role,
    date: doc.date,
    status: doc.status as JobStatus,
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : new Date().toISOString(),
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : new Date().toISOString(),
  };
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function resolveWritableDataFile(): Promise<string | null> {
  const candidates = [
    activeDataDir,
    path.join(os.tmpdir(), 'roleledger-data'),
  ];

  for (const dir of candidates) {
    try {
      await fs.mkdir(dir, { recursive: true });
      activeDataDir = dir;
      return path.join(dir, 'jobs.json');
    } catch {
      // Try next writable directory
    }
  }
  return null;
}

async function ensureLocalStore(): Promise<JobApplication[]> {
  if (memoryFallbackJobs) {
    return memoryFallbackJobs;
  }

  const dataFile = await resolveWritableDataFile();
  if (!dataFile) {
    memoryFallbackJobs = buildSeedJobs();
    return memoryFallbackJobs;
  }

  try {
    const raw = await fs.readFile(dataFile, 'utf-8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
  } catch {
    // Initialize seed data on first launch
  }

  const seeded = buildSeedJobs();
  try {
    await fs.writeFile(dataFile, JSON.stringify(seeded, null, 2), 'utf-8');
  } catch {
    memoryFallbackJobs = seeded;
  }
  return seeded;
}

async function writeLocalStore(jobs: JobApplication[]): Promise<void> {
  if (memoryFallbackJobs) {
    memoryFallbackJobs = jobs;
    return;
  }

  const dataFile = await resolveWritableDataFile();
  if (!dataFile) {
    memoryFallbackJobs = jobs;
    return;
  }

  try {
    await fs.writeFile(dataFile, JSON.stringify(jobs, null, 2), 'utf-8');
  } catch {
    memoryFallbackJobs = jobs;
  }
}

export async function connectDatabase(): Promise<void> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    useMongo = false;
    await ensureLocalStore();
    console.log('MONGODB_URI not configured; using local JSON persistence in data/jobs.json');
    return;
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    useMongo = true;
    console.log('Connected to MongoDB');
  } catch (err) {
    useMongo = false;
    await ensureLocalStore();
    console.warn(
      'MongoDB connection unavailable; falling back to local JSON persistence in data/jobs.json',
      err instanceof Error ? err.message : ''
    );
  }
}

export function isValidJobId(id: string): boolean {
  if (typeof id !== 'string') return false;
  if (useMongo) {
    return mongoose.Types.ObjectId.isValid(id);
  }
  return /^[a-zA-Z0-9_-]{4,64}$/.test(id);
}

export async function listJobs(filters?: {
  status?: JobStatus;
  search?: string;
}): Promise<JobApplication[]> {
  const statusFilter =
    filters?.status && JOB_STATUSES.includes(filters.status) ? filters.status : undefined;
  const searchFilter = filters?.search?.trim() || '';

  if (useMongo) {
    const query: Record<string, unknown> = {};
    if (statusFilter) {
      query.status = statusFilter;
    }
    if (searchFilter) {
      const safePattern = escapeRegExp(searchFilter);
      query.$or = [
        { company: { $regex: safePattern, $options: 'i' } },
        { role: { $regex: safePattern, $options: 'i' } },
      ];
    }
    const docs = await JobModel.find(query).sort({ date: -1, createdAt: -1 }).lean<JobDocument[]>();
    return docs.map(serializeMongoDoc);
  }

  let jobs = await ensureLocalStore();
  if (statusFilter) {
    jobs = jobs.filter((job) => job.status === statusFilter);
  }
  if (searchFilter) {
    const q = searchFilter.toLowerCase();
    jobs = jobs.filter(
      (job) => job.company.toLowerCase().includes(q) || job.role.toLowerCase().includes(q)
    );
  }
  return [...jobs].sort((a, b) => {
    const dateCmp = b.date.localeCompare(a.date);
    if (dateCmp !== 0) return dateCmp;
    return b.createdAt.localeCompare(a.createdAt);
  });
}

export async function createJob(input: CreateJobInput): Promise<JobApplication> {
  if (useMongo) {
    const created = await JobModel.create({
      company: input.company,
      role: input.role,
      date: input.date,
      status: input.status,
    });
    return serializeMongoDoc(created);
  }

  const jobs = await ensureLocalStore();
  const now = new Date().toISOString();
  const newJob: JobApplication = {
    id: crypto.randomBytes(12).toString('hex'),
    company: input.company,
    role: input.role,
    date: input.date,
    status: input.status,
    createdAt: now,
    updatedAt: now,
  };
  jobs.unshift(newJob);
  await writeLocalStore(jobs);
  return newJob;
}

export async function updateJob(
  id: string,
  updates: UpdateJobInput
): Promise<JobApplication | null> {
  if (!isValidJobId(id)) {
    return null;
  }

  const safePatch: UpdateJobInput = {};
  if (updates.status !== undefined) safePatch.status = updates.status;
  if (updates.company !== undefined) safePatch.company = updates.company;
  if (updates.role !== undefined) safePatch.role = updates.role;
  if (updates.date !== undefined) safePatch.date = updates.date;

  if (useMongo) {
    const updated = await JobModel.findByIdAndUpdate(
      id,
      { $set: safePatch },
      { new: true, runValidators: true }
    ).lean<JobDocument | null>();
    return updated ? serializeMongoDoc(updated) : null;
  }

  const jobs = await ensureLocalStore();
  const index = jobs.findIndex((item) => item.id === id);
  if (index === -1) {
    return null;
  }

  const updatedJob: JobApplication = {
    ...jobs[index],
    ...safePatch,
    updatedAt: new Date().toISOString(),
  };
  jobs[index] = updatedJob;
  await writeLocalStore(jobs);
  return updatedJob;
}

export async function deleteJob(id: string): Promise<boolean> {
  if (!isValidJobId(id)) {
    return false;
  }

  if (useMongo) {
    const deleted = await JobModel.findByIdAndDelete(id);
    return Boolean(deleted);
  }

  const jobs = await ensureLocalStore();
  const next = jobs.filter((item) => item.id !== id);
  if (next.length === jobs.length) {
    return false;
  }
  await writeLocalStore(next);
  return true;
}
