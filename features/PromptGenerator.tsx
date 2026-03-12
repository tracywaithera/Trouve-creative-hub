
import React, { useState } from 'react';
import { generateImagePrompt, generateImage, optimizeInputPrompt } from '../services/geminiService';
import { ResultDisplay } from '../components/ResultDisplay';
import { VoiceInputButton } from '../components/VoiceInputButton';
import { Image as ImageIcon, Wand2, Download, AlertTriangle, Sparkles, Loader2 } from 'lucide-react';

export const PromptGenerator: React.FC = () => {
  const [concept, setConcept] = useState('');
  const [style, setStyle] = useState('Photorealistic 8k');
  const [loading, setLoading] = useState(false);
  const [optimizing, setOptimizing] = useState(false);
  const [result, setResult] = useState('');
  const [imageResult, setImageResult] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleRefine = async () => {
    if (!concept.trim()) return;
    setOptimizing(true);
    try {
      const refined = await optimizeInputPrompt(concept, "Detailed visual concept for AI image generation");
      setConcept(refined);
    } catch (e) {
      console.error(e);
    } finally {
      setOptimizing(false);
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!concept.trim()) return;

    setLoading(true);
    setResult('');
    setImageResult(null);
    setErrorMsg(null);

    let textPrompt = '';

    try {
      textPrompt = await generateImagePrompt(concept, style);
      setResult(textPrompt);
    } catch (error: any) {
      console.error(error);
      setErrorMsg(error.message || "Failed to create prompt");
      setLoading(false);
      return;
    }

    try {
      const imageBase64 = await generateImage(textPrompt);
      setImageResult(imageBase64);
    } catch (error: any) {
      console.error(error);
      setErrorMsg(`Image Generation Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const downloadImage = () => {
    if (imageResult) {
      const link = document.createElement('a');
      link.href = imageResult;
      link.download = `trouve-generated-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-6 md:mb-8">
        <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white mb-2 tracking-tight flex items-center gap-3">
          <ImageIcon className="w-8 h-8 text-indigo-500" />
          AI Image Studio
        </h2>
        <p className="text-sm md:text-base text-slate-600 dark:text-slate-400">Transform ideas into professional prompts and generate stunning visuals instantly.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 md:gap-8">
        <div className="lg:col-span-1">
          <form onSubmit={handleGenerate} className="glass-panel p-4 md:p-6 rounded-3xl space-y-5 md:space-y-6 shadow-2xl">
            <div className="relative">
              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2 flex justify-between items-center">
                Visual Concept
                <div className="flex gap-1">
                  <VoiceInputButton onTranscript={(t) => setConcept(prev => prev + ' ' + t)} />
                  <button 
                    type="button" 
                    onClick={handleRefine}
                    disabled={optimizing || !concept}
                    className="flex items-center gap-1 text-[10px] text-indigo-500 hover:text-indigo-400 transition-colors uppercase font-black tracking-widest bg-indigo-50 dark:bg-indigo-900/20 px-2 py-1 rounded-lg"
                  >
                    {optimizing ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                    Refine
                  </button>
                </div>
              </label>
              <textarea
                value={concept}
                onChange={(e) => setConcept(e.target.value)}
                placeholder="Describe what you want to see..."
                className="w-full text-sm bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-pink-500 transition-all h-28 md:h-32 resize-none shadow-inner"
              />
            </div>

            <div>
              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Artistic Style</label>
              <select
                value={style}
                onChange={(e) => setStyle(e.target.value)}
                className="w-full text-sm font-bold bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-pink-500"
              >
                <option>Photorealistic 8k</option>
                <option>Cyberpunk / Neon</option>
                <option>Cinematic Film Still</option>
                <option>3D Render (Pixar Style)</option>
                <option>Oil Painting</option>
                <option>Minimalist Vector Art</option>
                <option>Vintage 1950s Poster</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading || !concept}
              className="w-full bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-500 hover:to-rose-500 text-white font-black py-4 rounded-xl transition-all shadow-xl shadow-pink-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 uppercase tracking-widest text-xs"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <Wand2 className="w-5 h-5" />
                  <span>Generate Image</span>
                </>
              )}
            </button>
          </form>
          
          {errorMsg && (
            <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl flex items-start gap-3 shadow-lg">
               <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
               <p className="text-sm text-red-600 dark:text-red-300 font-bold">{errorMsg}</p>
            </div>
          )}
        </div>

        <div className="lg:col-span-2 space-y-6">
          {imageResult && (
            <div className="w-full glass-panel rounded-3xl overflow-hidden shadow-2xl animate-fade-in-up border border-pink-500/10">
              <div className="bg-slate-50/80 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700 p-3 md:p-4 flex justify-between items-center">
                <h3 className="font-black text-slate-800 dark:text-slate-200 text-[10px] uppercase tracking-widest">Image Result</h3>
                <button 
                  onClick={downloadImage}
                  className="p-2 bg-pink-600 text-white rounded-xl hover:bg-pink-500 transition-all shadow-lg shadow-pink-500/20"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>
              <div className="p-2 md:p-4 flex justify-center bg-slate-900/5 dark:bg-black/20">
                 <img src={imageResult} alt="Generated result" className="rounded-2xl max-h-[500px] w-auto shadow-2xl" />
              </div>
            </div>
          )}

          {result || loading ? (
             <ResultDisplay content={result} loading={loading} title="Used Prompt" />
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-600 border-4 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl min-h-[300px] bg-slate-50/20">
              <ImageIcon className="w-20 h-20 mb-4 opacity-5" />
              <h3 className="text-xl font-black uppercase italic tracking-tighter text-slate-900 dark:text-white">Image Studio</h3>
              <p className="text-sm max-w-xs text-center leading-relaxed opacity-60 font-medium mt-2">Describe a scene to generate an image and see the optimized prompt blueprint.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
