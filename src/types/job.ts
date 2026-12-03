export const JOB_STATUSES = ['Applied', 'Interview', 'Rejected', 'Offer'] as const;

export type JobStatus = (typeof JOB_STATUSES)[number];

export interface JobApplication {
  id: string;
  company: string;
  role: string;
  date: string;
  status: JobStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateJobInput {
  company: string;
  role: string;
  date: string;
  status: JobStatus;
}

export interface UpdateJobInput {
  status?: JobStatus;
  company?: string;
  role?: string;
  date?: string;
}
