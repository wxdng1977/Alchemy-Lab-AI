import { GoogleGenAI, Type, Schema } from "@google/genai";
import { ReactionResult } from '../types';

// Define the response schema for reliable JSON output
const reactionSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    success: { type: Type.BOOLEAN, description: "True if a valid chemical reaction or mixture forms." },
    compoundName: { type: Type.STRING, description: "The name of the resulting compound (e.g., Sodium Chloride) or mixture." },
    formula: { type: Type.STRING, description: "Chemical formula (e.g., NaCl)." },
    description: { type: Type.STRING, description: "A brief, educational description of the reaction and properties of the result in Chinese." },
    equation: { type: Type.STRING, description: "The balanced chemical equation." },
    hazards: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING },
      description: "List of safety hazards (e.g., Explosive, Toxic)." 
    },
    type: {
      type: Type.STRING,
      enum: ['synthesis', 'decomposition', 'combustion', 'other', 'none'],
      description: "The type of chemical reaction."
    }
  },
  required: ["success", "description"],
};

// Helper to clean JSON string from Markdown formatting
const cleanJson = (text: string): string => {
  let clean = text.replace(/```json\s*|\s*```/g, "").trim();
  // Ensure we only have the JSON object
  const firstOpen = clean.indexOf('{');
  const lastClose = clean.lastIndexOf('}');
  if (firstOpen !== -1 && lastClose !== -1) {
    clean = clean.substring(firstOpen, lastClose + 1);
  }
  return clean;
};

export const predictReaction = async (elementSymbols: string[]): Promise<ReactionResult> => {
  try {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      console.error("API Key missing");
      return {
        success: false,
        description: "API 密钥缺失，请检查配置。"
      };
    }

    const ai = new GoogleGenAI({ apiKey });

    const prompt = `
      Simulate a chemical reaction between these elements: ${elementSymbols.join(', ')}.
      
      Rules:
      1. Return ONLY valid JSON.
      2. If the ratio is wrong, assume the most common stable compound.
      3. If no reaction occurs, return success: false.
      4. Provide description in Chinese (Simplified).
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: reactionSchema,
        temperature: 0.3, 
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    const cleanedText = cleanJson(text);
    return JSON.parse(cleanedText) as ReactionResult;

  } catch (error) {
    console.error("Gemini API Error:", error);
    return {
      success: false,
      description: "AI 分析遇到问题，请检查网络或重试。",
      hazards: ["分析错误"]
    };
  }
};