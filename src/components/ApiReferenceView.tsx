import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface EndpointSpec {
  id: string;
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  path: string;
  summary: string;
  sampleRequest: string;
  sampleResponse: string;
}

const ENDPOINTS: EndpointSpec[] = [
  {
    id: 'get-jobs',
    method: 'GET',
    path: '/api/jobs',
    summary: 'Fetch all job applications sorted by applied date (newest first).',
    sampleRequest: 'curl -X GET http://localhost:3000/api/jobs',
    sampleResponse: `{
  "jobs": [
    {
      "id": "674d1a...",
      "company": "Stripe",
      "role": "Full Stack Software Engineer",
      "date": "2026-11-28",
      "status": "Interview"
    }
  ]
}`,
  },
  {
    id: 'post-jobs',
    method: 'POST',
    path: '/api/jobs',
    summary: 'Create a new job application entry in MongoDB.',
    sampleRequest: `curl -X POST http://localhost:3000/api/jobs \\
  -H "Content-Type: application/json" \\
  -d '{"company":"Vercel","role":"Frontend Engineer","date":"2026-12-02","status":"Applied"}'`,
    sampleResponse: `{
  "job": {
    "id": "674d2c...",
    "company": "Vercel",
    "role": "Frontend Engineer",
    "date": "2026-12-02",
    "status": "Applied"
  }
}`,
  },
  {
    id: 'patch-jobs',
    method: 'PATCH',
    path: '/api/jobs/:id',
    summary: 'Update status (Applied, Interview, Rejected, Offer) for an existing entry.',
    sampleRequest: `curl -X PATCH http://localhost:3000/api/jobs/REPLACE_WITH_ID \\
  -H "Content-Type: application/json" \\
  -d '{"status":"Offer"}'`,
    sampleResponse: `{
  "job": {
    "id": "674d2c...",
    "company": "Vercel",
    "role": "Frontend Engineer",
    "date": "2026-12-02",
    "status": "Offer"
  }
}`,
  },
  {
    id: 'delete-jobs',
    method: 'DELETE',
    path: '/api/jobs/:id',
    summary: 'Delete an application entry by ID.',
    sampleRequest: 'curl -X DELETE http://localhost:3000/api/jobs/REPLACE_WITH_ID',
    sampleResponse: `{
  "deletedId": "674d2c..."
}`,
  },
];

const METHOD_COLORS: Record<EndpointSpec['method'], string> = {
  GET: 'text-emerald-700',
  POST: 'text-blue-700',
  PATCH: 'text-amber-700',
  DELETE: 'text-rose-700',
};

export function ApiReferenceView() {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  async function copyText(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1500);
    } catch {
      // Clipboard API unavailable
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          REST API Reference
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">
          Four Express endpoints backed by the Mongoose Job model. Copy any command below to test in Postman, Thunder Client, or your terminal.
        </p>
      </div>

      <div className="space-y-4">
        {ENDPOINTS.map((ep) => {
          const isCopied = copiedId === ep.id;
          return (
            <section
              key={ep.id}
              className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div className="flex items-baseline gap-3">
                  <span
                    className={`font-mono text-xs font-semibold ${METHOD_COLORS[ep.method]}`}
                  >
                    {ep.method}
                  </span>
                  <code className="font-mono text-sm font-semibold text-slate-900">
                    {ep.path}
                  </code>
                </div>
                <button
                  type="button"
                  onClick={() => copyText(ep.id, ep.sampleRequest)}
                  className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer"
                >
                  {isCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copy cURL</span>
                    </>
                  )}
                </button>
              </div>

              <p className="text-sm text-slate-600">{ep.summary}</p>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <div className="text-xs font-medium text-slate-500 mb-1.5">
                    Sample Request
                  </div>
                  <pre className="p-3.5 bg-slate-900 text-slate-100 rounded-lg font-mono text-xs overflow-x-auto leading-relaxed">
                    {ep.sampleRequest}
                  </pre>
                </div>
                <div>
                  <div className="text-xs font-medium text-slate-500 mb-1.5">
                    Sample JSON Response
                  </div>
                  <pre className="p-3.5 bg-slate-50 border border-slate-200 text-slate-800 rounded-lg font-mono text-xs overflow-x-auto leading-relaxed">
                    {ep.sampleResponse}
                  </pre>
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
