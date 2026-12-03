const bandStyle = {
  Strong: 'bg-green-50 text-green-700',
  Promising: 'bg-amber-50 text-amber-700',
  'Needs practice': 'bg-red-50 text-red-600',
};

function Bar({ label, value }) {
  if (value === null || value === undefined) return null;
  return (
    <div>
      <div className="flex justify-between text-xs text-slate-500 mb-1">
        <span>{label}</span>
        <span>{value}/100</span>
      </div>
      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
        <div className="h-full bg-brand-500" style={{ width: `${Math.min(100, value)}%` }} />
      </div>
    </div>
  );
}

export default function InterviewReport({ summary, audience = 'candidate' }) {
  if (!summary) return null;
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-4">
        <div className="w-20 h-20 rounded-full bg-brand-50 text-brand-700 grid place-items-center font-display font-bold text-2xl">
          {summary.overall}
        </div>
        <div>
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${bandStyle[summary.band] || 'bg-slate-100'}`}>
            {summary.band}
          </span>
          <p className="text-sm text-slate-500 mt-1">
            {summary.answered} answered · {summary.skipped} skipped
          </p>
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <Bar label="Technical" value={summary.technical} />
        <Bar label="Behavioral" value={summary.behavioral} />
        <Bar label="Communication" value={summary.communication} />
      </div>

      {summary.flags?.length > 0 && (
        <p className="text-sm text-red-600 bg-red-50 rounded-lg p-3">
          Integrity flag: {summary.flags.join(', ').replaceAll('_', ' ')}. Review the answers manually.
        </p>
      )}

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <h4 className="font-semibold text-sm mb-1">Covered well</h4>
          <ul className="list-disc pl-5 text-sm text-slate-600">
            {summary.strengths.length ? summary.strengths.map((s) => <li key={s}>{s}</li>) : <li>—</li>}
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-sm mb-1">{audience === 'candidate' ? 'Improve next' : 'Gaps noticed'}</h4>
          <ul className="list-disc pl-5 text-sm text-slate-600">
            {summary.improvements.length ? summary.improvements.map((s) => <li key={s}>{s}</li>) : <li>—</li>}
          </ul>
        </div>
      </div>

      <div className="space-y-3">
        <h4 className="font-semibold text-sm">Question by question</h4>
        {summary.perQuestion.map((q, i) => (
          <details key={i} className="border border-slate-200 rounded-lg p-3">
            <summary className="cursor-pointer text-sm font-medium text-ink">
              {i + 1}. {q.question} <span className="tag ml-2">{q.score}/10</span>
            </summary>
            <p className="text-sm text-slate-600 mt-2"><strong>Answer:</strong> {q.answer || '(skipped)'}</p>
            {q.feedback && <p className="text-sm text-slate-600 mt-1"><strong>Feedback:</strong> {q.feedback}</p>}
            {q.idealAnswer && <p className="text-sm text-slate-500 mt-1"><strong>Model answer:</strong> {q.idealAnswer}</p>}
          </details>
        ))}
      </div>

      <p className="text-xs text-slate-400">{summary.advisory}</p>
    </div>
  );
}
