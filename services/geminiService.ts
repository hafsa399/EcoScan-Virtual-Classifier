import { GoogleGenAI, Type, Schema } from "@google/genai";
import { ClassificationResult, WasteColor } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const itemSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    itemName: {
      type: Type.STRING,
      description: "The name of the waste item(s). If multiple similar items are grouped, list them (e.g., 'Plastic Bottles & Containers').",
    },
    category: {
      type: Type.STRING,
      description: "The short category name of the waste (e.g., 'Recycle', 'Compost', 'Hazardous', 'Trash').",
    },
    flagColor: {
      type: Type.STRING,
      enum: ["Green", "Yellow", "Red", "Brown"],
      description: "The color flag associated with the disposal method.",
    },
    disposalInstructions: {
      type: Type.STRING,
      description: "Concise instructions on how to dispose of the item(s) correctly.",
    },
    reasoning: {
      type: Type.STRING,
      description: "A short explanation of why it belongs in this category (max 1 sentence).",
    },
    confidence: {
      type: Type.NUMBER,
      description: "Confidence score between 0 and 1.",
    },
  },
  required: ["itemName", "category", "flagColor", "disposalInstructions", "reasoning", "confidence"],
};

const responseSchema: Schema = {
  type: Type.ARRAY,
  items: itemSchema,
};

export const analyzeWasteImage = async (base64Image: string): Promise<ClassificationResult[]> => {
  try {
    // Strip the data URL prefix if present to get just the base64 string
    const base64Data = base64Image.replace(/^data:image\/\w+;base64,/, "");

    const prompt = `
      Analyze this image and identify ALL waste items present.
      
      Classification & Grouping Rules:
      1. **GROUP ITEMS** that share the SAME disposal category (e.g., Recycle) AND similar material type (e.g., Plastic). 
         - Example: "Water Bottle" and "Soda Bottle" -> Group into ONE entry named "Plastic Bottles".
         - Example: "Cardboard Box" and "Paper Sheet" -> Group into ONE entry named "Paper & Cardboard".
      2. **SEPARATE ITEMS** that belong to different disposal categories or fundamentally different handling requirements.
         - Example: "Battery" (Hazard) and "Banana Peel" (Compost) -> MUST be TWO separate entries.
      
      Disposal Categories:
      - **Green (Recycle):** Aluminum cans, clean cardboard, rigid plastics (bottles/jugs), paper, glass.
      - **Yellow (Compost):** Food scraps, organic waste, greasy/stained cardboard (pizza boxes), yard trimmings.
      - **Red (Hazard):** Batteries, electronics (e-waste), chemicals, light bulbs. NEVER trash or recycle.
      - **Brown (Trash):** Soft plastics (wrappers/bags), styrofoam, composite packaging, diapers, hygiene products.

      For each resulting entry, provide clear, actionable disposal instructions.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg", // Assuming JPEG for simplicity from canvas/input, Gemini handles most image types flexibly
              data: base64Data,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response from AI model.");
    }

    const result = JSON.parse(text) as ClassificationResult[];
    return result;

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw new Error("Failed to analyze image. Please try again.");
  }
};