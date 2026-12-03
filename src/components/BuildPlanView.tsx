import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';

interface PlanStep {
  id: string;
  time: string;
  task: string;
  details: string;
}

const ONE_DAY_PLAN: PlanStep[] = [
  {
    id: 'step-setup',
    time: '1 hr',
    task: 'Set up React (Vite), Express and MongoDB Atlas (free tier)',
    details:
      'Initialize Vite React client, Express server entry point, and connect Mongoose using MONGODB_URI from environment secrets.',
  },
  {
    id: 'step-model-routes',
    time: '2 hrs',
    task: 'Create the job model and 4 REST API routes',
    details:
      'Define the Mongoose Job schema (company, role, date, status) with enum validation and wire GET, POST, PATCH, and DELETE endpoints.',
  },
  {
    id: 'step-postman',
    time: '1 hr',
    task: 'Test the routes in Postman or Thunder Client',
    details:
      'Verify status codes (200, 201, 400, 404), payload validation, and MongoDB document persistence across all 4 CRUD operations.',
  },
  {
    id: 'step-react',
    time: '3 hrs',
    task: 'Build the React form and list, then connect the API',
    details:
      'Create the quick-add form, status filter tabs, search bar, inline status dropdown, and delete confirmation backed by typed fetch helpers.',
  },
  {
    id: 'step-polish',
    time: '1 hr',
    task: 'Add basic styling, a README and push to GitHub',
    details:
      'Refine typography, responsive table layout, and document environment setup, API endpoints, and architecture in README.md.',
  },
];

const INTERVIEW_POINTS = [
  {
    title: 'Data Modeling & Validation',
    body: 'Mongoose enforces schema rules at the model layer (required fields, trimmed strings, YYYY-MM-DD date check, and an enum for Applied, Interview, Rejected, and Offer), while Express routes sanitize input types before touching the database.',
  },
  {
    title: 'Clean REST Resource Design',
    body: 'All four operations map directly to HTTP semantics on /api/jobs: GET lists sorted records, POST returns 201 Created, PATCH /:id updates status cleanly without replacing the whole document, and DELETE /:id removes entries.',
  },
  {
    title: 'Responsive Client State',
    body: 'React keeps a single source of truth for applications, filters client-side for zero-latency search and tab switching, and updates counts in real time as statuses change.',
  },
];

const STORAGE_KEY = 'roleledger_one_day_plan_done';

export function BuildPlanView() {
  const [completedIds, setCompletedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(completedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [completedIds]);

  function toggleStep(id: string) {
    setCompletedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          One-Day Build Plan
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">
          An 8-hour focused roadmap for building, testing, and explaining this full-stack MERN job tracker in technical interviews.
        </p>
      </div>

      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Schedule Breakdown
          </h2>
          <span className="font-mono text-xs text-slate-500 tabular-nums">
            {completedIds.length} / {ONE_DAY_PLAN.length} completed
          </span>
        </div>

        <div className="divide-y divide-slate-200">
          {ONE_DAY_PLAN.map((step) => {
            const isDone = completedIds.includes(step.id);
            return (
              <div
                key={step.id}
                className="p-5 flex items-start gap-4 hover:bg-slate-50/70 transition-colors"
              >
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={isDone}
                  aria-label={`Mark "${step.task}" as ${isDone ? 'incomplete' : 'complete'}`}
                  onClick={() => toggleStep(step.id)}
                  className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    isDone
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : 'bg-white border-slate-300 hover:border-slate-400'
                  }`}
                >
                  {isDone && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                </button>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="font-mono text-xs font-semibold text-blue-700 tabular-nums">
                      {step.time}
                    </span>
                    <span
                      className={`text-sm font-semibold ${
                        isDone ? 'line-through text-slate-400' : 'text-slate-900'
                      }`}
                    >
                      {step.task}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                    {step.details}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <h2 className="font-display text-base font-semibold text-slate-900 mb-4">
          Interview Talking Points
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {INTERVIEW_POINTS.map((point) => (
            <div key={point.title} className="space-y-1.5">
              <h3 className="text-sm font-semibold text-slate-900">{point.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{point.body}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
