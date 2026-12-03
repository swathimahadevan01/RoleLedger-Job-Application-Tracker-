import { Router, type Request, type Response } from 'express';
import { JOB_STATUSES, type JobStatus, type UpdateJobInput } from '../../src/types/job.ts';
import { createJob, deleteJob, isValidJobId, listJobs, updateJob } from '../db.ts';

const router = Router();
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function asTrimmedString(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function isValidStatus(value: unknown): value is JobStatus {
  return typeof value === 'string' && (JOB_STATUSES as readonly string[]).includes(value);
}

// 1. GET /api/jobs — View all job applications (with optional status & search filters)
router.get('/', async (req: Request, res: Response) => {
  try {
    const rawStatus = typeof req.query.status === 'string' ? req.query.status : undefined;
    const rawSearch = typeof req.query.q === 'string' ? req.query.q : undefined;

    if (rawStatus && rawStatus !== 'All' && !isValidStatus(rawStatus)) {
      res.status(400).json({ error: 'Invalid status filter' });
      return;
    }

    const jobs = await listJobs({
      status: rawStatus && rawStatus !== 'All' ? (rawStatus as JobStatus) : undefined,
      search: rawSearch,
    });

    res.json({ jobs });
  } catch (error) {
    console.error('Failed to list jobs:', error);
    res.status(500).json({ error: 'Unable to fetch job applications' });
  }
});

// 2. POST /api/jobs — Add a new job application
router.post('/', async (req: Request, res: Response) => {
  try {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid request body' });
      return;
    }

    const company = asTrimmedString(body.company);
    const role = asTrimmedString(body.role);
    const date = asTrimmedString(body.date);
    const rawStatus = body.status ?? 'Applied';

    if (!company || company.length > 120) {
      res.status(400).json({ error: 'Company name is required (max 120 characters)' });
      return;
    }

    if (!role || role.length > 140) {
      res.status(400).json({ error: 'Role title is required (max 140 characters)' });
      return;
    }

    if (!date || !DATE_PATTERN.test(date)) {
      res.status(400).json({ error: 'Valid application date (YYYY-MM-DD) is required' });
      return;
    }

    if (!isValidStatus(rawStatus)) {
      res.status(400).json({
        error: 'Status must be one of: Applied, Interview, Rejected, Offer',
      });
      return;
    }

    const job = await createJob({
      company,
      role,
      date,
      status: rawStatus,
    });

    res.status(201).json({ job });
  } catch (error) {
    console.error('Failed to create job:', error);
    res.status(500).json({ error: 'Unable to save job application' });
  }
});

// 3. PATCH /api/jobs/:id (and PUT alias) — Update application status or fields
async function handleUpdate(req: Request, res: Response) {
  try {
    const id = req.params.id;
    if (!isValidJobId(id)) {
      res.status(400).json({ error: 'Invalid application ID' });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid request body' });
      return;
    }

    const updates: UpdateJobInput = {};

    if (body.status !== undefined) {
      if (!isValidStatus(body.status)) {
        res.status(400).json({
          error: 'Status must be one of: Applied, Interview, Rejected, Offer',
        });
        return;
      }
      updates.status = body.status;
    }

    if (body.company !== undefined) {
      const company = asTrimmedString(body.company);
      if (!company || company.length > 120) {
        res.status(400).json({ error: 'Company name must be 1–120 characters' });
        return;
      }
      updates.company = company;
    }

    if (body.role !== undefined) {
      const role = asTrimmedString(body.role);
      if (!role || role.length > 140) {
        res.status(400).json({ error: 'Role title must be 1–140 characters' });
        return;
      }
      updates.role = role;
    }

    if (body.date !== undefined) {
      const date = asTrimmedString(body.date);
      if (!date || !DATE_PATTERN.test(date)) {
        res.status(400).json({ error: 'Date must use YYYY-MM-DD format' });
        return;
      }
      updates.date = date;
    }

    if (Object.keys(updates).length === 0) {
      res.status(400).json({ error: 'No valid update fields provided' });
      return;
    }

    const updated = await updateJob(id, updates);
    if (!updated) {
      res.status(404).json({ error: 'Job application not found' });
      return;
    }

    res.json({ job: updated });
  } catch (error) {
    console.error('Failed to update job:', error);
    res.status(500).json({ error: 'Unable to update job application' });
  }
}

router.patch('/:id', handleUpdate);
router.put('/:id', handleUpdate);

// 4. DELETE /api/jobs/:id — Delete a job application entry
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const id = req.params.id;
    if (!isValidJobId(id)) {
      res.status(400).json({ error: 'Invalid application ID' });
      return;
    }

    const deleted = await deleteJob(id);
    if (!deleted) {
      res.status(404).json({ error: 'Job application not found' });
      return;
    }

    res.json({ deletedId: id });
  } catch (error) {
    console.error('Failed to delete job:', error);
    res.status(500).json({ error: 'Unable to delete job application' });
  }
});

export default router;
