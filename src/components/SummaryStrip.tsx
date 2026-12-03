import type { JobApplication } from '../types/job';

interface SummaryStripProps {
  jobs: JobApplication[];
  isLoading: boolean;
}

export function SummaryStrip({ jobs, isLoading }: SummaryStripProps) {
  const total = jobs.length;
  const applied = jobs.filter((j) => j.status === 'Applied').length;
  const interviews = jobs.filter((j) => j.status === 'Interview').length;
  const offers = jobs.filter((j) => j.status === 'Offer').length;
  const positiveResponses = interviews + offers;
  const responseRate = total > 0 ? Math.round((positiveResponses / total) * 100) : 0;

  const metrics = [
    {
      label: 'Total Applications',
      value: total.toString(),
      detail: `${applied} awaiting reply`,
    },
    {
      label: 'Active Interviews',
      value: interviews.toString(),
      detail: 'In interview stages',
    },
    {
      label: 'Offers Received',
      value: offers.toString(),
      detail: 'Written or verbal offers',
    },
    {
      label: 'Interview Rate',
      value: `${responseRate}%`,
      detail: `${positiveResponses} of ${total} progressed`,
    },
  ];

  return (
    <section
      id="pipeline-summary"
      aria-label="Pipeline Summary"
      className="bg-white border border-slate-200 rounded-xl grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200"
    >
      {metrics.map((metric) => (
        <div key={metric.label} className="p-5 flex flex-col justify-between gap-1.5">
          <span className="text-xs font-medium text-slate-500">{metric.label}</span>
          {isLoading ? (
            <div className="h-8 w-16 bg-slate-100 rounded animate-pulse" />
          ) : (
            <span className="font-mono text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
              {metric.value}
            </span>
          )}
          <span className="text-xs text-slate-500 tabular-nums">{metric.detail}</span>
        </div>
      ))}
    </section>
  );
}
