
import React, { useState } from 'react';
import { generateIdeas, optimizeInputPrompt } from '../services/geminiService';
import { ResultDisplay } from '../components/ResultDisplay';
import { VoiceInputButton } from '../components/VoiceInputButton';
import { Sparkles, Loader2 } from 'lucide-react';

export const IdeaGenerator: React.FC = () => {
  const [topic, setTopic] = useState('');
  const [tone, setTone] = useState('Exciting & Viral');
  const [loading, setLoading] = useState(false);
  const [optimizing, setOptimizing] = useState(false);
  const [result, setResult] = useState('');

  const handleRefine = async () => {
    if (!topic.trim()) return;
    setOptimizing(true);
    try {
      const refined = await optimizeInputPrompt(topic, "Viral social media content topic");
      setTopic(refined);
    } catch (e) {
      console.error(e);
    } finally {
      setOptimizing(false);
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;

    setLoading(true);
    setResult(''); // Clear previous
    try {
      const data = await generateIdeas(topic, tone);
      setResult(data);
    } catch (error) {
      console.error(error);
      setResult("Error generating ideas. Please check your API key.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-6 md:mb-8">
        <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white mb-2">Content Idea Lab</h2>
        <p className="text-sm md:text-base text-slate-600 dark:text-slate-400">Transform a vague topic into actionable, viral-worthy content concepts.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 md:gap-8">
        <div className="lg:col-span-1">
          <form onSubmit={handleGenerate} className="glass-panel p-4 md:p-6 rounded-2xl space-y-5 md:space-y-6">
            <div className="relative">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-400 mb-2 flex justify-between items-center">
                Topic or Niche
                <div className="flex gap-1">
                  <VoiceInputButton onTranscript={(t) => setTopic(prev => prev + ' ' + t)} />
                  <button 
                    type="button" 
                    onClick={handleRefine}
                    disabled={optimizing || !topic}
                    className="flex items-center gap-1 text-[10px] text-indigo-500 hover:text-indigo-400 transition-colors uppercase font-black tracking-widest bg-indigo-50 dark:bg-indigo-900/20 px-2 py-1 rounded-lg"
                  >
                    {optimizing ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                    Refine
                  </button>
                </div>
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. Sustainable Fashion"
                className="w-full text-base bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-400 mb-2">Tone & Style</label>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="w-full text-base bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option>Exciting & Viral</option>
                <option>Professional & Educational</option>
                <option>Funny & Relatable</option>
                <option>Controversial & Debate-sparking</option>
                <option>Inspirational & Story-driven</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading || !topic}
              className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold py-3 px-6 rounded-xl transition-all shadow-lg shadow-indigo-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <span>Generating...</span>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  <span>Generate Ideas</span>
                </>
              )}
            </button>
          </form>
        </div>

        <div className="lg:col-span-2">
          {result || loading ? (
             <ResultDisplay content={result} loading={loading} title="Brainstorming" />
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-600 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl min-h-[250px] md:min-h-[300px]">
              <Sparkles className="w-10 h-10 md:w-12 md:h-12 mb-4 opacity-20" />
              <p className="text-sm md:text-base">Enter a topic to start brainstorming</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
