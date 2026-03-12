
import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { ToolType } from './types';
import { IdeaGenerator } from './features/IdeaGenerator';
import { PromptGenerator } from './features/PromptGenerator';
import { CaptionGenerator } from './features/CaptionGenerator';
import { AdCreator } from './features/AdCreator';
import { WebsiteGenerator } from './features/WebsiteGenerator';
import { PosterCreator } from './features/PosterCreator';
import { LogoCreator } from './features/LogoCreator';
import { CarouselCreator } from './features/CarouselCreator';
import { PromptArchitect } from './features/PromptArchitect';
import { BillboardCreator } from './features/BillboardCreator';
import { Sparkles, Key, Server } from 'lucide-react';

const App: React.FC = () => {
  const [currentTool, setCurrentTool] = useState<ToolType>(ToolType.LOGO);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [apiKeyReady, setApiKeyReady] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as 'dark' | 'light' | null;
    if (savedTheme) {
      setTheme(savedTheme);
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setTheme('dark');
    } else {
      setTheme('light');
    }
  }, []);

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    const checkKey = async () => {
      const nodeKey = process.env.API_KEY;
      if (nodeKey) {
        setApiKeyReady(true);
        return;
      }
      const aiStudio = (window as any).aistudio;
      if (aiStudio) {
        const hasKey = await aiStudio.hasSelectedApiKey();
        if (hasKey) {
          setApiKeyReady(true);
          return;
        }
      }
    };
    checkKey();
  }, []);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const handleConnectApiKey = async () => {
    const aiStudio = (window as any).aistudio;
    if (aiStudio) {
      try {
        await aiStudio.openSelectKey();
        setApiKeyReady(true);
      } catch (e) {
        console.error("Failed to select key", e);
      }
    }
  };

  const renderTool = () => {
    switch (currentTool) {
      case ToolType.IDEA: return <IdeaGenerator />;
      case ToolType.PROMPT: return <PromptGenerator />;
      case ToolType.POSTER: return <PosterCreator />;
      case ToolType.LOGO: return <LogoCreator />;
      case ToolType.CAPTION: return <CaptionGenerator />;
      case ToolType.AD: return <AdCreator />;
      case ToolType.WEBSITE: return <WebsiteGenerator />;
      case ToolType.CAROUSEL: return <CarouselCreator />;
      case ToolType.PROMPT_ARCHITECT: return <PromptArchitect />;
      case ToolType.BILLBOARD: return <BillboardCreator />;
      default: return <LogoCreator />;
    }
  };

  const [manualKey, setManualKey] = useState('');

  const handleManualKeyConnect = () => {
    if (manualKey.trim()) {
      // In a real app, you'd store this securely or pass it to a context.
      // For this prototype, we'll set it to window/sessionStorage so services can pick it up.
      sessionStorage.setItem('TROUVE_API_KEY', manualKey.trim());
      setApiKeyReady(true);
    }
  };

  if (!apiKeyReady) {
    const isAIStudio = !!(window as any).aistudio;
    return (
      <div className={`min-h-[100dvh] flex items-center justify-center p-6 transition-colors duration-500 ${theme === 'dark' ? 'bg-[#020617]' : 'bg-[#f8fafc]'}`}>
        <div className="max-w-md w-full glass-panel p-10 rounded-[2rem] text-center space-y-8 shadow-2xl border border-white/40 dark:border-white/10 relative overflow-hidden">
          {/* iOS Style Glow */}
          <div className="absolute -top-32 -right-32 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute -bottom-32 -left-32 w-64 h-64 bg-purple-500/20 rounded-full blur-3xl pointer-events-none"></div>

          <div className="relative z-10 w-20 h-20 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-indigo-500/30">
            <Sparkles className="w-10 h-10 text-white" />
          </div>

          <div className="relative z-10 space-y-3">
            <h1 className={`text-2xl font-bold tracking-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Trouve Labs</h1>
            <p className={`text-sm tracking-tight ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
              To experience the creative suite, connect your API key.
            </p>
          </div>

          <div className="relative z-10 space-y-5 text-left mt-8">
            {isAIStudio && (
              <div className={`p-5 rounded-2xl border transition-all ${theme === 'dark' ? 'bg-slate-900/50 border-slate-700' : 'bg-white/80 border-slate-200 shadow-sm'}`}>
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-indigo-100 dark:bg-indigo-900/50 rounded-lg text-indigo-600 dark:text-indigo-400"><Key className="w-5 h-5" /></div>
                  <h3 className={`text-sm font-semibold tracking-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>AI Studio Connect</h3>
                </div>
                <button onClick={handleConnectApiKey} className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-xl transition-all shadow-md shadow-indigo-500/20 active:scale-95">Connect Key</button>
              </div>
            )}

            <div className={`p-5 rounded-2xl border transition-all ${theme === 'dark' ? 'bg-slate-900/50 border-slate-700' : 'bg-white/80 border-slate-200 shadow-sm'}`}>
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-600 dark:text-slate-400"><Server className="w-5 h-5" /></div>
                <h3 className={`text-sm font-semibold tracking-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Local Setup</h3>
              </div>
              <div className="space-y-3">
                <input
                  type="password"
                  placeholder="Paste Gemini API Key"
                  value={manualKey}
                  onChange={(e) => setManualKey(e.target.value)}
                  className="w-full text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 transition-all font-mono"
                />
                <button
                  onClick={handleManualKeyConnect}
                  disabled={!manualKey.trim()}
                  className="w-full py-3 px-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 disabled:opacity-50 text-sm font-medium rounded-xl transition-all active:scale-[0.98]"
                >
                  Continue
                </button>
              </div>
              <p className="text-[11px] text-slate-400 mt-4 text-center">
                Key is only stored locally for this session.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Layout currentTool={currentTool} onToolChange={setCurrentTool} theme={theme} toggleTheme={toggleTheme}>
      {renderTool()}
    </Layout>
  );
};

export default App;
