
import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Waves, Zap } from 'lucide-react';

interface VoiceInputButtonProps {
  onTranscript?: (text: string) => void;
  className?: string;
  isGlobal?: boolean;
}

export const VoiceInputButton: React.FC<VoiceInputButtonProps> = ({ onTranscript, className, isGlobal = false }) => {
  const [isListening, setIsListening] = useState(false);
  const [supported, setSupported] = useState(true);
  const [interimText, setInterimText] = useState('');
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSupported(false);
    }
    
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const startListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    recognition.continuous = true; 
    recognition.interimResults = true; 
    recognition.lang = 'en-US';

    recognition.onstart = () => setIsListening(true);
    
    recognition.onresult = (event: any) => {
      let finalTranscript = '';
      let interim = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interim += transcript;
        }
      }

      setInterimText(interim);

      if (finalTranscript) {
        const text = finalTranscript.trim();
        // Global Routing: Populate currently focused element if no specific callback
        if (onTranscript) {
          onTranscript(text);
        } else {
          const activeEl = document.activeElement;
          if (activeEl instanceof HTMLTextAreaElement || activeEl instanceof HTMLInputElement) {
            const start = activeEl.selectionStart || 0;
            const end = activeEl.selectionEnd || 0;
            const val = activeEl.value;
            activeEl.value = val.substring(0, start) + text + " " + val.substring(end);
            // Trigger React change events manually if needed
            activeEl.dispatchEvent(new Event('input', { bubbles: true }));
          }
        }
      }
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error', event.error);
      if (event.error !== 'no-speech') {
        setIsListening(false);
      }
    };

    recognition.onend = () => {
      // Automatic Heartbeat: Restart if we are supposed to be listening
      if (isListening && recognitionRef.current) {
        try {
          recognitionRef.current.start();
        } catch (e) {
          console.debug("Restarting voice engine...");
        }
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const stopListening = () => {
    setIsListening(false);
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    setInterimText('');
  };

  const toggleListening = () => {
    if (!supported) return;
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  if (!supported) return null;

  if (isGlobal) {
    return (
      <div className="flex items-center gap-3">
        {isListening && (
          <div className="hidden lg:flex flex-col items-end animate-fade-in">
            <span className="text-[9px] font-black uppercase tracking-[0.2em] text-indigo-500 mb-1">Listening Continuously</span>
            <div className="text-xs text-slate-400 font-medium italic max-w-[200px] truncate">
              {interimText || "Speak now..."}
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={toggleListening}
          className={`relative group p-3 rounded-2xl transition-all border-2 ${
            isListening 
              ? 'bg-red-500 border-red-400 text-white shadow-2xl shadow-red-500/50 scale-110' 
              : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-indigo-500 hover:text-indigo-500 shadow-xl'
          } ${className}`}
        >
          {isListening ? (
            <div className="relative">
              <Waves className="w-6 h-6 animate-pulse" />
              <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-white rounded-full animate-ping" />
            </div>
          ) : (
            <Mic className="w-6 h-6 group-hover:scale-110 transition-transform" />
          )}
          
          <div className="absolute -bottom-12 right-0 bg-slate-900 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none font-bold uppercase tracking-widest">
            {isListening ? "Stop AI Voice Mode" : "Start Global Voice Mode"}
          </div>
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleListening}
      className={`flex items-center gap-1.5 text-[10px] uppercase font-black tracking-widest px-2.5 py-1 rounded-lg transition-all border ${
        isListening 
          ? 'bg-red-500 border-red-400 text-white shadow-lg shadow-red-500/40' 
          : 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-500 border-indigo-200/50 dark:border-indigo-800/50 hover:bg-indigo-100 dark:hover:bg-indigo-900/40'
      } ${className}`}
    >
      {isListening ? (
        <>
          <Zap className="w-3 h-3 animate-bounce" />
          <span>Active</span>
        </>
      ) : (
        <>
          <Mic className="w-3 h-3" />
          <span>Dictate</span>
        </>
      )}
    </button>
  );
};
