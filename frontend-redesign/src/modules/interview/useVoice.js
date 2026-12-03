import { useCallback, useEffect, useRef, useState } from 'react';

// Browser-native speech (no API keys, no cost). Works best in Chrome/Edge; degrades gracefully.
export default function useVoice({ onTranscript }) {
  const SR = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
  const canListen = !!SR;
  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const [listening, setListening] = useState(false);
  const recRef = useRef(null);

  const speak = useCallback(
    (text) => {
      if (!canSpeak) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 0.98;
      window.speechSynthesis.speak(u);
    },
    [canSpeak]
  );

  const stopSpeaking = useCallback(() => canSpeak && window.speechSynthesis.cancel(), [canSpeak]);

  const startListening = useCallback(() => {
    if (!SR) return;
    stopSpeaking();
    const rec = new SR();
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.continuous = true;
    rec.onresult = (e) => {
      const text = Array.from(e.results).slice(e.resultIndex).map((r) => r[0].transcript).join(' ');
      if (text.trim()) onTranscript?.(text.trim());
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recRef.current = rec;
    rec.start();
    setListening(true);
  }, [SR, onTranscript, stopSpeaking]);

  const stopListening = useCallback(() => {
    recRef.current?.stop();
    setListening(false);
  }, []);

  useEffect(() => () => { recRef.current?.abort?.(); stopSpeaking(); }, [stopSpeaking]);

  return { canListen, canSpeak, listening, speak, stopSpeaking, startListening, stopListening };
}
