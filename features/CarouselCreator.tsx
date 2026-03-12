
import React, { useState, useEffect } from 'react';
import { generateCarouselContent, generateImage, optimizeInputPrompt } from '../services/geminiService';
import { ResultDisplay } from '../components/ResultDisplay';
import { VoiceInputButton } from '../components/VoiceInputButton';
import { Copy, ChevronLeft, ChevronRight, Sparkles, Wand2, Download, AlertCircle, Palette as PaletteIcon, Check, Image as ImageIcon, Loader2 } from 'lucide-react';

interface Slide {
  slideNumber: number;
  headline: string;
  content: string;
  visualDescription: string;
  imageUrl?: string;
}

interface CarouselResult {
  title: string;
  slides: Slide[];
}

const PALETTE_PRESETS = [
  { name: 'Midnight Neon', colors: ['#0f172a', '#3b82f6', '#ec4899'], label: 'Cyberpunk Blue/Pink' },
  { name: 'Luxury Gold', colors: ['#1c1917', '#d97706', '#f59e0b'], label: 'Black & Gold' },
  { name: 'Organic Earth', colors: ['#365314', '#fef3c7', '#d97706'], label: 'Green & Sand' },
  { name: 'Sunset Glow', colors: ['#7c2d12', '#f97316', '#fbbf24'], label: 'Orange & Yellow' },
  { name: 'Minimalist B&W', colors: ['#ffffff', '#000000', '#64748b'], label: 'Professional Grey' }
];

