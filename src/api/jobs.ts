import type { CreateJobInput, JobApplication, JobStatus } from '../types/job';

async function parseJsonResponse<T>(response: Response): Promise<T> {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      typeof data?.error === 'string' ? data.error : `Request failed (${response.status})`;
    throw new Error(message);
  }
  return data as T;
}

export async function fetchJobs(): Promise<JobApplication[]> {
  const res = await fetch('/api/jobs');
  const data = await parseJsonResponse<{ jobs: JobApplication[] }>(res);
  return data.jobs;
}

export async function createJob(input: CreateJobInput): Promise<JobApplication> {
  const res = await fetch('/api/jobs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const data = await parseJsonResponse<{ job: JobApplication }>(res);
  return data.job;
}

export async function updateJobStatus(id: string, status: JobStatus): Promise<JobApplication> {
  const res = await fetch(`/api/jobs/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  const data = await parseJsonResponse<{ job: JobApplication }>(res);
  return data.job;
}

export async function deleteJob(id: string): Promise<string> {
  const res = await fetch(`/api/jobs/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  const data = await parseJsonResponse<{ deletedId: string }>(res);
  return data.deletedId;
}
