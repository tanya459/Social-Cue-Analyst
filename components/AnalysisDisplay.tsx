import React from 'react';
import { AnalysisResult } from '../types';
import { ChatBubbleLeftRightIcon, EyeIcon, SparklesIcon, ChartBarIcon } from '@heroicons/react/24/outline';

interface AnalysisDisplayProps {
  result: AnalysisResult;
}

const AnalysisDisplay: React.FC<AnalysisDisplayProps> = ({ result }) => {
  return (
    <div className="w-full space-y-8 pb-12">
      
      {/* Section Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-slate-700 to-transparent"></div>
        <span className="text-slate-400 text-xs font-bold uppercase tracking-widest px-2">Analysis Complete</span>
        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-slate-700 to-transparent"></div>
      </div>

      {/* Grid for Inputs Analysis */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Transcription Card */}
        <div className="glass-panel rounded-3xl p-8 hover:bg-slate-800/40 transition-all duration-300 group">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 bg-cyan-950/50 text-cyan-400 rounded-xl border border-cyan-500/20 group-hover:border-cyan-500/40 transition-colors">
              <ChatBubbleLeftRightIcon className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg text-slate-200">Transcription / Text</h3>
          </div>
          <div className="prose prose-invert prose-sm max-w-none">
            <p className="text-slate-400 italic leading-relaxed border-l-2 border-cyan-500/30 pl-4 py-1">
              "{result.transcription}"
            </p>
          </div>
        </div>

        {/* Visual Cues Card */}
        <div className="glass-panel rounded-3xl p-8 hover:bg-slate-800/40 transition-all duration-300 group">
          <div className="flex items-center gap-3 mb-6">
             <div className="p-2.5 bg-fuchsia-950/50 text-fuchsia-400 rounded-xl border border-fuchsia-500/20 group-hover:border-fuchsia-500/40 transition-colors">
              <EyeIcon className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg text-slate-200">Visual Signals</h3>
          </div>
          <div className="prose prose-invert prose-sm max-w-none">
            <p className="text-slate-400 leading-relaxed">
              {result.visualCues}
            </p>
          </div>
        </div>
      </div>

      {/* Synthesis / Conclusion Card */}
      <div className="relative overflow-hidden rounded-3xl shadow-2xl shadow-violet-900/10 transform hover:-translate-y-1 transition-all duration-500 border border-violet-500/20">
        {/* Background Gradients */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-900 to-violet-950/30"></div>
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-violet-500/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-fuchsia-500/10 rounded-full blur-3xl"></div>

        <div className="relative z-10 p-8 md:p-12">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10 border-b border-white/5 pb-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-2xl shadow-lg shadow-violet-500/20">
                <SparklesIcon className="w-7 h-7 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-2xl tracking-tight text-white">Synthesized Intelligence</h3>
                <p className="text-violet-300/60 text-sm font-medium">Multimodal Fusion Result</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono text-slate-500 bg-black/20 px-3 py-1 rounded-full border border-white/5">
              <ChartBarIcon className="w-3 h-3" />
              <span>CONFIDENCE: HIGH</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-16">
            <div className="space-y-4">
              <h4 className="flex items-center gap-2 text-xs font-bold text-violet-400 uppercase tracking-widest">
                <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse"></span>
                Emotional State
              </h4>
              <p className="text-2xl md:text-3xl font-medium leading-tight text-white drop-shadow-lg">
                {result.trueEmotion}
              </p>
            </div>

            <div className="space-y-4 md:border-l md:border-white/10 md:pl-12">
              <h4 className="flex items-center gap-2 text-xs font-bold text-emerald-400 uppercase tracking-widest">
                 <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                Recommended Strategy
              </h4>
              <p className="text-lg text-slate-300 leading-relaxed font-light">
                {result.recommendedAction}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalysisDisplay;