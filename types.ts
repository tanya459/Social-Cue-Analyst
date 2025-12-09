export interface AnalysisResult {
  transcription: string;
  visualCues: string;
  trueEmotion: string;
  recommendedAction: string;
}

export interface AnalysisState {
  isLoading: boolean;
  error: string | null;
  result: AnalysisResult | null;
}