export const CarouselCreator: React.FC = () => {
  const [topic, setTopic] = useState('');
  const [tone, setTone] = useState('Educational & Insightful');
  const [slideCount, setSlideCount] = useState(5);
  const [visualStyle, setVisualStyle] = useState('');
  const [selectedPalette, setSelectedPalette] = useState(PALETTE_PRESETS[0]);
  
  const [loading, setLoading] = useState(false);
  const [optimizing, setOptimizing] = useState(false);
  const [generationStage, setGenerationStage] = useState<'narrative' | 'rendering' | 'idle'>('idle');
  const [renderingProgress, setRenderingProgress] = useState(0);
  
  const [result, setResult] = useState<CarouselResult | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleRefine = async () => {
    if (!topic.trim()) return;
    setOptimizing(true);
    try {
      const refined = await optimizeInputPrompt(topic, "Educational and viral social media carousel topic");
      setTopic(refined);
    } catch (e) {
      console.error(e);
    } finally {
      setOptimizing(false);
    }
  };

  const generateSingleSlideImage = async (slide: Slide, palette: typeof PALETTE_PRESETS[0], style: string) => {
    const paletteContext = `Use these colors strictly: ${palette.colors.join(', ')}. Atmosphere: ${palette.name}.`;
    const prompt = `High-end professional social media graphic. ${paletteContext} ${style || 'Modern Professional'}. Scene: ${slide.visualDescription}. Headline overlay: "${slide.headline}". Masterpiece, high fidelity, 8k, centered.`;
    return await generateImage(prompt);
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;

    setLoading(true);
    setResult(null);
    setActiveSlide(0);
    setErrorMsg(null);
    setGenerationStage('narrative');

    try {
      const data = await generateCarouselContent(
        topic, 
        tone, 
        slideCount, 
        visualStyle || "Modern Professional", 
        selectedPalette.name + " (" + selectedPalette.colors.join(', ') + ")"
      );
      
      setResult(data);
      setGenerationStage('rendering');
      
      const slidesWithImages = [...data.slides];
      for (let i = 0; i < slidesWithImages.length; i++) {
        setRenderingProgress(i + 1);
        try {
          const imageUrl = await generateSingleSlideImage(slidesWithImages[i], selectedPalette, visualStyle);
          if (imageUrl) {
            slidesWithImages[i].imageUrl = imageUrl;
            setResult({ ...data, slides: [...slidesWithImages] });
          }
        } catch (imgError) {
          console.error(`Failed slide ${i+1}:`, imgError);
        }
      }
    } catch (error: any) {
      console.error(error);
      setErrorMsg(error.message || "Failed to architect carousel.");
    } finally {
      setLoading(false);
      setGenerationStage('idle');
      setRenderingProgress(0);
    }
  };

  const downloadSlide = (index: number) => {
    const slide = result?.slides[index];
    if (slide?.imageUrl) {
      const link = document.createElement('a');
      link.href = slide.imageUrl;
      link.download = `carousel-slide-${slide.slideNumber}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-6 md:mb-10">
        <h2 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white mb-3 tracking-tight text-slate-900 dark:text-white mb-3 tracking-tight">Carousel Architect</h2>
        <p className="text-sm md:text-lg text-slate-600 dark:text-slate-400">Transform topics into fully-rendered multi-slide campaigns automatically.</p>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 md:gap-12">
        <div className="lg:col-span-4 space-y-6">
          <form onSubmit={handleGenerate} className="glass-panel p-5 md:p-8 rounded-[2rem] space-y-6 shadow-2xl border-white/20">
            <div className="relative">
              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-3 flex justify-between items-center">
                Carousel Topic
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
                placeholder="e.g. 5 Secret Tools for Web Design..."
                className="w-full text-sm bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl px-5 py-4 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all h-24 resize-none shadow-inner"
              />
            </div>

            <div>
              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-3 flex justify-between items-center">
                Creative Style
                <VoiceInputButton onTranscript={(t) => setVisualStyle(prev => prev + ' ' + t)} />
              </label>
              <textarea
                value={visualStyle}
                onChange={(e) => setVisualStyle(e.target.value)}
                placeholder="e.g. 3D claymorphism, minimalist..."
                className="w-full text-sm bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl px-5 py-4 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all h-24 resize-none shadow-inner"
              />
            </div>

            <div>
              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                <PaletteIcon className="w-4 h-4 text-indigo-500" /> Brand Palette
              </label>
              <div className="grid grid-cols-1 gap-2.5">
                 {PALETTE_PRESETS.map((p) => (
                   <button
                    key={p.name}
                    type="button"
                    onClick={() => setSelectedPalette(p)}
                    className={`flex items-center gap-3 p-3 rounded-2xl border transition-all ${selectedPalette.name === p.name ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 shadow-lg scale-[1.02]' : 'border-slate-100 dark:border-slate-800 hover:border-slate-200'}`}
                   >
                     <div className="flex -space-x-2">
                       {p.colors.map((c, i) => (
                         <div key={i} className="w-6 h-6 rounded-full border-2 border-white dark:border-slate-900 shadow-sm" style={{ backgroundColor: c }} />
                       ))}
                     </div>
                     <div className="flex-1 text-left">
                       <div className="text-[11px] font-bold text-slate-900 dark:text-white">{p.name}</div>
                       <div className="text-[9px] text-slate-400 uppercase tracking-tighter">{p.label}</div>
                     </div>
                     {selectedPalette.name === p.name && <Check className="w-4 h-4 text-indigo-500" />}
                   </button>
                 ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5">
              <div>
                <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-3">Tone</label>
                <select
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                  className="w-full text-sm bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl px-5 py-4 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option>Educational & Insightful</option>
                  <option>Bold & Challenging</option>
                  <option>Minimalist & Luxury</option>
                  <option>Urgent & Direct</option>
                  <option>Storytelling & Empathy</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-3">Slide Count</label>
                <div className="px-2">
                  <input
                    type="range"
                    min="3"
                    max="10"
                    value={slideCount}
                    onChange={(e) => setSlideCount(parseInt(e.target.value))}
                    className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                  />
                  <div className="flex justify-between text-[10px] font-black text-slate-400 mt-3 uppercase tracking-tighter">
                    <span>3 Slides</span>
                    <span className="text-indigo-600 dark:text-indigo-400 text-xs">{slideCount} Total</span>
                    <span>10 Slides</span>
                  </div>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !topic}
              className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-black py-4 rounded-xl transition-all shadow-xl shadow-indigo-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 group uppercase tracking-widest text-xs"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                  <span>Architect Full Carousel</span>
                </>
              )}
            </button>
          </form>

          {errorMsg && (
            <div className="p-5 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl flex items-start gap-4 shadow-lg">
               <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0" />
               <p className="text-sm text-red-600 dark:text-red-300 font-bold">{errorMsg}</p>
            </div>
          )}
        </div>

        <div className="lg:col-span-8 flex flex-col min-h-0">
          {loading && !result ? (
            <div className="w-full h-[600px] glass-panel rounded-[3rem] p-10 flex flex-col items-center justify-center shadow-2xl border-white/10">
               <div className="relative mb-10">
                  <div className="w-32 h-32 border-8 border-indigo-500/10 rounded-full animate-ping"></div>
                  <div className="absolute inset-0 w-32 h-32 border-t-8 border-indigo-500 rounded-full animate-spin"></div>
                  <Sparkles className="absolute inset-0 m-auto w-12 h-12 text-indigo-500" />
               </div>
               <p className="text-indigo-600 dark:text-indigo-400 font-black text-3xl mb-4 tracking-tighter">
                  {generationStage === 'narrative' ? 'Architecting Narrative...' : `Rendering Visuals...`}
               </p>
               <div className="w-64 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-indigo-500 transition-all duration-1000 ease-out"
                    style={{ width: generationStage === 'narrative' ? '30%' : `${30 + (renderingProgress / slideCount) * 70}%` }}
                  ></div>
               </div>
               <p className="text-slate-500 dark:text-slate-400 text-sm mt-6 font-medium uppercase tracking-widest">
                  {generationStage === 'narrative' ? 'Structuring content hook' : `Canvas ${renderingProgress} of ${slideCount}`}
               </p>
            </div>
          ) : result ? (
            <div className="space-y-8 animate-fade-in">
              {generationStage === 'rendering' && (
                <div className="bg-indigo-600 text-white px-6 py-3 rounded-2xl flex items-center justify-between shadow-lg animate-pulse">
                   <div className="flex items-center gap-3">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span className="text-xs font-black uppercase tracking-widest">Live Rendering Slide {renderingProgress} of {slideCount}</span>
                   </div>
                   <span className="text-[10px] font-bold opacity-70 italic">Autonomous Canvas Generation Active</span>
                </div>
              )}

              <div className="relative group">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <div className="flex -space-x-2">
                      {selectedPalette.colors.map((c, i) => (
                        <div key={i} className="w-4 h-4 rounded-full border-2 border-white dark:border-slate-800 shadow-sm" style={{ backgroundColor: c }} />
                      ))}
                    </div>
                    <h3 className="font-black text-slate-900 dark:text-white text-xl tracking-tight text-slate-900 dark:text-white text-xl tracking-tight">
                      {result.title}
                    </h3>
                  </div>
                  <div className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] bg-slate-100 dark:bg-slate-800 px-5 py-2 rounded-full border border-slate-200 dark:border-slate-700">
                    S{activeSlide + 1} / {result.slides.length}
                  </div>
                </div>

                <div className="flex gap-6 items-center">
                  <button 
                    disabled={activeSlide === 0}
                    onClick={() => setActiveSlide(prev => prev - 1)}
                    className="p-4 rounded-full bg-white dark:bg-slate-800 shadow-xl disabled:opacity-30 border border-slate-200 dark:border-slate-700 hover:scale-110 transition-transform active:scale-95 z-10 hidden md:block"
                  >
                    <ChevronLeft className="w-8 h-8" />
                  </button>

                  <div 
                    className="flex-1 aspect-square bg-white dark:bg-slate-900 border-[12px] border-slate-50 dark:border-slate-900 rounded-[4rem] shadow-[0_48px_80px_-24px_rgba(0,0,0,0.3)] overflow-hidden relative flex flex-col transition-all duration-700"
                    style={{ 
                      boxShadow: `0 40px 80px -20px ${selectedPalette.colors[1]}44`
                    }}
                  >
                    <div className="h-[68%] bg-slate-50 dark:bg-slate-950 flex items-center justify-center relative group/img overflow-hidden">
                      {result.slides[activeSlide].imageUrl ? (
                        <img src={result.slides[activeSlide].imageUrl} className="w-full h-full object-cover transition-transform duration-[2000ms] group-hover/img:scale-110" alt="Slide visual" />
                      ) : (
                        <div className="p-12 text-center flex flex-col items-center">
                           <div className="relative">
                              <Loader2 className="w-16 h-16 text-indigo-500/30 animate-spin" />
                              <Wand2 className="absolute inset-0 m-auto w-6 h-6 text-indigo-500 animate-pulse" />
                           </div>
                           <p className="text-xs font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-[0.3em] mt-8">Rendering Canvas...</p>
                        </div>
                      )}
                      
                      {result.slides[activeSlide].imageUrl && (
                        <button 
                          onClick={() => downloadSlide(activeSlide)}
                          className="absolute bottom-8 right-8 p-4 bg-white/20 hover:bg-white/40 text-white rounded-[1.5rem] backdrop-blur-2xl transition-all border border-white/30 shadow-2xl scale-0 group-hover/img:scale-100"
                        >
                          <Download className="w-6 h-6" />
                        </button>
                      )}
                      <div className="absolute top-0 left-0 w-full h-1.5" style={{ background: `linear-gradient(to right, ${selectedPalette.colors.join(', ')})` }} />
                    </div>

                    <div className="h-[32%] p-10 md:p-14 flex flex-col justify-center bg-white dark:bg-slate-900">
                      <h4 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white mb-4 leading-[1] tracking-tighter italic uppercase text-slate-900 dark:text-white mb-4 leading-[1] tracking-tighter italic uppercase">
                        {result.slides[activeSlide].headline}
                      </h4>
                      <p className="text-sm md:text-lg text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2 font-medium">
                        {result.slides[activeSlide].content}
                      </p>
                    </div>

                    <div 
                       className="absolute top-10 right-10 w-14 h-14 rounded-3xl flex items-center justify-center text-white font-black text-lg shadow-2xl backdrop-blur-md border border-white/20 rotate-3"
                       style={{ background: `linear-gradient(135deg, ${selectedPalette.colors[1]}, ${selectedPalette.colors[2]})` }}
                    >
                      {result.slides[activeSlide].slideNumber}
                    </div>
                  </div>

                  <button 
                    disabled={activeSlide === result.slides.length - 1}
                    onClick={() => setActiveSlide(prev => prev + 1)}
                    className="p-4 rounded-full bg-white dark:bg-slate-800 shadow-xl disabled:opacity-30 border border-slate-200 dark:border-slate-700 hover:scale-110 transition-transform active:scale-95 z-10 hidden md:block"
                  >
                    <ChevronRight className="w-8 h-8" />
                  </button>
                </div>

                <div className="flex justify-center gap-3 mt-10">
                  {result.slides.map((_, idx) => (
                    <button 
                      key={idx}
                      onClick={() => setActiveSlide(idx)}
                      className={`h-2.5 transition-all duration-500 rounded-full ${activeSlide === idx ? 'w-16' : 'w-4 bg-slate-200 dark:bg-slate-800'}`}
                      style={{ backgroundColor: activeSlide === idx ? selectedPalette.colors[1] : undefined }}
                    />
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
                 {result.slides.map((slide, idx) => (
                   <div 
                     key={idx} 
                     onClick={() => setActiveSlide(idx)}
                     className={`group/card p-6 rounded-[2.5rem] border cursor-pointer transition-all duration-300 ${activeSlide === idx ? 'bg-white dark:bg-slate-800 border-indigo-500 shadow-2xl scale-[1.03] ring-4 ring-indigo-500/10' : 'bg-slate-50 dark:bg-slate-900/50 border-slate-100 dark:border-slate-800 hover:border-indigo-300 hover:bg-white dark:hover:bg-slate-800'}`}
                   >
                     <div className="flex items-center justify-between mb-5">
                        <div className="flex items-center gap-3">
                           <span className="w-8 h-8 rounded-xl bg-indigo-100 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-400 text-xs font-black flex items-center justify-center shadow-inner group-hover:card:scale-110 transition-transform">{slide.slideNumber}</span>
                           <span className="font-black text-xs text-slate-900 dark:text-white uppercase tracking-widest italic text-slate-900 dark:text-white uppercase tracking-widest italic">{slide.headline}</span>
                        </div>
                        {slide.imageUrl && <div className="w-3 h-3 rounded-full bg-green-500 shadow-[0_0_12px_rgba(34,197,94,0.6)]" />}
                     </div>
                     <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-medium">{slide.content}</p>
                   </div>
                 ))}
              </div>
            </div>
          ) : (
            <div className="h-full w-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-600 border-4 border-dashed border-slate-200 dark:border-slate-800 rounded-[4rem] min-h-[600px] bg-slate-50/20 group text-slate-400 dark:text-slate-600 border-4 border-dashed border-slate-200 dark:border-slate-800 rounded-[4rem] min-h-[600px] bg-slate-50/20 group">
              <ImageIcon className="w-24 h-24 mb-4 opacity-10" />
              <h3 className="text-3xl font-black text-slate-900 dark:text-white mb-4 tracking-tighter italic uppercase text-slate-900 dark:text-white mb-4 tracking-tighter italic uppercase">Carousel Studio</h3>
              <p className="text-base max-w-sm text-center leading-relaxed opacity-60 font-medium">
                Choose your brand colors and vision. Our engine will architect the narrative and render every single canvas automatically.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
