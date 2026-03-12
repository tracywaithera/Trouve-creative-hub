
import React, { useState } from 'react';
import { generateCaption, generateMultiPlatformCaptions, optimizeInputPrompt } from '../services/geminiService';
import { Platform } from '../types';
import { ResultDisplay } from '../components/ResultDisplay';
import { VoiceInputButton } from '../components/VoiceInputButton';
import { MessageSquare, Hash, Layers, LayoutGrid, Sparkles, Loader2 } from 'lucide-react';

export const CaptionGenerator: React.FC = () => {
  const [content, setContent] = useState('');
  const [platform, setPlatform] = useState<Platform>(Platform.INSTAGRAM);
  const [mood, setMood] = useState('Engaging');
  const [isMulti, setIsMulti] = useState(true);
  const [loading, setLoading] = useState(false);
  const [optimizing, setOptimizing] = useState(false);
  const [result, setResult] = useState('');

  const handleRefine = async () => {
    if (!content.trim()) return;
    setOptimizing(true);
    try {
      const refined = await optimizeInputPrompt(content, "Comprehensive social media campaign or post goal");
      setContent(refined);
    } catch (e) {
      console.error(e);
    } finally {
      setOptimizing(false);
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    setLoading(true);
    setResult('');
    try {
      if (isMulti) {
        const data = await generateMultiPlatformCaptions(content, mood);
        setResult(data);
      } else {
        const data = await generateCaption(content, platform, mood);
        setResult(data);
      }
    } catch (error) {
      console.error(error);
      setResult("Error generating social media content.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-6 md:mb-8">
        <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white mb-2 tracking-tight flex items-center gap-3">
          <MessageSquare className="w-8 h-8 text-indigo-500" />
          Social Presence Engine
        </h2>
        <p className="text-sm md:text-base text-slate-600 dark:text-slate-400">Generate a complete social media presence across all platforms in seconds.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 md:gap-8">
        <div className="lg:col-span-1">
          <form onSubmit={handleGenerate} className="glass-panel p-4 md:p-6 rounded-3xl space-y-5 md:space-y-6 shadow-2xl">
            <div className="relative">
              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2 flex justify-between items-center">
                Campaign Goal
                <div className="flex gap-1">
                  <VoiceInputButton onTranscript={(t) => setContent(prev => prev + ' ' + t)} />
                  <button 
                    type="button" 
                    onClick={handleRefine}
                    disabled={optimizing || !content}
                    className="flex items-center gap-1 text-[10px] text-indigo-500 hover:text-indigo-400 transition-colors uppercase font-black tracking-widest bg-indigo-50 dark:bg-indigo-900/20 px-2 py-1 rounded-lg"
                  >
                    {optimizing ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                    Refine
                  </button>
                </div>
              </label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="e.g. Launching my organic skincare line for athletes..."
                className="w-full text-sm bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-sky-500 transition-all h-28 resize-none"
              />
            </div>

            <div className="flex items-center justify-between bg-sky-50 dark:bg-sky-900/20 p-3 rounded-xl border border-sky-100 dark:border-sky-800 shadow-inner">
                <div className="flex flex-col">
                  <span className="text-xs font-black uppercase text-sky-900 dark:text-sky-200">Full Presence Mode</span>
                  <span className="text-[10px] text-sky-700 dark:text-sky-400 font-medium italic">All platforms at once</span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsMulti(!isMulti)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    isMulti ? 'bg-sky-600' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span className={`${isMulti ? 'translate-x-6' : 'translate-x-1'} inline-block h-4 w-4 transform rounded-full bg-white transition-transform`} />
                </button>
            </div>

            {!isMulti && (
              <div>
                <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Platform</label>
                <select
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value as Platform)}
                  className="w-full text-sm bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                >
                  {Object.values(Platform).map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Mood / Tone</label>
              <select
                value={mood}
                onChange={(e) => setMood(e.target.value)}
                className="w-full text-sm bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                <option>Engaging & Viral</option>
                <option>Professional & Authority</option>
                <option>Luxury & Exclusive</option>
                <option>Funny & Witty</option>
                <option>Urgent & Direct (Sales)</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading || !content}
              className="w-full bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 text-white font-black py-4 rounded-xl transition-all shadow-xl shadow-sky-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 uppercase tracking-widest text-xs"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  {isMulti ? <LayoutGrid className="w-5 h-5" /> : <MessageSquare className="w-5 h-5" />}
                  <span>{isMulti ? 'Generate All Platforms' : 'Generate Single Caption'}</span>
                </>
              )}
            </button>
          </form>
        </div>

        <div className="lg:col-span-2">
          {result || loading ? (
             <ResultDisplay content={result} loading={loading} title={isMulti ? "Multi-Platform Campaign" : "Social Caption"} />
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-600 border-4 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl min-h-[400px] bg-slate-50/20">
              <Hash className="w-16 h-16 mb-4 opacity-5" />
              <h3 className="text-xl font-black uppercase italic tracking-tighter text-slate-900 dark:text-white">Copy Studio</h3>
              <p className="text-sm max-w-xs text-center leading-relaxed opacity-60 font-medium mt-2">Your social media strategy will appear here. Try "All Platforms" mode for a comprehensive kit.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
