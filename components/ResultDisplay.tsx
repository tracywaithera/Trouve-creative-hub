import React from 'react';
import { Copy, Check } from 'lucide-react';
import Markdown from 'react-markdown';

interface ResultDisplayProps {
  content: string;
  loading: boolean;
  title: string;
}

export const ResultDisplay: React.FC<ResultDisplayProps> = ({ content, loading, title }) => {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="w-full h-80 md:h-96 glass-panel rounded-2xl p-6 md:p-8 flex flex-col items-center justify-center animate-pulse transition-all">
        <div className="w-12 h-12 md:w-16 md:h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-indigo-600 dark:text-indigo-400 font-medium text-base md:text-lg">Thinking creatively...</p>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-2">Connecting to neural network</p>
      </div>
    );
  }

  if (!content) return null;

  return (
    <div className="w-full glass-panel rounded-2xl overflow-hidden shadow-xl animate-fade-in-up mt-6 md:mt-8 transition-all">
      <div className="bg-slate-50/80 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700 p-3 md:p-4 flex justify-between items-center">
        <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm md:text-base">{title} Result</h3>
        <button 
          onClick={handleCopy}
          className="flex items-center gap-2 text-xs font-medium px-3 py-1.5 rounded-lg bg-white dark:bg-slate-700 hover:bg-slate-100 dark:hover:bg-slate-600 border border-slate-200 dark:border-slate-600 transition-colors text-slate-600 dark:text-slate-300 shadow-sm"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <div className="p-4 md:p-8 overflow-x-auto">
        <div className="markdown-body prose prose-sm md:prose-base prose-slate dark:prose-invert max-w-none">
          <Markdown>{content}</Markdown>
        </div>
      </div>
    </div>
  );
};
