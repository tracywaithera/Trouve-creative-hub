
import React, { useState } from 'react';
import { generateAdvancedPrompt, optimizeInputPrompt } from '../services/geminiService';
import { ResultDisplay } from '../components/ResultDisplay';
import { VoiceInputButton } from '../components/VoiceInputButton';
import { Terminal, Sparkles, Copy, Layout, Wand2, AlertCircle, Loader2 } from 'lucide-react';

export const PromptArchitect: React.FC = () => {
  const [task, setTask] = useState('');
  const [complexity, setComplexity] = useState('Standard');
  const [loading, setLoading] = useState(false);
  const [optimizing, setOptimizing] = useState(false);
  const [result, setResult] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleRefine = async () => {
    if (!task.trim()) return;
    setOptimizing(true);
    try {
      const refined = await optimizeInputPrompt(task, "Complex AI prompt engineering task goal");
      setTask(refined);
    } catch (e) {
      console.error(e);
    } finally {
      setOptimizing(false);
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!task.trim()) return;

    setLoading(true);
    setResult('');
    setErrorMsg(null);

    try {
      const data = await generateAdvancedPrompt(task, complexity);
      setResult(data);
    } catch (error: any) {
      console.error(error);
      setErrorMsg(error.message || "Failed to architect prompt.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-6 md:mb-10">
        <h2 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white mb-3 tracking-tight flex items-center gap-3">
          <Terminal className="w-8 h-8 text-indigo-500" />
          Prompt Architect
        </h2>
        <p className="text-sm md:text-lg text-slate-600 dark:text-slate-400">Engineer master instructions to get the best possible results from AI models.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <form onSubmit={handleGenerate} className="glass-panel p-6 rounded-[2rem] space-y-6 shadow-2xl">
            <div className="relative">
              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-3 flex justify-between items-center">
                Task Goal
                <div className="flex gap-1">
                  <VoiceInputButton onTranscript={(t) => setTask(prev => prev + ' ' + t)} />
                  <button 
                    type="button" 
                    onClick={handleRefine}
                    disabled={optimizing || !task}
                    className="flex items-center gap-1 text-[10px] text-indigo-500 hover:text-indigo-400 transition-colors uppercase font-black tracking-widest bg-indigo-50 dark:bg-indigo-900/20 px-2 py-1 rounded-lg"
                  >
                    {optimizing ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                    Refine
                  </button>
                </div>
              </label>
              <textarea
                value={task}
                onChange={(e) => setTask(e.target.value)}
                placeholder="e.g. Help me analyze customer feedback data and suggest improvements..."
                className="w-full text-sm bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl px-5 py-4 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all h-32 resize-none shadow-inner"
              />
            </div>

            <div>
              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-3">Prompt Complexity</label>
              <div className="grid grid-cols-2 gap-2">
                {['Standard', 'Advanced', 'Multi-Shot', 'Expert'].map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setComplexity(level)}
                    className={`py-3 px-4 rounded-xl text-xs font-bold transition-all border ${complexity === level ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg' : 'bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-indigo-300'}`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !task}
              className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-black py-4 rounded-xl transition-all shadow-xl shadow-indigo-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 group uppercase tracking-widest text-xs"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform" />}
              <span>Architect Prompt</span>
            </button>
          </form>

          {errorMsg && (
            <div className="mt-6 p-5 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl flex items-start gap-4 shadow-lg text-red-600 dark:text-red-300">
               <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0" />
               <p className="text-sm text-red-600 dark:text-red-300 font-bold">{errorMsg}</p>
            </div>
          )}

          <div className="mt-8 space-y-4">
             <div className="p-5 rounded-2xl bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800 shadow-md">
                <h4 className="text-[10px] font-black uppercase text-indigo-600 dark:text-indigo-400 tracking-[0.2em] mb-3">Architecture Components</h4>
                <ul className="text-xs space-y-2 text-indigo-700 dark:text-indigo-300 font-medium">
                   <li className="flex items-center gap-2">• Role & Persona Identification</li>
                   <li className="flex items-center gap-2">• Hierarchical Task Structure</li>
                   <li className="flex items-center gap-2">• Zero-Shot / Few-Shot Examples</li>
                   <li className="flex items-center gap-2">• Constraint Enforcement</li>
                </ul>
             </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          {result || loading ? (
             <ResultDisplay content={result} loading={loading} title="Optimized Blueprint" />
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-600 border-4 border-dashed border-slate-200 dark:border-slate-800 rounded-[3rem] min-h-[400px] bg-slate-50/20 group">
              <Terminal className="w-24 h-24 mb-4 opacity-5" />
              <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-2 tracking-tighter uppercase italic text-slate-900 dark:text-white mb-2 tracking-tighter uppercase italic">Prompt Studio</h3>
              <p className="text-sm max-w-xs text-center leading-relaxed opacity-60 font-medium">
                Describe any task—from coding to creative writing—and we'll generate a high-performance prompt optimized for modern LLMs.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
