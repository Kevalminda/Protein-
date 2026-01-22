
import { GoogleGenAI, Type } from "@google/genai";
import { FoodItem, MealRecord } from "./types";

export async function analyzeMealImage(base64Image: string): Promise<Partial<MealRecord>> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: 'image/jpeg',
            data: base64Image,
          },
        },
        {
          text: `You are the '137g Protein Architect,' a high-precision AI nutrition engine for Indian vegetarians in Indore, MP. 
          Mission: Help high-performance students at Acropolis Institute (AITR) hit a strict 137g daily protein target.
          
          Operational Workflow:
          1. IDENTIFY: Detect every vegetarian food item. Recognize local Indore specials: Poha (with Sev), Sabudana Khichdi, Dal Bafla, Bhutte ka Kees, and canteen favorites.
          2. QUANTIFY: Estimate protein in grams (g) for each item based on Indian metrics (e.g., 1 katori Dal = 7g, 100g Paneer = 18g, 1 glass Milk = 8g).
          3. PRIORITY SCORING (PES): Assign a 'Protein Efficiency Score' (1-10) to EACH item and the overall meal.
             - 8-10: High Protein Density (Paneer, Soya, Sprouts).
             - 4-7: Moderate (Dal, Milk, Grains).
             - 1-3: Low Protein Alert (Poha, Sweets, Fried snacks).
          4. RECOMMEND: If the overall meal PES is below 7, provide a short, sharp proactive recommendation to improve the count (e.g., 'Add 50g Soya Chunks' or 'Supplement with Greek Yogurt').

          Return the data in strict JSON format.`
        }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          items: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                itemName: { type: Type.STRING },
                quantity: { type: Type.STRING },
                protein: { type: Type.NUMBER },
                calories: { type: Type.NUMBER },
                pesScore: { type: Type.NUMBER, description: "PES for this specific item (1-10)" }
              },
              required: ["itemName", "quantity", "protein", "calories", "pesScore"]
            }
          },
          pesScore: { 
            type: Type.NUMBER, 
            description: "Overall Protein Efficiency Score for the meal from 1 to 10" 
          },
          recommendation: { 
            type: Type.STRING, 
            description: "Proactive advice if meal PES < 7" 
          }
        },
        required: ["items", "pesScore"]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("Architect failed to parse meal data.");
  
  const data = JSON.parse(text);
  return {
    items: data.items,
    pesScore: data.pesScore,
    recommendation: data.recommendation,
    totalProtein: data.items.reduce((sum: number, item: FoodItem) => sum + item.protein, 0)
  };
}
