import { useCallback, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { answerQuestion, getInterview } from './interview.api';
import InterviewReport from './InterviewReport';
import useVoice from './useVoice';

export default function InterviewRunner({ sessionId, onDone }) {
  const [state, setState] = useState(null); // server view
  const [answer, setAnswer] = useState('');
  const [busy, setBusy] = useState(false);
  const [lastFeedback, setLastFeedback] = useState(null);
  const [summary, setSummary] = useState(null);
  const [voiceOn, setVoiceOn] = useState(false);
  const endRef = useRef(null);

  const appendTranscript = useCallback((t) => setAnswer((prev) => (prev ? `${prev} ${t}` : t)), []);
  const voice = useVoice({ onTranscript: appendTranscript });

  useEffect(() => {
    getInterview(sessionId)
      .then(({ data }) => {
        setState(data.data);
        if (data.data.summary) setSummary(data.data.summary);
      })
      .catch((e) => toast.error(e.response?.data?.message || 'Could not load interview'));
  }, [sessionId]);

  const question = state?.currentQuestion;
  useEffect(() => {
    if (voiceOn && question) voice.speak(question.text);
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question?.id, voiceOn]);

  const submit = async (skip = false) => {
    if (!skip && !answer.trim()) return toast.error('Type or speak your answer first');
    voice.stopListening();
    setBusy(true);
    try {
      const { data } = await answerQuestion(sessionId, { answer, skip });
      const r = data.data;
      setState((prev) => ({
        ...prev,
        status: r.done ? 'completed' : 'in_progress',
        progress: r.progress,
        currentQuestion: r.next,
        transcript: [...prev.transcript, { questionId: prev.currentQuestion.id, question: prev.currentQuestion.text, answer: skip ? '(skipped)' : answer }],
      }));
      setLastFeedback(r.feedback || null);
      setAnswer('');
      if (r.done) {
        if (r.summary) setSummary(r.summary);
        onDone?.();
      }
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to submit answer');
    } finally {
      setBusy(false);
    }
  };

  if (!state) return <p className="text-sm text-slate-400">Loading interview…</p>;

  const finished = state.status === 'completed';
  const pct = state.progress.total ? Math.round((state.progress.answered / state.progress.total) * 100) : 0;

  return (
    <div className="space-y-5">
      <div>
        <div className="flex justify-between text-xs text-slate-500 mb-1">
          <span>{state.meta?.role} · {state.meta?.difficulty}</span>
          <span>{state.progress.answered}/{state.progress.total} answered</span>
        </div>
        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
          <div className="h-full bg-brand-500 transition-all" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div className="space-y-3">
        {state.transcript.map((t, i) => (
          <div key={i} className="space-y-2">
            <p className="bg-brand-50 text-ink rounded-xl rounded-tl-none px-4 py-2 text-sm w-fit max-w-[90%]">🤖 {t.question}</p>
            <p className="bg-slate-100 rounded-xl rounded-tr-none px-4 py-2 text-sm ml-auto w-fit max-w-[90%]">{t.answer}</p>
          </div>
        ))}
        {question && (
          <p className="bg-brand-50 text-ink rounded-xl rounded-tl-none px-4 py-2 text-sm w-fit max-w-[90%] font-medium">
            🤖 {question.text}
          </p>
        )}
        <div ref={endRef} />
      </div>

      {lastFeedback && !finished && (
        <div className="text-sm bg-amber-50 border border-amber-100 rounded-lg p-3 text-slate-700">
          <strong>Feedback on your last answer ({lastFeedback.score}/10):</strong> {lastFeedback.text}
          {lastFeedback.idealAnswer && <p className="text-slate-500 mt-1">Model answer: {lastFeedback.idealAnswer}</p>}
        </div>
      )}

      {!finished && question && (
        <div className="space-y-3">
          <textarea
            className="input-field min-h-[120px]"
            placeholder="Type your answer, or press the microphone and speak…"
            value={answer}
            maxLength={4000}
            onChange={(e) => setAnswer(e.target.value)}
            disabled={busy}
          />
          <div className="flex flex-wrap items-center gap-3">
            <button onClick={() => submit(false)} disabled={busy} className="btn-primary">
              {busy ? 'Evaluating…' : 'Submit answer'}
            </button>
            <button onClick={() => submit(true)} disabled={busy} className="btn-secondary">Skip</button>
            {voice.canListen && (
              <button
                onClick={voice.listening ? voice.stopListening : voice.startListening}
                className={voice.listening ? 'btn-primary bg-red-500 hover:bg-red-600' : 'btn-secondary'}
              >
                {voice.listening ? '⏹ Stop recording' : '🎤 Speak answer'}
              </button>
            )}
            {voice.canSpeak && (
              <label className="text-sm text-slate-600 flex items-center gap-2">
                <input type="checkbox" checked={voiceOn} onChange={(e) => { setVoiceOn(e.target.checked); if (!e.target.checked) voice.stopSpeaking(); }} />
                Read questions aloud
              </label>
            )}
          </div>
        </div>
      )}

      {finished && (
        <div className="card">
          <h3 className="font-display font-bold text-xl text-ink mb-3">
            {summary ? 'Your interview report' : 'Interview submitted'}
          </h3>
          {summary ? (
            <InterviewReport summary={summary} />
          ) : (
            <p className="text-sm text-slate-600">
              Thank you! Your answers were submitted and the recruiter will review them.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
