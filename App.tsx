import React, { useState } from 'react';
import MediaInput, { MediaType } from './components/VideoUpload';
import AnalysisDisplay from './components/AnalysisDisplay';
import { analyzeSocialCues, fileToBase64, AnalysisInput } from './services/geminiService';
import { AnalysisResult } from './types';
import { SparklesIcon, CpuChipIcon, BoltIcon } from '@heroicons/react/24/solid';

const App: React.FC = () => {
  // Input State
  const [mediaType, setMediaType] = useState<MediaType>('video');
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [textContext, setTextContext] = useState<string>('');
  
  // Analysis State
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleClear = () => {
    setVideoFile(null);
    setImageFiles([]);
    setAnalysis(null);
    setError(null);
  };

  const handleAnalyze = async () => {
    if (mediaType === 'video' && !videoFile) return;
    if (mediaType === 'image' && imageFiles.length === 0) return;

    setIsLoading(true);
    setError(null);

    try {
      const input: AnalysisInput = {
        textContext: textContext.trim() || undefined
      };

      if (mediaType === 'video' && videoFile) {
        const base64 = await fileToBase64(videoFile);
        input.video = {
          data: base64,
          mimeType: videoFile.type
        };
      } else if (mediaType === 'image' && imageFiles.length > 0) {
        input.images = await Promise.all(imageFiles.map(async (file) => ({
          data: await fileToBase64(file),
          mimeType: file.type
        })));
      }

      const result = await analyzeSocialCues(input);
      setAnalysis(result);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred during analysis.");
    } finally {
      setIsLoading(false);
    }
  };

  const canAnalyze = (mediaType === 'video' && !!videoFile) || (mediaType === 'image' && imageFiles.length > 0);

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      
      {/* Abstract Background Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-violet-600/20 rounded-full blur-[120px] pointer-events-none mix-blend-screen animate-pulse" style={{ animationDuration: '4s' }}></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-fuchsia-600/20 rounded-full blur-[120px] pointer-events-none mix-blend-screen animate-pulse" style={{ animationDuration: '7s' }}></div>

      {/* Glass Header */}
      <header className="sticky top-0 z-50 border-b border-white/5 glass-panel shadow-lg shadow-black/5 transition-all duration-300 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 group cursor-default">
            <div className="relative">
              <div className="absolute inset-0 bg-violet-500 blur-lg opacity-40 group-hover:opacity-60 transition-opacity"></div>
              <div className="relative bg-gradient-to-tr from-slate-800 to-slate-900 p-2.5 rounded-xl border border-white/10 shadow-xl">
                 <CpuChipIcon className="w-6 h-6 text-violet-400" />
              </div>
            </div>
            <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-400 tracking-tight">
              Social Cue <span className="text-violet-400">Analyst</span>
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/50 border border-white/10 text-xs font-medium text-slate-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              System Online
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-violet-300 bg-violet-500/10 px-4 py-2 rounded-lg border border-violet-500/20 shadow-inner shadow-violet-500/5">
              <BoltIcon className="w-3.5 h-3.5" />
              Gemini 3.0 Pro
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow p-4 sm:p-8 relative z-10">
        <div className="max-w-5xl mx-auto space-y-16">
          
          {/* Hero Section */}
          <div className="text-center pt-10 pb-2 animate-fade-in-up">
            <h2 className="text-5xl sm:text-7xl font-bold text-white mb-6 tracking-tight leading-none drop-shadow-2xl">
              Decode the <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-fuchsia-400 to-white glow-text">Unspoken</span>
            </h2>
            <p className="text-slate-400 text-lg sm:text-xl max-w-2xl mx-auto leading-relaxed font-light">
              Harness multimodal AI to fuse <span className="text-slate-200 font-medium">visual micro-expressions</span> with <span className="text-slate-200 font-medium">verbal intonation</span>. Reveal hidden emotions and intent instantly.
            </p>
          </div>

          <div className="animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            <MediaInput
              mediaType={mediaType}
              setMediaType={setMediaType}
              videoFile={videoFile}
              onVideoSelected={(f) => { setVideoFile(f); setAnalysis(null); }}
              imageFiles={imageFiles}
              onImagesSelected={(files) => { setImageFiles(prev => [...prev, ...files]); setAnalysis(null); }}
              onRemoveImage={(idx) => setImageFiles(prev => prev.filter((_, i) => i !== idx))}
              textContext={textContext}
              onContextChange={setTextContext}
              onClear={handleClear}
              isLoading={isLoading}
            />
          </div>

          {/* Action Button */}
          {canAnalyze && !analysis && (
            <div className="flex justify-center animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
              <button
                onClick={handleAnalyze}
                disabled={isLoading}
                className={`
                  relative group px-12 py-5 rounded-2xl font-bold text-white text-lg transition-all duration-300 transform
                  ${isLoading 
                    ? 'bg-slate-800/50 cursor-wait border border-slate-700' 
                    : 'bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:scale-105 shadow-2xl shadow-violet-900/40 hover:shadow-fuchsia-500/30'
                  }
                `}
              >
                {/* Button Glow Effect */}
                <div className="absolute -inset-0.5 bg-gradient-to-r from-violet-500 to-fuchsia-500 rounded-2xl blur opacity-30 group-hover:opacity-75 transition duration-200"></div>
                
                <div className="relative flex items-center gap-3">
                  {isLoading ? (
                    <>
                       <svg className="animate-spin h-5 w-5 text-violet-200" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      <span className="text-violet-100">Processing Neural Data...</span>
                    </>
                  ) : (
                    <>
                      <SparklesIcon className="w-6 h-6 text-yellow-300" />
                      <span>Initiate Analysis</span>
                    </>
                  )}
                </div>
              </button>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="max-w-2xl mx-auto p-4 bg-red-950/30 border border-red-500/30 rounded-2xl text-red-200 flex items-start gap-4 shadow-lg backdrop-blur-sm animate-fade-in-up">
              <div className="bg-red-500/20 p-2 rounded-full">
                <svg className="w-5 h-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <div>
                <h3 className="font-bold text-red-100">Processing Error</h3>
                <p className="text-sm text-red-300 mt-1">{error}</p>
              </div>
            </div>
          )}

          {/* Results */}
          {analysis && (
            <div className="animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
              <AnalysisDisplay result={analysis} />
            </div>
          )}

        </div>
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-white/5 bg-slate-950/50 backdrop-blur-md py-8 text-center relative z-10">
        <p className="text-slate-600 text-sm font-medium hover:text-slate-400 transition-colors">
          &copy; {new Date().getFullYear()} Social Cue Analyst. Confidential AI Analysis.
        </p>
      </footer>
    </div>
  );
};

export default App;