
import React from 'react';
import { ToolType, NavItem } from '../types';
import { VoiceInputButton } from './VoiceInputButton';
import {
  Lightbulb,
  Image as ImageIcon,
  MessageSquare,
  Megaphone,
  Sparkles,
  Sun,
  Moon,
  Globe,
  RectangleVertical,
  Hexagon,
  Copy as CarouselIcon,
  Terminal,
  Columns as BillboardIcon,
  Zap
} from 'lucide-react';

interface LayoutProps {
  currentTool: ToolType;
  onToolChange: (tool: ToolType) => void;
  children: React.ReactNode;
  theme: 'dark' | 'light';
  toggleTheme: () => void;
}

const navItems: NavItem[] = [
  {
    id: ToolType.LOGO,
    label: 'Logo Studio',
    icon: 'hexagon',
    description: 'Brand Identity'
  },
  {
    id: ToolType.WEBSITE,
    label: 'Web Architect',
    icon: 'globe',
    description: 'Landing Pages'
  },
  {
    id: ToolType.POSTER,
    label: 'Poster Lab',
    icon: 'poster',
    description: 'Visual Art'
  },
  {
    id: ToolType.IDEA,
    label: 'Idea Lab',
    icon: 'lightbulb',
    description: 'Viral Concepts'
  },
  {
    id: ToolType.AD,
    label: 'Ad Studio',
    icon: 'megaphone',
    description: 'Ad Campaigns'
  },
  {
    id: ToolType.CAPTION,
    label: 'Copy Lab',
    icon: 'message',
    description: 'Social Copy'
  }
];

const getIcon = (name: string, active: boolean, isDark: boolean) => {
  const activeColor = 'text-indigo-600 dark:text-indigo-400';
  const inactiveColor = 'text-slate-400 group-hover:text-indigo-500 dark:group-hover:text-indigo-300';

  const className = `w-5 h-5 ${active ? activeColor : inactiveColor}`;
  switch (name) {
    case 'lightbulb': return <Lightbulb className={className} />;
    case 'image': return <ImageIcon className={className} />;
    case 'message': return <MessageSquare className={className} />;
    case 'megaphone': return <Megaphone className={className} />;
    case 'globe': return <Globe className={className} />;
    case 'poster': return <RectangleVertical className={className} />;
    case 'hexagon': return <Hexagon className={className} />;
    case 'carousel': return <CarouselIcon className={className} />;
    case 'terminal': return <Terminal className={className} />;
    case 'billboard': return <BillboardIcon className={className} />;
    default: return <Sparkles className={className} />;
  }
};

export const Layout: React.FC<LayoutProps> = ({ currentTool, onToolChange, children, theme, toggleTheme }) => {
  const isDark = theme === 'dark';

  return (
    <div className="flex h-[100dvh] bg-[#f8fafc] dark:bg-[#020617] text-slate-900 dark:text-slate-200 overflow-hidden transition-colors duration-500 selection:bg-indigo-500/30">
      <aside className="w-[280px] bg-white/60 dark:bg-slate-900/40 backdrop-blur-3xl border-r border-slate-200/50 dark:border-white/5 hidden lg:flex flex-col transition-colors duration-500 z-20">
        <div className="px-6 py-8 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-xl leading-tight tracking-tight text-slate-900 dark:text-white">Trouve</h1>
            <h2 className="text-[11px] font-bold tracking-widest text-slate-400 dark:text-slate-500 uppercase mt-0.5">Idea Lab</h2>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onToolChange(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all duration-300 group text-left ${currentTool === item.id
                  ? 'bg-white dark:bg-slate-800/80 text-indigo-600 dark:text-indigo-400 shadow-sm border border-slate-200/50 dark:border-white/5'
                  : 'hover:bg-black/5 dark:hover:bg-white/5 text-slate-500 dark:text-slate-400 border border-transparent'
                }`}
            >
              <div className={`transition-transform duration-300 ${currentTool === item.id ? 'scale-110' : 'group-hover:scale-110'}`}>
                {getIcon(item.icon, currentTool === item.id, isDark)}
              </div>
              <span className={`font-semibold text-[13px] tracking-tight ${currentTool === item.id ? 'text-indigo-600 dark:text-indigo-400' : 'group-hover:text-slate-900 dark:group-hover:text-slate-200'}`}>
                {item.label}
              </span>
            </button>
          ))}
        </nav>

        <div className="p-4 space-y-3">
          <div className="p-4 bg-white/80 dark:bg-slate-800/50 rounded-2xl border border-slate-200/50 dark:border-white/5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-widest text-slate-400">Assistant</span>
              <Zap className="w-3.5 h-3.5 text-indigo-500 animate-pulse" />
            </div>
            <div className="flex justify-center">
              <VoiceInputButton isGlobal={true} />
            </div>
          </div>
          <button
            onClick={toggleTheme}
            className="w-full flex items-center justify-between p-4 rounded-2xl bg-white/80 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-500 dark:text-slate-400 border border-slate-200/50 dark:border-white/5 shadow-sm active:scale-[0.98]"
          >
            <span className="text-[13px] font-semibold tracking-tight">Appearance</span>
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col relative overflow-hidden bg-slate-50 dark:bg-[#020617]">
        {/* iOS ambient background layer */}
        <div className="absolute top-0 inset-x-0 h-64 bg-gradient-to-b from-indigo-50/50 dark:from-indigo-900/10 to-transparent pointer-events-none"></div>

        {/* Mobile Header */}
        <header className="lg:hidden fixed top-0 w-full h-[72px] bg-white/70 dark:bg-slate-900/60 backdrop-blur-2xl border-b border-slate-200/50 dark:border-white/5 z-50 flex items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-[15px] tracking-tight text-slate-900 dark:text-white">Trouve</span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={toggleTheme} className="p-2 text-slate-500">
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <VoiceInputButton isGlobal={true} />
          </div>
        </header>

        <div className="flex-1 overflow-y-auto px-4 md:px-8 pt-24 md:pt-10 pb-32 lg:pb-10 scroll-smooth">
          <div className="max-w-4xl mx-auto w-full">
            {children}
          </div>
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav
        className="lg:hidden fixed bottom-0 w-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl border-t border-slate-200/50 dark:border-white/5 z-50 transition-colors duration-500 pb-safe"
      >
        <div className="flex overflow-x-auto no-scrollbar py-2 px-2 snap-x">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onToolChange(item.id)}
              className={`snap-center p-2 mx-1 rounded-2xl flex flex-col items-center flex-shrink-0 w-[4.5rem] transition-all duration-300 ${currentTool === item.id
                  ? 'text-indigo-600 dark:text-indigo-400 bg-black/5 dark:bg-white/5'
                  : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
                }`}
            >
              <div className={`mb-1.5 transition-transform duration-300 ${currentTool === item.id ? 'scale-110' : ''}`}>
                {getIcon(item.icon, currentTool === item.id, isDark)}
              </div>
              <span className="text-[10px] font-semibold tracking-tight truncate w-full text-center">{item.label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
};
