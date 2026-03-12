
import React, { useState } from 'react';
import { generateAdCopy, generateAdVisualPrompt, generateImage, optimizeInputPrompt } from '../services/geminiService';
import { AdFormat } from '../types';
import { ResultDisplay } from '../components/ResultDisplay';
import { VoiceInputButton } from '../components/VoiceInputButton';
import { Megaphone, Target, Image as ImageIcon, Download, Sparkles, Loader2, AlertCircle } from 'lucide-react';

export const AdCreator: React.FC = () => {
  const [product, setProduct] = useState('');
  const [audience, setAudience] = useState('');
  const [format, setFormat] = useState<AdFormat>(AdFormat.FACEBOOK_FEED);
  
  const [loading, setLoading] = useState(false);
  const [optimizing, setOptimizing] = useState(false);
  const [visualLoading, setVisualLoading] = useState(false);
  const [result, setResult] = useState('');
  const [adImage, setAdImage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleRefine = async () => {
    if (!product.trim()) return;
    setOptimizing(true);
    try {
      const refined = await optimizeInputPrompt(product, "High-converting product or service advertisement campaign");
      setProduct(refined);
    } catch (e) {
      console.error(e);
    } finally {
      setOptimizing(false);
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product.trim() || !audience.trim()) return;

    setLoading(true);
    setVisualLoading(false);
    setResult('');
    setAdImage(null);
    setErrorMsg(null);

    try {
      const copy = await generateAdCopy(product, audience, format);
      setResult(copy);
      setLoading(false);

      setVisualLoading(true);
      const visualPrompt = await generateAdVisualPrompt(copy, product, format);
      const imageUrl = await generateImage(`High-end commercial ad visual for ${product}: ${visualPrompt}. Professional product photography, studio lighting, depth of field, 8k resolution, minimalist commercial aesthetic.`);
      
      if (imageUrl) {
        setAdImage(imageUrl);
      }
    } catch (error: any) {
      console.error(error);
      setErrorMsg(error.message || "Something went wrong during generation.");
    } finally {
      setLoading(false);
      setVisualLoading(false);
    }
  };

  const downloadAdVisual = () => {
    if (adImage) {
      const link = document.createElement('a');
      link.href = adImage;
      link.download = `ad-poster-${product.toLowerCase().replace(/\s+/g, '-')}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-6 md:mb-8">
        <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white mb-2 tracking-tight flex items-center gap-3 text-slate-900 dark:text-white mb-2 tracking-tight flex items-center gap-3">
          <Megaphone className="w-8 h-8 text-indigo-500" />
          Ad Campaign Architect
        </h2>
        <p className="text-sm md:text-base text-slate-600 dark:text-slate-400">Transform your product into a professional ad campaign with high-converting copy and stunning visuals.</p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 md:gap-8">
        <div className="lg:col-span-4">
          <form onSubmit={handleGenerate} className="glass-panel p-4 md:p-6 rounded-3xl space-y-5 md:space-y-6 shadow-2xl">
            <div className="relative">
              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2 flex justify-between items-center">
                Product Offer
                <div className="flex gap-1">
                  <VoiceInputButton onTranscript={(t) => setProduct(prev => prev + ' ' + t)} />
                  <button 
                    type="button" 
                    onClick={handleRefine}
                    disabled={optimizing || !product}
                    className="flex items-center gap-1 text-[10px] text-indigo-500 hover:text-indigo-400 transition-colors uppercase font-black tracking-widest bg-indigo-50 dark:bg-indigo-900/20 px-2 py-1 rounded-lg"
                  >
                    {optimizing ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                    Refine
                  </button>
                </div>
              </label>
              <input
                type="text"
                value={product}
                onChange={(e) => setProduct(e.target.value)}
                placeholder="e.g. Ergonomic Office Chair"
                className="w-full text-sm bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2 flex justify-between items-center">
                Target Audience
                <VoiceInputButton onTranscript={(t) => setAudience(prev => prev + ' ' + t)} />
              </label>
              <input
                type="text"
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                placeholder="e.g. Remote workers"
                className="w-full text-sm bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Ad Format</label>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as AdFormat)}
                className="w-full text-sm font-bold bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {Object.values(AdFormat).map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={loading || visualLoading || !product || !audience}
              className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black py-4 rounded-xl transition-all shadow-xl shadow-emerald-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 uppercase tracking-widest text-xs"
            >
              {loading || visualLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>{loading ? 'Writing Copy...' : 'Designing Visual...'}</span>
                </>
              ) : (
                <>
                  <Megaphone className="w-5 h-5" />
                  <span>Generate Campaign</span>
                </>
              )}
            </button>
          </form>

          {errorMsg && (
            <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl flex items-start gap-3 shadow-lg">
               <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
               <p className="text-sm text-red-600 dark:text-red-300 font-bold">{errorMsg}</p>
            </div>
          )}
        </div>

        <div className="lg:col-span-8 space-y-6">
          {adImage || visualLoading ? (
            <div className="glass-panel rounded-3xl overflow-hidden shadow-2xl animate-fade-in-up border border-emerald-500/10">
              <div className="bg-slate-50/80 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700 p-3 md:p-4 flex justify-between items-center text-slate-800 dark:text-slate-200">
                <div className="flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-emerald-500" />
                  <h3 className="font-black text-slate-800 dark:text-slate-200 text-[10px] uppercase tracking-widest">Ad Creative Visual</h3>
                </div>
                {adImage && (
                  <button 
                    onClick={downloadAdVisual}
                    className="p-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-500 transition-all shadow-lg shadow-emerald-500/20"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                )}
              </div>
              <div className="relative min-h-[300px] md:min-h-[400px] bg-slate-100 dark:bg-slate-900/50 flex items-center justify-center overflow-hidden">
                {adImage ? (
                  <img src={adImage} alt="Ad Poster" className="w-full h-auto object-contain max-h-[600px] shadow-2xl" />
                ) : (
                  <div className="flex flex-col items-center gap-4 text-emerald-500/40">
                    <Loader2 className="w-12 h-12 animate-spin" />
                    <span className="text-xs font-black tracking-widest uppercase text-emerald-500/40">Designing your poster...</span>
                  </div>
                )}
              </div>
            </div>
          ) : !result && (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-600 border-4 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl min-h-[400px] bg-slate-50/20">
              <Target className="w-20 h-20 opacity-5 mb-6" />
              <h3 className="text-xl font-black uppercase italic tracking-tighter text-slate-900 dark:text-white uppercase italic tracking-tighter">Ad Studio</h3>
              <p className="text-sm text-center max-w-xs opacity-60 font-medium mt-2">Define your product and target audience to get a complete ad copy and high-end visual poster.</p>
            </div>
          )}

          {result || loading ? (
             <ResultDisplay content={result} loading={loading} title="Campaign Strategy" />
          ) : null}
        </div>
      </div>
    </div>
  );
};
