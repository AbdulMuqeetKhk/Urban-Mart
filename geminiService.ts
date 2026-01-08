
import { GoogleGenAI } from "@google/genai";
import { Product } from "./types";

// Always use const ai = new GoogleGenAI({apiKey: process.env.API_KEY});
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getShoppingAdvice = async (query: string, products: Product[]) => {
  try {
    const context = `The user is shopping on Urban Mart, a premium minimalist e-commerce store. 
    Our products: ${products.map(p => `${p.name} ($${p.price}) - ${p.description}`).join(', ')}.
    Answer the user's question politely and suggest specific products if relevant. Keep it concise.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: query,
      config: {
        systemInstruction: context,
        temperature: 0.7,
      },
    });

    // The GenerateContentResponse object features a text property (not a method)
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "I'm having trouble connecting to my creative brain right now, but I'd suggest our best-sellers!";
  }
};
