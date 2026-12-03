import { useCallback, useEffect, useRef, useState } from 'react';
import { createJob, deleteJob, fetchJobs, updateJobStatus } from './api/jobs';
import { AddJobForm } from './components/AddJobForm';
import { ApiReferenceView } from './components/ApiReferenceView';
import { ApplicationsTable } from './components/ApplicationsTable';
import { BuildPlanView } from './components/BuildPlanView';
import { Navbar, type ActiveView } from './components/Navbar';
import { SummaryStrip } from './components/SummaryStrip';
import type { CreateJobInput, JobApplication, JobStatus } from './types/job';

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('applications');
  const [jobs, setJobs] = useState<JobApplication[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'All' | JobStatus>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const companyInputRef = useRef<HTMLInputElement | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);

  const showFeedback = useCallback(
    (type: 'success' | 'error', message: string) => {
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
      setFeedback({ type, message });
      feedbackTimerRef.current = window.setTimeout(() => {
        setFeedback(null);
      }, 3500);
    },
    []
  );

  const loadAllJobs = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const data = await fetchJobs();
      setJobs(data);
    } catch (error) {
      setLoadError(
        error instanceof Error ? error.message : 'Unable to load job applications.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAllJobs();
    return () => {
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
    };
  }, [loadAllJobs]);

  function handleFocusAddForm() {
    setActiveView('applications');
    window.setTimeout(() => {
      companyInputRef.current?.focus();
      companyInputRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }, 50);
  }

  function handleJumpToSummary() {
    setActiveView('applications');
    window.setTimeout(() => {
      document.getElementById('pipeline-summary')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 50);
  }

  async function handleAddJob(input: CreateJobInput) {
    const created = await createJob(input);
    setJobs((prev) => [created, ...prev]);
    showFeedback('success', `Added ${created.company} (${created.role}).`);
  }

  async function handleStatusChange(id: string, status: JobStatus) {
    setUpdatingId(id);
    try {
      const updated = await updateJobStatus(id, status);
      setJobs((prev) => prev.map((item) => (item.id === id ? updated : item)));
      showFeedback(
        'success',
        `Updated ${updated.company} status to ${updated.status}.`
      );
    } catch (error) {
      showFeedback(
        'error',
        error instanceof Error ? error.message : 'Failed to update status.'
      );
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleDeleteJob(id: string) {
    setDeletingId(id);
    const target = jobs.find((item) => item.id === id);
    try {
      await deleteJob(id);
      setJobs((prev) => prev.filter((item) => item.id !== id));
      showFeedback(
        'success',
        target ? `Removed ${target.company} entry.` : 'Removed application entry.'
      );
    } catch (error) {
      showFeedback(
        'error',
        error instanceof Error ? error.message : 'Failed to delete entry.'
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar
        activeView={activeView}
        onSelectView={setActiveView}
        onJumpToSummary={handleJumpToSummary}
        onPrimaryAdd={handleFocusAddForm}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {feedback && (
          <div
            role="status"
            aria-live="polite"
            className={`mb-6 px-4 py-3 rounded-lg border text-sm font-medium flex items-center justify-between gap-4 ${
              feedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-rose-50 border-rose-200 text-rose-900'
            }`}
          >
            <span>{feedback.message}</span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="text-xs underline underline-offset-2 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {activeView === 'applications' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
                  Job Applications
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                  Track submitted roles, interview stages, and offers in one place.
                </p>
              </div>
              <div className="text-xs text-slate-500 tabular-nums">
                {jobs.length} total entries
              </div>
            </div>

            <SummaryStrip jobs={jobs} isLoading={isLoading} />

            <AddJobForm
              companyInputRef={companyInputRef}
              onSubmit={handleAddJob}
            />

            <ApplicationsTable
              jobs={jobs}
              isLoading={isLoading}
              loadError={loadError}
              statusFilter={statusFilter}
              searchQuery={searchQuery}
              updatingId={updatingId}
              deletingId={deletingId}
              onFilterChange={setStatusFilter}
              onSearchChange={setSearchQuery}
              onStatusChange={handleStatusChange}
              onDelete={handleDeleteJob}
              onRetryLoad={loadAllJobs}
              onFocusAddForm={handleFocusAddForm}
            />
          </div>
        )}

        {activeView === 'plan' && <BuildPlanView />}

        {activeView === 'api' && <ApiReferenceView />}
      </main>

      <footer className="border-t border-slate-200 bg-white py-5">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>RoleLedger · React, Express &amp; MongoDB</span>
          <span>GET · POST · PATCH · DELETE /api/jobs</span>
        </div>
      </footer>
    </div>
  );
}
