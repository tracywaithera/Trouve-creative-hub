
import React, { useState, useEffect, useRef } from 'react';
import { generateLogoPrompt, generateImage, generateBrandPalettes, optimizeInputPrompt, generateMultiPlatformCaptions } from '../services/geminiService';
import { ResultDisplay } from '../components/ResultDisplay';
import { VoiceInputButton } from '../components/VoiceInputButton';
import { Hexagon, Download, Palette, Layers, LayoutGrid, Sparkles, UserCircle, Check, Copy, RefreshCw, Terminal, Loader2, Upload, X, MessageSquare, Target } from 'lucide-react';

interface GeneratedMockup {
  id: string;
  type: string;
  url: string;
}

export const LogoCreator: React.FC = () => {
  const [brandName, setBrandName] = useState('');
  const [industry, setIndustry] = useState('');
  const [style, setStyle] = useState('Luxurious & Serif');
  const [description, setDescription] = useState('');
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [optimizing, setOptimizing] = useState(false);
  const [result, setResult] = useState('');
  const [generatedLogos, setGeneratedLogos] = useState<string[]>([]);
  const [selectedLogoIndex, setSelectedLogoIndex] = useState<number>(0);

  const [mockupLoading, setMockupLoading] = useState(false);
  const [generatedMockups, setGeneratedMockups] = useState<GeneratedMockup[]>([]);

  const [socialKitLoading, setSocialKitLoading] = useState(false);
  const [socialKitImages, setSocialKitImages] = useState<{ avatar?: string, banner?: string }>({});

  const [paletteLoading, setPaletteLoading] = useState(false);
  const [paletteResult, setPaletteResult] = useState('');
  const [extractedColors, setExtractedColors] = useState<string[]>([]);
  const [copiedColor, setCopiedColor] = useState<string | null>(null);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const [strategyLoading, setStrategyLoading] = useState(false);
  const [strategyResult, setStrategyResult] = useState('');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const combinedText = result + paletteResult;
    const hexRegex = /#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})/g;
    const matches = combinedText.match(hexRegex);
    if (matches) {
      const uniqueColors = Array.from(new Set(matches)).slice(0, 10);
      setExtractedColors(uniqueColors);
    }
  }, [result, paletteResult]);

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

  const clearUploadedImage = () => {
    setUploadedImage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleRefine = async () => {
    if (!description.trim()) return;
    setOptimizing(true);
    try {
      const refined = await optimizeInputPrompt(description, "Brand logo concept and visual identity");
      setDescription(refined);
    } catch (e) {
      console.error(e);
    } finally {
      setOptimizing(false);
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandName.trim() || !industry.trim()) return;

    setLoading(true);
    setResult('');
    setPaletteResult('');
    setStrategyResult('');
    setGeneratedLogos([]);
    setErrorMsg(null);

    try {
      const promptText = await generateLogoPrompt(brandName, industry, style, description);
      setResult(promptText);

      // Extract the image prompt if provided, otherwise use a fallback
      const imagePromptMatch = promptText.match(/image generator to create the logo:\s*([\s\S]*?)(?=\n|$)/i);
      const logoBasePrompt = imagePromptMatch
        ? imagePromptMatch[1].trim()
        : `Premium professional logo for "${brandName}". Clean flat 2D vector logo on pure white background, isolated graphic. ${description}`;

      const promises = [
        generateImage(logoBasePrompt + " option 1", uploadedImage || undefined),
        generateImage(logoBasePrompt + " option 2", uploadedImage || undefined),
        generateImage(logoBasePrompt + " option 3", uploadedImage || undefined),
        generateImage(logoBasePrompt + " option 4", uploadedImage || undefined),
      ];

      const results = await Promise.all(promises);
      const successfulLogos = results.filter((img): img is string => img !== null);
      setGeneratedLogos(successfulLogos);
      setSelectedLogoIndex(0);
    } catch (error: any) {
      setErrorMsg(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateStrategy = async () => {
    setStrategyLoading(true);
    try {
      const data = await generateMultiPlatformCaptions(`Brand: ${brandName}, Industry: ${industry}, Concept: ${description}`, "Brand Launch");
      setStrategyResult(data);
    } catch (error: any) {
      setErrorMsg(error.message);
    } finally {
      setStrategyLoading(false);
    }
  };

  const handleGeneratePalettes = async () => {
    setPaletteLoading(true);
    setErrorMsg(null);
    try {
      const pData = await generateBrandPalettes(brandName, industry, style);
      setPaletteResult(pData);
    } catch (error: any) {
      setErrorMsg(error.message);
    } finally {
      setPaletteLoading(false);
    }
  };

  const handleGenerateMockup = async (mockupType: string) => {
    const currentLogo = generatedLogos[selectedLogoIndex];
    if (!currentLogo) return;
    setMockupLoading(true);
    try {
      const prompt = `Premium photography of ${mockupType} featuring the exact provided logo. High-end lighting, photorealistic textures, minimalist studio environment.`;
      const mockupUrl = await generateImage(prompt, currentLogo);
      if (mockupUrl) {
        setGeneratedMockups(prev => [{ id: Date.now().toString(), type: mockupType, url: mockupUrl }, ...prev]);
      }
    } catch (error: any) {
      setErrorMsg(error.message);
    } finally {
      setMockupLoading(false);
    }
  };

  const handleGenerateSocialKit = async () => {
    const currentLogo = generatedLogos[selectedLogoIndex];
    if (!currentLogo) return;
    setSocialKitLoading(true);
    try {
      const avatarPrompt = `Professional social media avatar. Centered brand logo on clean solid color background.`;
      const bannerPrompt = `Cinematic wide social media banner (LinkedIn/Twitter style). Minimalist composition with logo and textured brand background.`;

      const [avatar, banner] = await Promise.all([
        generateImage(avatarPrompt, currentLogo),
        generateImage(bannerPrompt, currentLogo)
      ]);

      setSocialKitImages({ avatar: avatar || undefined, banner: banner || undefined });
    } catch (error: any) {
      setErrorMsg(error.message);
    } finally {
      setSocialKitLoading(false);
    }
  };

  const downloadImage = (base64: string, prefix: string) => {
    const link = document.createElement('a');
    link.href = base64;
    link.download = `${brandName.toLowerCase().replace(/\s+/g, '-')}-${prefix}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="animate-fade-in pb-12">
      <div className="mb-6 md:mb-8 px-1">
        <h2 className="text-[28px] md:text-[34px] font-bold text-slate-900 dark:text-white mb-1.5 tracking-tight">Brand Identity Studio</h2>
        <p className="text-[15px] text-slate-500 dark:text-slate-400">Generate, iterate, and export full production-ready brand systems.</p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 md:gap-8">
        <div className="lg:col-span-4 space-y-6">
          <form onSubmit={handleGenerate} className="glass-panel p-5 md:p-7 rounded-[2rem] space-y-6 md:space-y-7 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2 flex justify-between items-center">
                  Brand Name
                  <VoiceInputButton onTranscript={(t) => setBrandName(prev => prev + (prev ? ' ' : '') + t)} />
                </label>
                <input type="text" value={brandName} onChange={(e) => setBrandName(e.target.value)} placeholder="e.g. Aura" className="w-full text-[15px] bg-black/[0.02] dark:bg-white/[0.02] border border-black/5 dark:border-white/5 rounded-2xl px-4 py-3.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium" />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2 flex justify-between items-center">
                  Industry
                  <VoiceInputButton onTranscript={(t) => setIndustry(prev => prev + (prev ? ' ' : '') + t)} />
                </label>
                <input type="text" value={industry} onChange={(e) => setIndustry(e.target.value)} placeholder="e.g. Wellness" className="w-full text-[15px] bg-black/[0.02] dark:bg-white/[0.02] border border-black/5 dark:border-white/5 rounded-2xl px-4 py-3.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium" />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2">Reference Sketch (Optional)</label>
              {!uploadedImage ? (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/20 rounded-2xl p-4 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800/50 transition-colors h-28"
                >
                  <Upload className="w-6 h-6 text-slate-400 mb-2" />
                  <span className="text-[12px] text-slate-500 font-medium tracking-tight text-center">Tap to upload sketch</span>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    accept="image/*"
                    className="hidden"
                  />
                </div>
              ) : (
                <div className="relative rounded-2xl overflow-hidden border border-black/5 dark:border-white/5 h-28 bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                  <img src={uploadedImage} alt="Reference" className="h-full w-full object-cover opacity-90" />
                  <button
                    type="button"
                    onClick={clearUploadedImage}
                    className="absolute top-2 right-2 p-1.5 bg-black/50 backdrop-blur-md text-white rounded-full hover:bg-black/70 transition-colors shadow-sm"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            <div className="relative">
              <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2 flex justify-between items-center">
                Visual Concept
                <div className="flex gap-1">
                  <VoiceInputButton onTranscript={(t) => setDescription(prev => prev + (prev ? ' ' : '') + t)} />
                  <button
                    type="button"
                    onClick={handleRefine}
                    disabled={optimizing || !description}
                    className="flex items-center gap-1 text-[11px] text-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors font-semibold tracking-tight bg-indigo-50 dark:bg-indigo-900/30 px-2.5 py-1.5 rounded-lg active:scale-95"
                  >
                    {optimizing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                    Refine
                  </button>
                </div>
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Talk through your visual requirements..."
                className="w-full text-[15px] bg-black/[0.02] dark:bg-white/[0.02] border border-black/5 dark:border-white/5 rounded-2xl px-4 py-3.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all h-28 resize-none font-medium leading-relaxed"
              />
            </div>

            <button type="submit" disabled={loading || !brandName} className="w-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 disabled:opacity-50 font-semibold py-4 rounded-xl flex items-center justify-center gap-2 transition-all active:scale-[0.98] text-[15px] shadow-sm">
              {loading ? <RefreshCw className="w-5 h-5 animate-spin" /> : <><Hexagon className="w-5 h-5" /> Launch Studio</>}
            </button>
          </form>

          {extractedColors.length > 0 && (
            <div className="glass-panel p-5 rounded-2xl animate-fade-in border border-indigo-500/10 shadow-lg">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xs font-black flex items-center gap-2 text-indigo-600 dark:text-indigo-400 uppercase tracking-widest"><Palette className="w-4 h-4" /> Brand Palette</h3>
                <button onClick={handleGeneratePalettes} disabled={paletteLoading} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-400">
                  <RefreshCw className={`w-4 h-4 ${paletteLoading ? 'animate-spin' : ''}`} />
                </button>
              </div>
              <div className="grid grid-cols-5 gap-2 mb-4">
                {extractedColors.map((color, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      navigator.clipboard.writeText(color);
                      setCopiedColor(color);
                      setTimeout(() => setCopiedColor(null), 2000);
                    }}
                    className="group relative aspect-square rounded-lg shadow-sm border border-black/5 flex items-center justify-center transition-transform hover:scale-105 active:scale-90"
                    style={{ backgroundColor: color }}
                  >
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-black/30 rounded p-1">
                      {copiedColor === color ? <Check className="w-3 h-3 text-white" /> : <Copy className="w-3 h-3 text-white" />}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {result && !loading && <ResultDisplay content={result} loading={false} title="Identity Concept" />}
        </div>

        <div className="lg:col-span-8 space-y-8">
          {generatedLogos.length > 0 ? (
            <div className="space-y-8">
              <div className="animate-fade-in">
                <h3 className="text-xs font-black text-slate-500 dark:text-slate-400 mb-4 flex items-center gap-2 uppercase tracking-widest">Master Visuals</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {generatedLogos.map((logo, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedLogoIndex(idx)}
                      className={`aspect-square rounded-2xl overflow-hidden border-2 transition-all group ${selectedLogoIndex === idx ? 'border-indigo-500 shadow-2xl scale-105' : 'border-slate-200 dark:border-slate-800 hover:border-indigo-300'}`}
                    >
                      <img src={logo} className="w-full h-full object-contain bg-white p-4" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div className="glass-panel p-6 rounded-3xl flex flex-col items-center shadow-xl border border-white/10">
                    <div className="w-full aspect-square bg-white rounded-2xl mb-6 p-12 flex items-center justify-center border border-slate-100 dark:border-slate-800 shadow-inner">
                      <img src={generatedLogos[selectedLogoIndex]} className="max-w-full max-h-full object-contain" />
                    </div>
                    <div className="grid grid-cols-2 gap-3 w-full">
                      <button onClick={() => downloadImage(generatedLogos[selectedLogoIndex], 'logo')} className="flex items-center justify-center gap-2 py-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl text-[11px] font-bold transition-all active:scale-95"><Download className="w-4 h-4" /> Export Logo</button>
                      <button
                        onClick={() => {
                          const logoBasePrompt = `Premium professional logo for "${brandName}". Clean flat 2D vector logo on pure white background, isolated graphic. ${result.split('2.')[0]}`;
                          navigator.clipboard.writeText(logoBasePrompt);
                          setCopiedPrompt(true);
                          setTimeout(() => setCopiedPrompt(false), 2000);
                        }}
                        className={`flex items-center justify-center gap-2 py-3 rounded-xl text-[11px] font-bold transition-all border active:scale-95 ${copiedPrompt ? 'bg-green-50 dark:bg-green-900/20 border-green-200 text-green-600' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50'}`}
                      >
                        {copiedPrompt ? <Check className="w-4 h-4" /> : <Terminal className="w-4 h-4" />}
                        {copiedPrompt ? 'Copied!' : 'Source Prompt'}
                      </button>
                    </div>
                  </div>

                  <div className="glass-panel p-5 rounded-2xl space-y-4 shadow-lg border border-indigo-500/10">
                    <h4 className="text-xs font-black flex items-center gap-2 text-indigo-600 uppercase tracking-widest"><Target className="w-4 h-4" /> Brand Presence Kit</h4>
                    <div className="grid gap-2">
                      <button onClick={handleGenerateSocialKit} disabled={socialKitLoading} className="w-full py-3.5 px-4 bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800 rounded-xl text-[11px] font-bold text-indigo-700 dark:text-indigo-300 flex items-center justify-between group active:scale-98">
                        {socialKitLoading ? 'Creating Kit...' : <><span>Generate Social Banners & Avatars</span> <Sparkles className="w-4 h-4 group-hover:rotate-12 transition-transform" /></>}
                      </button>
                      <button onClick={handleGenerateStrategy} disabled={strategyLoading} className="w-full py-3.5 px-4 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-xl text-[11px] font-bold text-purple-700 dark:text-purple-300 flex items-center justify-between group active:scale-98">
                        {strategyLoading ? 'Architecting Strategy...' : <><span>Generate Platform Strategy</span> <MessageSquare className="w-4 h-4 group-hover:scale-110 transition-transform" /></>}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="space-y-8">
                  <div>
                    <h3 className="text-lg font-black flex items-center gap-2 mb-4 tracking-tight"><Layers className="w-5 h-5 text-indigo-500" /> Virtual Mockup Studio</h3>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { label: 'Minimalist Office', val: 'Minimalist 3D office wall signage logo mockup' },
                        { label: 'Premium Stationery', val: 'Gold foil linen business card stack mockup' },
                        { label: 'Branded Apparel', val: 'Premium minimalist embroidered hoodie apparel mockup' },
                        { label: 'Matte Packaging', val: 'Sleek matte finish shipping box logo mockup' }
                      ].map((m) => (
                        <button
                          key={m.label}
                          onClick={() => handleGenerateMockup(m.val)}
                          disabled={mockupLoading}
                          className="p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-[11px] font-bold hover:border-indigo-500 hover:shadow-md transition-all text-left flex flex-col justify-between h-24 shadow-sm active:scale-95"
                        >
                          <span className="opacity-60 uppercase text-[9px] mb-1">{m.label.split(' ')[0]}</span>
                          <span>{m.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-black flex items-center gap-2 mb-4 tracking-tight"><LayoutGrid className="w-5 h-5 text-purple-500" /> Identity Architecture</h3>
                    <button onClick={handleGeneratePalettes} disabled={paletteLoading} className="w-full p-5 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-2xl flex items-center justify-between group shadow-md hover:shadow-lg transition-all active:scale-98">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-purple-200 dark:bg-purple-800 flex items-center justify-center text-purple-600 shadow-inner"><Palette className="w-5 h-5" /></div>
                        <div className="text-left">
                          <div className="text-sm font-bold text-purple-900 dark:text-purple-100">Color Palette Engine</div>
                          <div className="text-[10px] text-purple-700 dark:text-purple-400">Harmonized color systems</div>
                        </div>
                      </div>
                      <RefreshCw className={`w-4 h-4 text-purple-400 ${paletteLoading ? 'animate-spin' : ''}`} />
                    </button>
                  </div>
                </div>
              </div>

              {strategyResult && <ResultDisplay content={strategyResult} loading={strategyLoading} title="Platform Strategy" />}
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-500 border-2 border-dashed border-slate-200/60 dark:border-white/5 rounded-[3rem] min-h-[550px] bg-slate-50/20 dark:bg-slate-900/20">
              <div className="w-24 h-24 rounded-[2rem] bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center mb-6 shadow-sm border border-indigo-100 dark:border-indigo-800/50">
                <Hexagon className="w-10 h-10 text-indigo-400" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 mb-2 tracking-tight">Begin Brand Design</h3>
              <p className="text-[15px] max-w-sm text-center leading-relaxed text-slate-500 px-4">
                Define your brand name, industry, and visual preferences to generate a complete identity system.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
