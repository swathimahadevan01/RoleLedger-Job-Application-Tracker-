import { useState, type FormEvent, type RefObject } from 'react';
import { JOB_STATUSES, type CreateJobInput, type JobStatus } from '../types/job';

interface AddJobFormProps {
  companyInputRef: RefObject<HTMLInputElement | null>;
  onSubmit: (input: CreateJobInput) => Promise<void>;
}

function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function AddJobForm({ companyInputRef, onSubmit }: AddJobFormProps) {
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [date, setDate] = useState(getTodayDateString);
  const [status, setStatus] = useState<JobStatus>('Applied');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    const trimmedCompany = company.trim();
    const trimmedRole = role.trim();

    if (!trimmedCompany) {
      setErrorMessage('Enter a company name.');
      companyInputRef.current?.focus();
      return;
    }

    if (!trimmedRole) {
      setErrorMessage('Enter the role title.');
      return;
    }

    if (!date) {
      setErrorMessage('Select the application date.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        company: trimmedCompany,
        role: trimmedRole,
        date,
        status,
      });
      setCompany('');
      setRole('');
      setDate(getTodayDateString());
      setStatus('Applied');
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Could not save application.'
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section
      aria-label="Add job application"
      className="bg-white border border-slate-200 rounded-xl p-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 mb-4">
        <h2 className="font-display text-base font-semibold text-slate-900">
          Log New Application
        </h2>
        <span className="text-xs text-slate-500">
          Saved directly via POST /api/jobs
        </span>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end"
      >
        <div className="lg:col-span-3">
          <label
            htmlFor="job-company"
            className="block text-xs font-medium text-slate-700 mb-1.5"
          >
            Company
          </label>
          <input
            ref={companyInputRef}
            id="job-company"
            name="company"
            type="text"
            maxLength={120}
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="e.g. Stripe"
            className="w-full h-10 px-3 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
          />
        </div>

        <div className="lg:col-span-4">
          <label
            htmlFor="job-role"
            className="block text-xs font-medium text-slate-700 mb-1.5"
          >
            Role
          </label>
          <input
            id="job-role"
            name="role"
            type="text"
            maxLength={140}
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="e.g. Full Stack Engineer"
            className="w-full h-10 px-3 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
          />
        </div>

        <div className="lg:col-span-2">
          <label
            htmlFor="job-date"
            className="block text-xs font-medium text-slate-700 mb-1.5"
          >
            Applied Date
          </label>
          <input
            id="job-date"
            name="date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full h-10 px-3 font-mono text-sm text-slate-900 bg-white border border-slate-300 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
          />
        </div>

        <div className="lg:col-span-2">
          <label
            htmlFor="job-status"
            className="block text-xs font-medium text-slate-700 mb-1.5"
          >
            Status
          </label>
          <select
            id="job-status"
            name="status"
            value={status}
            onChange={(e) => setStatus(e.target.value as JobStatus)}
            className="w-full h-10 px-3 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
          >
            {JOB_STATUSES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-1 sm:col-span-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-10 px-4 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            {isSubmitting ? 'Saving...' : 'Add'}
          </button>
        </div>
      </form>

      {errorMessage && (
        <p role="alert" className="mt-3 text-xs font-medium text-rose-700">
          {errorMessage}
        </p>
      )}
    </section>
  );
}
