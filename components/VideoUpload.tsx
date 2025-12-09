import React, { useRef, useState, useEffect } from 'react';
import { 
  VideoCameraIcon, 
  PhotoIcon, 
  XMarkIcon, 
  DocumentTextIcon,
  ArrowUpTrayIcon
} from '@heroicons/react/24/outline';

export type MediaType = 'video' | 'image';

interface MediaInputProps {
  mediaType: MediaType;
  setMediaType: (type: MediaType) => void;
  videoFile: File | null;
  onVideoSelected: (file: File) => void;
  imageFiles: File[];
  onImagesSelected: (files: File[]) => void;
  onRemoveImage: (index: number) => void;
  textContext: string;
  onContextChange: (text: string) => void;
  onClear: () => void;
  isLoading: boolean;
}

const MediaInput: React.FC<MediaInputProps> = ({ 
  mediaType, 
  setMediaType,
  videoFile, 
  onVideoSelected, 
  imageFiles,
  onImagesSelected,
  onRemoveImage,
  textContext,
  onContextChange,
  onClear, 
  isLoading 
}) => {
  const videoInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState<string | null>(null);
  const [imagePreviewUrls, setImagePreviewUrls] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  // Video Handling
  const handleVideoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 50 * 1024 * 1024) { 
        alert("File size too large. Please upload under 50MB.");
        return;
      }
      if (!file.type.startsWith('video/')) {
        alert("Please upload a valid video file.");
        return;
      }
      const url = URL.createObjectURL(file);
      setVideoPreviewUrl(url);
      onVideoSelected(file);
    }
  };

  // Image Handling
  const handleImagesChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      const newFiles = Array.from(event.target.files);
      const validFiles = newFiles.filter(f => f.type.startsWith('image/'));
      if (validFiles.length !== newFiles.length) alert("Some non-image files were skipped.");
      
      onImagesSelected(validFiles);
    }
  };

  useEffect(() => {
    imagePreviewUrls.forEach(url => URL.revokeObjectURL(url));
    const newUrls = imageFiles.map(file => URL.createObjectURL(file));
    setImagePreviewUrls(newUrls);
    return () => {
      newUrls.forEach(url => URL.revokeObjectURL(url));
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imageFiles]);

  useEffect(() => {
    if (videoFile) {
       const url = URL.createObjectURL(videoFile);
       setVideoPreviewUrl(url);
       return () => URL.revokeObjectURL(url);
    } else {
      setVideoPreviewUrl(null);
    }
  }, [videoFile]);

  return (
    <div className="w-full max-w-3xl mx-auto space-y-8">
      
      {/* Context Input Section */}
      <div className="glass-panel rounded-2xl p-6 shadow-2xl transition-all group focus-within:ring-1 focus-within:ring-violet-500/50 focus-within:border-violet-500/50">
        <label className="flex items-center gap-2 mb-3 text-slate-300 font-semibold text-sm uppercase tracking-widest">
          <DocumentTextIcon className="w-5 h-5 text-violet-400 group-focus-within:text-violet-300 transition-colors" />
          Contextual Background (Optional)
        </label>
        <textarea
          value={textContext}
          onChange={(e) => onContextChange(e.target.value)}
          placeholder="E.g., 'This video is from a tense job interview,' or 'This is a photo from a first date.' Context helps the AI calibrate its baseline."
          className="w-full bg-slate-950/50 p-4 border border-slate-700/50 rounded-xl text-slate-200 placeholder:text-slate-600 focus:bg-slate-900 focus:ring-0 focus:border-violet-500/50 outline-none transition-all text-sm min-h-[100px] resize-y shadow-inner"
          disabled={isLoading}
        />
      </div>

      {/* Tabs / Segmented Control */}
      <div className="bg-slate-900/80 p-1.5 rounded-xl flex gap-1 shadow-inner border border-white/5 max-w-md mx-auto backdrop-blur-md">
        <button
          onClick={() => { setMediaType('video'); onClear(); }}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-semibold rounded-lg transition-all duration-300 ${
            mediaType === 'video' 
              ? 'bg-slate-800 text-violet-300 shadow-md ring-1 ring-white/10' 
              : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
          }`}
          disabled={isLoading}
        >
          <VideoCameraIcon className="w-5 h-5" />
          Video Feed
        </button>
        <button
          onClick={() => { setMediaType('image'); onClear(); }}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-semibold rounded-lg transition-all duration-300 ${
            mediaType === 'image' 
              ? 'bg-slate-800 text-fuchsia-300 shadow-md ring-1 ring-white/10' 
              : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
          }`}
          disabled={isLoading}
        >
          <PhotoIcon className="w-5 h-5" />
          Static Imagery
        </button>
      </div>

      {/* Upload Areas */}
      <div className="relative group perspective-1000">
        
        {/* VIDEO MODE */}
        {mediaType === 'video' && (
          !videoPreviewUrl ? (
            <div 
              onClick={() => !isLoading && videoInputRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const file = e.dataTransfer.files?.[0];
                if (file && file.type.startsWith('video/')) {
                  const url = URL.createObjectURL(file);
                  setVideoPreviewUrl(url);
                  onVideoSelected(file);
                }
              }}
              className={`
                relative overflow-hidden border-2 border-dashed rounded-3xl p-16 flex flex-col items-center justify-center text-center transition-all duration-500
                ${isLoading 
                  ? 'border-slate-800 bg-slate-900/50 opacity-40 cursor-wait' 
                  : isDragging 
                    ? 'border-violet-500 bg-violet-500/10 scale-[1.01] shadow-[0_0_30px_rgba(139,92,246,0.2)]' 
                    : 'border-slate-700 bg-slate-900/30 hover:bg-slate-800/50 hover:border-violet-400/50 hover:shadow-2xl hover:shadow-violet-900/10 cursor-pointer'
                }
              `}
            >
              <input
                type="file"
                ref={videoInputRef}
                onChange={handleVideoChange}
                accept="video/*"
                className="hidden"
                disabled={isLoading}
              />
              <div className={`p-6 rounded-2xl mb-6 transition-all duration-500 group-hover:scale-110 shadow-xl ${isLoading ? 'bg-slate-800' : 'bg-gradient-to-tr from-violet-600 to-indigo-600'}`}>
                <ArrowUpTrayIcon className={`w-8 h-8 text-white`} />
              </div>
              <h3 className="text-xl font-bold text-slate-200 mb-2 group-hover:text-white transition-colors">Select Video Source</h3>
              <p className="text-slate-500 text-sm group-hover:text-slate-400">Drag & Drop or Click (Max 50MB)</p>
            </div>
          ) : (
            <div className="relative rounded-3xl overflow-hidden shadow-2xl shadow-black/50 ring-1 ring-white/10 bg-black group-hover:ring-violet-500/30 transition-all">
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none z-10"></div>
              <button
                onClick={onClear}
                disabled={isLoading}
                className="absolute top-4 right-4 z-20 p-2 bg-black/50 hover:bg-red-500/90 text-white rounded-full transition-all backdrop-blur-md border border-white/10 hover:border-red-400"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
              <video src={videoPreviewUrl} controls className="w-full max-h-[500px] object-contain mx-auto relative z-0" />
            </div>
          )
        )}

        {/* IMAGE MODE */}
        {mediaType === 'image' && (
          <div className="space-y-6">
            <div 
              onClick={() => !isLoading && imageInputRef.current?.click()}
              className={`
                relative overflow-hidden border-2 border-dashed rounded-3xl p-12 flex flex-col items-center justify-center text-center transition-all duration-500
                ${isLoading 
                  ? 'border-slate-800 bg-slate-900/50 opacity-40' 
                  : 'border-slate-700 bg-slate-900/30 hover:bg-slate-800/50 hover:border-fuchsia-400/50 hover:shadow-2xl hover:shadow-fuchsia-900/10 cursor-pointer'
                }
              `}
            >
              <input
                type="file"
                ref={imageInputRef}
                onChange={handleImagesChange}
                accept="image/*"
                multiple
                className="hidden"
                disabled={isLoading}
              />
              <div className={`p-6 rounded-2xl mb-6 transition-transform duration-500 group-hover:scale-110 shadow-xl ${isLoading ? 'bg-slate-800' : 'bg-gradient-to-tr from-fuchsia-600 to-pink-600'}`}>
                <ArrowUpTrayIcon className={`w-8 h-8 text-white`} />
              </div>
              <h3 className="text-xl font-bold text-slate-200 mb-2 group-hover:text-white transition-colors">Select Images</h3>
              <p className="text-slate-500 text-sm group-hover:text-slate-400">Upload multiple frames for analysis</p>
            </div>

            {/* Image Previews */}
            {imagePreviewUrls.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 animate-fade-in-up">
                {imagePreviewUrls.map((url, idx) => (
                  <div key={idx} className="relative group/img aspect-square rounded-2xl overflow-hidden shadow-lg ring-1 ring-white/10 hover:ring-2 hover:ring-fuchsia-500 transition-all bg-slate-800">
                    <img src={url} alt={`Upload ${idx}`} className="w-full h-full object-cover transition-transform duration-700 group-hover/img:scale-110 opacity-80 group-hover/img:opacity-100" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover/img:opacity-100 transition-opacity duration-300"></div>
                    <button
                      onClick={() => onRemoveImage(idx)}
                      disabled={isLoading}
                      className="absolute top-2 right-2 p-1.5 bg-red-500/80 hover:bg-red-600 text-white rounded-full opacity-0 group-hover/img:opacity-100 transition-all backdrop-blur-sm transform scale-90 group-hover/img:scale-100 shadow-lg"
                    >
                      <XMarkIcon className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};

export default MediaInput;