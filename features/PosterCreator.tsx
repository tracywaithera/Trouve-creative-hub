
import React, { useState, useRef } from 'react';
import { generatePosterPrompt, generateImage, optimizeInputPrompt } from '../services/geminiService';
import { ResultDisplay } from '../components/ResultDisplay';
import { VoiceInputButton } from '../components/VoiceInputButton';
import { RectangleVertical, Palette, Download, Upload, Image as ImageIcon, X, AlertTriangle, Sparkles, Loader2 } from 'lucide-react';

export const PosterCreator: React.FC = () => {
  const [topic, setTopic] = useState('');
  const [style, setStyle] = useState('Minimalist Swiss Design');
  const [mood, setMood] = useState('Energetic & Bold');
  const [template, setTemplate] = useState('Typography Focused');
  const [isMockup, setIsMockup] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  
  const [loading, setLoading] = useState(false);
  const [optimizing, setOptimizing] = useState(false);
  const [result, setResult] = useState('');
  const [imageResult, setImageResult] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRefine = async () => {
    if (!topic.trim()) return;
    setOptimizing(true);
    try {
      const refined = await optimizeInputPrompt(topic, "Professional event or promotional poster concept");
      setTopic(refined);
    } catch (e) {
      console.error(e);
    } finally {
      setOptimizing(false);
    }
  };

  const clearImage = () => {
    setUploadedImage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;

    setLoading(true);
    setResult('');
    setImageResult(null);
    setErrorMsg(null);

    let textPrompt = '';

    try {
      textPrompt = await generatePosterPrompt(
        topic, 
        style, 
        mood, 
        template, 
        isMockup, 
        !!uploadedImage
      );
      setResult(textPrompt);
    } catch (error: any) {
      console.error(error);
      setErrorMsg(error.message || "Failed to generate poster concept.");
      setLoading(false);
      return;
    }

    try {
      const imageBase64 = await generateImage(textPrompt, uploadedImage || undefined);
      setImageResult(imageBase64);
    } catch (error: any) {
      console.error(error);
      setErrorMsg(`Visual Generation Failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const downloadImage = () => {
    if (imageResult) {
      const link = document.createElement('a');
      link.href = imageResult;
      link.download = `trouve-poster-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-6 md:mb-8">
        <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white mb-2 tracking-tight flex items-center gap-3">
          <RectangleVertical className="w-8 h-8 text-indigo-500" />
          Poster Architect
        </h2>
        <p className="text-sm md:text-base text-slate-600 dark:text-slate-400">Design stunning posters and mockups. Use Global Voice to describe your vision.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 md:gap-8">
        <div className="lg:col-span-1">
          <form onSubmit={handleGenerate} className="glass-panel p-4 md:p-6 rounded-3xl space-y-5 md:space-y-6 shadow-2xl">
            
            <div className="relative">
              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2 flex justify-between items-center">
                Poster Concept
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
                placeholder="Talk through your vision..."
                className="w-full text-sm bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all h-24 resize-none shadow-inner"
              />
            </div>

            <div>
              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Ref Image (Optional)</label>
              {!uploadedImage ? (
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors h-24"
                >
                  <Upload className="w-6 h-6 text-slate-400 mb-1" />
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Upload Sketch</span>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileUpload} 
                    accept="image/*" 
                    className="hidden" 
                  />
                </div>
              ) : (
                <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 h-24 bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                  <img src={uploadedImage} alt="Reference" className="h-full w-full object-cover opacity-80" />
                  <button 
                    type="button"
                    onClick={clearImage}
                    className="absolute top-1 right-1 p-1 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
               <div>
                <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Style</label>
                <select
                  value={style}
                  onChange={(e) => setStyle(e.target.value)}
                  className="w-full text-xs font-bold bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-3 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option>Minimalist Swiss</option>
                  <option>Vintage Travel</option>
                  <option>Cyberpunk</option>
                  <option>Abstract Geo</option>
                  <option>Collage Art</option>
                  <option>Neon Noir</option>
                  <option>Hand-Drawn</option>
                </select>
              </div>
               <div>
                <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Template</label>
                <select
                  value={template}
                  onChange={(e) => setTemplate(e.target.value)}
                  className="w-full text-xs font-bold bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-3 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option>Typography Focused</option>
                  <option>Product Showcase</option>
                  <option>Event Headliner</option>
                  <option>Artistic Abstraction</option>
                  <option>Info-Heavy</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !topic}
              className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black py-4 rounded-xl transition-all shadow-xl shadow-purple-500/20 flex items-center justify-center gap-2 uppercase tracking-widest text-xs"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  <span>Generate Masterpiece</span>
                </>
              )}
            </button>
          </form>
        </div>

        <div className="lg:col-span-2 space-y-6">
          {imageResult && (
            <div className="w-full glass-panel rounded-3xl overflow-hidden shadow-2xl animate-fade-in-up border border-indigo-500/10">
              <div className="bg-slate-50/80 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700 p-3 md:p-4 flex justify-between items-center">
                <h3 className="font-black text-slate-800 dark:text-slate-200 text-[10px] uppercase tracking-widest">Poster Result</h3>
                <button 
                  onClick={downloadImage}
                  className="p-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-500/20"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>
              <div className="p-2 md:p-4 flex justify-center bg-slate-900/5 dark:bg-black/20">
                 <img src={imageResult} alt="Generated Poster" className="rounded-2xl max-h-[600px] w-auto shadow-2xl" />
              </div>
            </div>
          )}

          {result || loading ? (
             <ResultDisplay content={result} loading={loading} title="Design Concept Prompt" />
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-600 border-4 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl min-h-[400px] bg-slate-50/20">
              <RectangleVertical className="w-20 h-20 mb-4 opacity-5" />
              <h3 className="text-xl font-black uppercase italic tracking-tighter text-slate-900 dark:text-white">Poster Studio</h3>
              <p className="text-sm max-w-xs text-center opacity-60 font-medium mt-2">Speak to the Global Mic or dictate here to begin designing professional promotional art.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
