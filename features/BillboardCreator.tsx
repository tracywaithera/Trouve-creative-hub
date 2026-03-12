
import React, { useState } from 'react';
import { generateBillboardConcept, generateImage, optimizeInputPrompt } from '../services/geminiService';
import { ResultDisplay } from '../components/ResultDisplay';
import { VoiceInputButton } from '../components/VoiceInputButton';
import { Columns as BillboardIcon, Sparkles, Wand2, Download, AlertCircle, MapPin, Loader2 } from 'lucide-react';

export const BillboardCreator: React.FC = () => {
  const [topic, setTopic] = useState('');
  const [style, setStyle] = useState('Anamorphic 3D (Break the Frame)');
  const [location, setLocation] = useState('Busy City Intersection');
  const [loading, setLoading] = useState(false);
  const [optimizing, setOptimizing] = useState(false);
  const [result, setResult] = useState('');
  const [imageResult, setImageResult] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleRefine = async () => {
    if (!topic.trim()) return;
    setOptimizing(true);
    try {
      const refined = await optimizeInputPrompt(topic, "High-impact outdoor billboard advertisement with revolutionary 3D elements");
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
    setResult('');
    setImageResult(null);
    setErrorMsg(null);

    try {
      const concept = await generateBillboardConcept(topic, style, location);
      setResult(concept);

      // Extract visual description from the structured result
      const visualDescMatch = concept.match(/\*\*Visual Description\*\*:\s*([\s\S]*?)(?=\n\d\.|\n\*\*|$)/i);
      const visualDesc = visualDescMatch ? visualDescMatch[1].trim() : topic;
      
      const imagePrompt = `Hyper-realistic wide-angle architectural photography of a ${style} billboard in ${location}. Content: ${visualDesc}. 8k resolution, cinematic lighting, ultra-modern urban setting, depth of field.`;
      
      const imageUrl = await generateImage(imagePrompt);
      if (imageUrl) setImageResult(imageUrl);
    } catch (error: any) {
      console.error(error);
      setErrorMsg(error.message || "Failed to architect billboard.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-6 md:mb-10">
        <h2 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white mb-3 tracking-tight flex items-center gap-3">
          <BillboardIcon className="w-8 h-8 text-indigo-500" />
          Billboard Architect
        </h2>
        <p className="text-sm md:text-lg text-slate-600 dark:text-slate-400">Design high-impact outdoor advertisements with revolutionary 3D anamorphic visuals.</p>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 space-y-6">
          <form onSubmit={handleGenerate} className="glass-panel p-6 rounded-[2rem] space-y-6 shadow-2xl border border-white/10">
            <div className="relative">
              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-3 flex justify-between items-center">
                Product / Core Message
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
              <textarea
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Describe your brand's biggest message..."
                className="w-full text-sm bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl px-5 py-4 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all h-32 resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-3">Creative Style</label>
              <select
                value={style}
                onChange={(e) => setStyle(e.target.value)}
                className="w-full text-sm bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl px-5 py-4 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option>Anamorphic 3D (Break the Frame)</option>
                <option>Minimalist Premium (Swiss Style)</option>
                <option>Cyberpunk / Neon (Night Vision)</option>
                <option>Organic & Natural (Living Billboard)</option>
                <option>Hyper-Realistic Photography</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-3">Environment</label>
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full text-sm bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl px-5 py-4 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option>Busy City Intersection</option>
                <option>Coastal Highway (Sunset)</option>
                <option>Modern Airport Terminal</option>
                <option>Luxury Shopping District</option>
                <option>Rural Open Landscape</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading || !topic}
              className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-black py-4 rounded-xl transition-all shadow-xl shadow-indigo-500/20 flex items-center justify-center gap-3 group"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform" />}
              <span className="uppercase tracking-widest text-xs">Generate OOH Concept</span>
            </button>
          </form>

          {errorMsg && (
            <div className="p-5 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl flex items-start gap-4">
               <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0" />
               <p className="text-sm text-red-600 dark:text-red-300 font-bold">{errorMsg}</p>
            </div>
          )}
        </div>

        <div className="lg:col-span-8 space-y-6">
          {imageResult && (
            <div className="glass-panel rounded-[2.5rem] overflow-hidden shadow-2xl animate-fade-in group border border-white/5">
              <div className="bg-slate-50/80 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700 p-4 flex justify-between items-center">
                 <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-2"><MapPin className="w-4 h-4" /> Urban Context Mockup</h3>
                 <button onClick={() => {
                   const link = document.createElement('a');
                   link.href = imageResult;
                   link.download = "billboard-masterpiece.png";
                   link.click();
                 }} className="p-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 shadow-lg">
                   <Download className="w-4 h-4" />
                 </button>
              </div>
              <div className="aspect-[16/9] bg-black relative flex items-center justify-center">
                 <img src={imageResult} className="w-full h-full object-cover transition-transform duration-[5000ms] group-hover:scale-110" alt="Billboard Mockup" />
                 <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />
              </div>
            </div>
          )}

          {result || loading ? (
             <ResultDisplay content={result} loading={loading} title="Creative Blueprint" />
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-600 border-4 border-dashed border-slate-200 dark:border-slate-800 rounded-[3rem] min-h-[450px] bg-slate-50/20">
               <div className="w-20 h-20 bg-indigo-500/10 rounded-full flex items-center justify-center mb-6">
                  <BillboardIcon className="w-10 h-10 text-indigo-500/40" />
               </div>
               <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-2 uppercase italic tracking-tighter">Billboard Studio</h3>
               <p className="text-sm max-w-xs text-center leading-relaxed opacity-60 font-medium px-4">Enter a message and choose an environment to architect a 3D anamorphic outdoor experience.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
