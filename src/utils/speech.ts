let activeAudio: HTMLAudioElement | null = null;

export function isSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    (('speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined') ||
      typeof Audio !== 'undefined')
  );
}

function playFallbackAudio(
  text: string,
  lang: 'en-US' | 'uk-UA',
  onEnd?: () => void,
  onError?: (msg: string) => void
): boolean {
  if (typeof Audio === 'undefined' || (typeof navigator !== 'undefined' && !navigator.onLine)) {
    onError?.('У цьому вбудованому вікні немає системного голосу. Відкрийте http://127.0.0.1:5173 у Chrome/Edge.');
    onEnd?.();
    return false;
  }

  try {
    const tl = lang.startsWith('uk') ? 'uk' : 'en';
    const url = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${tl}&q=${encodeURIComponent(
      text.slice(0, 200)
    )}`;
    const audio = new Audio(url);
    activeAudio = audio;
    audio.onended = () => {
      if (activeAudio === audio) activeAudio = null;
      onEnd?.();
    };
    audio.onerror = () => {
      if (activeAudio === audio) activeAudio = null;
      onError?.('Браузер заблокував озвучку. Відкрийте сайт у звичайному браузері (Chrome/Edge).');
      onEnd?.();
    };
    void audio.play().catch(() => {
      if (activeAudio === audio) activeAudio = null;
      onError?.('Не вдалося відтворити звук у цьому вікні. Спробуйте в Chrome або Edge.');
      onEnd?.();
    });
    return true;
  } catch {
    onEnd?.();
    return false;
  }
}

export function speakText(
  text: string,
  lang: 'en-US' | 'uk-UA' = 'en-US',
  onEnd?: () => void,
  onError?: (msg: string) => void
): boolean {
  if (!text.trim()) return false;
  stopSpeaking();

  const hasWebSpeech =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined';

  if (!hasWebSpeech) {
    return playFallbackAudio(text, lang, onEnd, onError);
  }

  try {
    const synth = window.speechSynthesis;
    const voices = synth.getVoices();

    // In some embedded webviews getVoices() is empty and speechSynthesis is silent;
    // try Web Speech first, and if it doesn't start within 450ms, fall back to Audio TTS.
    let started = false;
    const fallbackTimer = window.setTimeout(() => {
      if (!started && !synth.speaking) {
        try {
          synth.cancel();
        } catch {
          // ignore
        }
        playFallbackAudio(text, lang, onEnd, onError);
      }
    }, 450);

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = 0.94;
    utterance.pitch = 1;
    utterance.volume = 1;

    const langPrefix = lang.slice(0, 2).toLowerCase();
    const matched =
      voices.find((v) => v.lang.toLowerCase() === lang.toLowerCase()) ??
      voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));
    if (matched) {
      utterance.voice = matched;
    }

    utterance.onstart = () => {
      started = true;
      window.clearTimeout(fallbackTimer);
    };
    utterance.onend = () => {
      window.clearTimeout(fallbackTimer);
      onEnd?.();
    };
    utterance.onerror = () => {
      window.clearTimeout(fallbackTimer);
      if (!started) {
        playFallbackAudio(text, lang, onEnd, onError);
      } else {
        onEnd?.();
      }
    };

    if (synth.paused) {
      synth.resume();
    }
    synth.speak(utterance);
    return true;
  } catch {
    return playFallbackAudio(text, lang, onEnd, onError);
  }
}

export function stopSpeaking(): void {
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.src = '';
    } catch {
      // ignore
    }
    activeAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // ignore
    }
  }
}
