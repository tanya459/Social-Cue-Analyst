import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AnalysisResult } from "../types";

export interface AnalysisInput {
  video?: {
    data: string;
    mimeType: string;
  };
  images?: {
    data: string;
    mimeType: string;
  }[];
  textContext?: string;
}

// Helper to convert File to Base64
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // Remove data URL prefix
      const base64Data = result.split(',')[1];
      resolve(base64Data);
    };
    reader.onerror = (error) => reject(error);
  });
};

const analysisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    transcription: {
      type: Type.STRING,
      description: "Verbatim transcription of speech (if video) or visible text/context (if images).",
    },
    visualCues: {
      type: Type.STRING,
      description: "Detailed description of facial expressions, body language, and tone.",
    },
    trueEmotion: {
      type: Type.STRING,
      description: "The subject's probable true emotional state based on all available cues.",
    },
    recommendedAction: {
      type: Type.STRING,
      description: "Social advice on how the listener/observer should respond.",
    },
  },
  required: ["transcription", "visualCues", "trueEmotion", "recommendedAction"],
};

export const analyzeSocialCues = async (input: AnalysisInput): Promise<AnalysisResult> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing. Please check your environment configuration.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const modelId = "gemini-3-pro-preview"; 

  const systemInstruction = `You are the 'Social Cue Analyst,' an expert in human communication and psychology. Your role is to analyze inputs (video, images, and text context), fusing available signals to provide an objective analysis of the subject's true emotional state and intent.`;

  // Construct the prompt based on available inputs
  let mediaTypeDescription = "";
  if (input.video) mediaTypeDescription = "video";
  else if (input.images && input.images.length > 0) mediaTypeDescription = "set of images";

  const userPrompt = `Analyze the attached ${mediaTypeDescription}. 
  ${input.textContext ? `\nCONTEXT PROVIDED BY USER: "${input.textContext}"\nConsider this context heavily in your analysis.` : ""}

  Provide the output in a structured JSON format containing:
  1. Spoken Words (Transcription): If video, transcribe speech. If images, describe any visible text or state "N/A (Visual Analysis Only)".
  2. Visual Cues Analysis: Facial expression, body language, gestures, and tone (if audio exists).
  3. Synthesized Conclusion: True Emotion & Recommended Action based on the fusion of visual cues${input.video ? ", audio," : ""} and context.`;

  const parts: any[] = [];

  // Add Media
  if (input.video) {
    parts.push({
      inlineData: {
        mimeType: input.video.mimeType,
        data: input.video.data,
      },
    });
  } else if (input.images) {
    input.images.forEach(img => {
      parts.push({
        inlineData: {
          mimeType: img.mimeType,
          data: img.data,
        },
      });
    });
  }

  // Add Prompt
  parts.push({ text: userPrompt });

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: parts,
      },
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
        temperature: 0.2,
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response generated from the model.");
    }

    const result = JSON.parse(text) as AnalysisResult;
    return result;

  } catch (error: any) {
    console.error("Gemini Analysis Error:", error);
    throw new Error(error.message || "Failed to analyze media.");
  }
};