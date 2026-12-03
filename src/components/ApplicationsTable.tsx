import { useState } from 'react';
import { Search, Trash2, X } from 'lucide-react';
import { JOB_STATUSES, type JobApplication, type JobStatus } from '../types/job';

type StatusFilter = 'All' | JobStatus;

interface ApplicationsTableProps {
  jobs: JobApplication[];
  isLoading: boolean;
  loadError: string | null;
  statusFilter: StatusFilter;
  searchQuery: string;
  updatingId: string | null;
  deletingId: string | null;
  onFilterChange: (status: StatusFilter) => void;
  onSearchChange: (query: string) => void;
  onStatusChange: (id: string, status: JobStatus) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onRetryLoad: () => void;
  onFocusAddForm: () => void;
}

const STATUS_SELECT_STYLES: Record<JobStatus, string> = {
  Applied: 'bg-slate-50 text-slate-800 border-slate-300',
  Interview: 'bg-amber-50 text-amber-900 border-amber-300',
  Offer: 'bg-emerald-50 text-emerald-900 border-emerald-300',
  Rejected: 'bg-rose-50 text-rose-900 border-rose-300',
};

function formatDisplayDate(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const year = Number(parts[0]);
  const month = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  const parsed = new Date(year, month, day);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

export function ApplicationsTable({
  jobs,
  isLoading,
  loadError,
  statusFilter,
  searchQuery,
  updatingId,
  deletingId,
  onFilterChange,
  onSearchChange,
  onStatusChange,
  onDelete,
  onRetryLoad,
  onFocusAddForm,
}: ApplicationsTableProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredJobs = jobs.filter((job) => {
    const matchesStatus = statusFilter === 'All' || job.status === statusFilter;
    const matchesQuery =
      !normalizedQuery ||
      job.company.toLowerCase().includes(normalizedQuery) ||
      job.role.toLowerCase().includes(normalizedQuery);
    return matchesStatus && matchesQuery;
  });

  const filterOptions: StatusFilter[] = ['All', ...JOB_STATUSES];

  const countForFilter = (option: StatusFilter): number => {
    if (option === 'All') return jobs.length;
    return jobs.filter((j) => j.status === option).length;
  };

  return (
    <section
      aria-label="Applications list"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden"
    >
      <div className="p-4 sm:px-5 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div
          role="tablist"
          aria-label="Filter applications by status"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg self-start"
        >
          {filterOptions.map((option) => {
            const isActive = statusFilter === option;
            return (
              <button
                key={option}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onFilterChange(option)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  isActive
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {option}{' '}
                <span className="ml-1 font-mono text-slate-500 tabular-nums">
                  {countForFilter(option)}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            aria-hidden="true"
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          />
          <input
            type="search"
            aria-label="Search company or role"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search company or role..."
            className="w-full h-9 pl-9 pr-8 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
          />
          {searchQuery && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => onSearchChange('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {loadError ? (
        <div className="p-8 text-center">
          <p className="text-sm font-medium text-rose-700 mb-3">{loadError}</p>
          <button
            type="button"
            onClick={onRetryLoad}
            className="px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 cursor-pointer"
          >
            Retry
          </button>
        </div>
      ) : isLoading ? (
        <div className="divide-y divide-slate-200" aria-busy="true">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div
              key={idx}
              className="px-5 h-12 flex items-center justify-between gap-4"
            >
              <div className="h-4 w-28 bg-slate-100 rounded animate-pulse" />
              <div className="h-4 w-48 bg-slate-100 rounded animate-pulse hidden sm:block" />
              <div className="h-4 w-24 bg-slate-100 rounded animate-pulse" />
              <div className="h-7 w-24 bg-slate-100 rounded animate-pulse" />
            </div>
          ))}
        </div>
      ) : filteredJobs.length === 0 ? (
        <div className="p-10 text-center">
          <h3 className="font-display text-base font-semibold text-slate-900 mb-1">
            {jobs.length === 0
              ? 'No job applications logged yet'
              : 'No matching applications'}
          </h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto mb-4">
            {jobs.length === 0
              ? 'Add your first submitted role above to track interviews, responses, and offers.'
              : 'Try switching the status tab or clearing your search query.'}
          </p>
          {jobs.length === 0 ? (
            <button
              type="button"
              onClick={onFocusAddForm}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 cursor-pointer"
            >
              Add First Application
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                onFilterChange('All');
                onSearchChange('');
              }}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 cursor-pointer"
            >
              Clear Filters
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="py-3 px-5">Company</th>
                  <th className="py-3 px-5">Role</th>
                  <th className="py-3 px-5 text-right">Applied Date</th>
                  <th className="py-3 px-5">Status</th>
                  <th className="py-3 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filteredJobs.map((job) => {
                  const isUpdating = updatingId === job.id;
                  const isDeleting = deletingId === job.id;
                  const isConfirming = confirmDeleteId === job.id;

                  return (
                    <tr
                      key={job.id}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="py-3 px-5 font-semibold text-slate-900 whitespace-nowrap">
                        {job.company}
                      </td>
                      <td className="py-3 px-5 text-slate-700">{job.role}</td>
                      <td className="py-3 px-5 text-right font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                        {formatDisplayDate(job.date)}
                      </td>
                      <td className="py-3 px-5 whitespace-nowrap">
                        <select
                          aria-label={`Status for ${job.company} ${job.role}`}
                          value={job.status}
                          disabled={isUpdating || isDeleting}
                          onChange={(e) =>
                            onStatusChange(job.id, e.target.value as JobStatus)
                          }
                          className={`h-8 px-2.5 text-xs font-medium border rounded-md transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-600 disabled:opacity-60 ${
                            STATUS_SELECT_STYLES[job.status]
                          }`}
                        >
                          {JOB_STATUSES.map((statusOption) => (
                            <option key={statusOption} value={statusOption}>
                              {statusOption}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3 px-5 text-right whitespace-nowrap">
                        {isConfirming ? (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              disabled={isDeleting}
                              onClick={async () => {
                                await onDelete(job.id);
                                setConfirmDeleteId(null);
                              }}
                              className="px-2.5 py-1 text-xs font-medium text-white bg-rose-600 rounded hover:bg-rose-700 disabled:opacity-60 cursor-pointer"
                            >
                              {isDeleting ? 'Deleting...' : 'Confirm'}
                            </button>
                            <button
                              type="button"
                              disabled={isDeleting}
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            aria-label={`Delete application at ${job.company}`}
                            onClick={() => setConfirmDeleteId(job.id)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:text-rose-700 hover:bg-rose-50 rounded-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Delete</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="md:hidden divide-y divide-slate-200">
            {filteredJobs.map((job) => {
              const isUpdating = updatingId === job.id;
              const isDeleting = deletingId === job.id;
              const isConfirming = confirmDeleteId === job.id;

              return (
                <div key={job.id} className="p-4 flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-semibold text-sm text-slate-900">
                        {job.company}
                      </div>
                      <div className="text-sm text-slate-600">{job.role}</div>
                    </div>
                    <span className="font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                      {formatDisplayDate(job.date)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <select
                      aria-label={`Status for ${job.company} ${job.role}`}
                      value={job.status}
                      disabled={isUpdating || isDeleting}
                      onChange={(e) =>
                        onStatusChange(job.id, e.target.value as JobStatus)
                      }
                      className={`h-9 px-3 text-xs font-medium border rounded-md cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-600 ${
                        STATUS_SELECT_STYLES[job.status]
                      }`}
                    >
                      {JOB_STATUSES.map((statusOption) => (
                        <option key={statusOption} value={statusOption}>
                          {statusOption}
                        </option>
                      ))}
                    </select>

                    {isConfirming ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={async () => {
                            await onDelete(job.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-3 py-1.5 text-xs font-medium text-white bg-rose-600 rounded-md"
                        >
                          {isDeleting ? 'Deleting...' : 'Confirm'}
                        </button>
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2.5 py-1.5 text-xs font-medium text-slate-600"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        aria-label={`Delete application at ${job.company}`}
                        onClick={() => setConfirmDeleteId(job.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-rose-700"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
