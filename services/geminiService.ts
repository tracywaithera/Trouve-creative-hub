
import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";
import { Platform, AdFormat } from "../types";

const getAIClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing.");
  }
  return new GoogleGenAI({ apiKey });
};

const TEXT_MODEL = "gemini-3-flash-preview";
const PRO_MODEL = "gemini-3.1-pro-preview";
const IMAGE_MODEL = "gemini-2.5-flash-image";

export const optimizeInputPrompt = async (input: string, context: string): Promise<string> => {
  try {
    const ai = getAIClient();
    const prompt = `Act as an elite Creative Director and Senior Prompt Engineer. 
    Transform the following vague user input into a hyper-detailed, professional creative brief for a ${context}.
    User input: "${input}". 
    The refined prompt should include sensory details, artistic style, lighting requirements, and technical specifications.
    Output ONLY the improved prompt text. No conversational filler.`;
    const response = await ai.models.generateContent({
      model: TEXT_MODEL,
      contents: prompt,
    });
    return response.text?.trim() || input;
  } catch (error: any) {
    return input;
  }
};

export const generateIdeas = async (topic: string, tone: string): Promise<string> => {
  try {
    const ai = getAIClient();
    const prompt = `Act as a Viral Content Strategist. Generate 5 unique, high-engagement content ideas for the topic: "${topic}". 
    Tone: ${tone}. 
    For each idea, provide: 1. The Hook, 2. Narrative Arc, 3. Visual Concept. Use Markdown.`;
    const response = await ai.models.generateContent({
      model: TEXT_MODEL,
      contents: prompt,
    });
    return response.text || "No response.";
  } catch (error: any) {
    throw new Error(error.message);
  }
};

export const generateImagePrompt = async (concept: string, style: string): Promise<string> => {
  try {
    const ai = getAIClient();
    const prompt = `Act as a Professional Concept Artist. 
    Refine the concept: "${concept}" into a masterpiece-level prompt for an AI image generator.
    Style: ${style}. 
    Include details about composition, focal length, lighting, and texture.
    Output only the final prompt.`;
    const response = await ai.models.generateContent({
      model: TEXT_MODEL,
      contents: prompt,
    });
    return response.text || "No response.";
  } catch (error: any) {
    throw new Error(error.message);
  }
};

export const generateAdvancedPrompt = async (task: string, complexity: string): Promise<string> => {
  try {
    const ai = getAIClient();
    const prompt = `
      Act as an expert Prompt Architect. Engineer the ultimate prompt for: "${task}".
      Complexity Level: ${complexity}.
      Structure the output with: Persona, Background, Actionable Steps, Guardrails, and Output Blueprint.
    `;
    const response = await ai.models.generateContent({
      model: PRO_MODEL,
      contents: prompt,
      config: { thinkingConfig: { thinkingBudget: 4000 } }
    });
    return response.text || "No response.";
  } catch (error: any) {
    throw new Error(error.message);
  }
};

export const generateCaption = async (topic: string, platform: Platform, mood: string): Promise<string> => {
  try {
    const ai = getAIClient();
    const prompt = `Act as a Social Media Copywriter. Create a ${platform} caption for: "${topic}". 
    Mood: ${mood}. 
    Include: Hook, Body Copy, CTA, and Hashtags. Use Markdown.`;
    const response = await ai.models.generateContent({
      model: TEXT_MODEL,
      contents: prompt,
    });
    return response.text || "No response.";
  } catch (error: any) {
    throw new Error(error.message);
  }
};

export const generateMultiPlatformCaptions = async (topic: string, mood: string): Promise<string> => {
  try {
    const ai = getAIClient();
    const prompt = `Act as a Global Digital Strategist. Create a multi-channel campaign for: "${topic}". 
    Mood: ${mood}. 
    Generate specific captions for: Instagram, TikTok, LinkedIn, Twitter/X, and YouTube. 
    Use Markdown.`;
    const response = await ai.models.generateContent({
      model: TEXT_MODEL,
      contents: prompt,
    });
    return response.text || "No response.";
  } catch (error: any) {
    throw new Error(error.message);
  }
};

export const generateCarouselContent = async (topic: string, tone: string, slides: number, visualStyle: string, palette: string): Promise<any> => {
  try {
    const ai = getAIClient();
    const prompt = `
      Act as a Creative Director. Design a high-conversion social media carousel with ${slides} slides.
      Topic: "${topic}"
      Tone: ${tone}
      Art Style: ${visualStyle}
      Palette: ${palette}
    `;
    
    const response = await ai.models.generateContent({
      model: PRO_MODEL,
      contents: prompt,
      config: { 
        thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            slides: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  slideNumber: { type: Type.NUMBER },
                  headline: { type: Type.STRING },
                  content: { type: Type.STRING },
                  visualDescription: { type: Type.STRING }
                },
                required: ["slideNumber", "headline", "content", "visualDescription"]
              }
            }
          },
          required: ["title", "slides"]
        }
      }
    });
    return JSON.parse(response.text || "{}");
  } catch (error: any) {
    throw new Error(error.message);
  }
};

export const generateLogoPrompt = async (
  brandName: string,
  industry: string,
  style: string,
  description: string
): Promise<string> => {
  try {
    const ai = getAIClient();
    const prompt = `
      Act as a Master Brand Identity Designer. 
      Create a comprehensive brand concept for "${brandName}" in the "${industry}" sector.
      Design Direction: ${style}. Concept Details: ${description}.
      Deliver: Visual Concept, Typography Logic, Color Strategy (4 Hex codes), and Brand Essence.
      Also provide a highly detailed prompt for an AI image generator to create the logo.
      The image prompt should specify: "Flat vector logo, minimalist, white background, high contrast, professional branding".
    `;
    const response = await ai.models.generateContent({
      model: PRO_MODEL,
      contents: prompt,
      config: { thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH } }
    });
    return response.text || "No response.";
  } catch (error: any) {
    throw new Error(error.message);
  }
};

export const generateImage = async (promptText: string, referenceImage?: string): Promise<string | null> => {
  try {
    const ai = getAIClient();
    let parts: any[] = [{ text: promptText + ". Professional lighting, high resolution, masterpiece, studio quality." }];
    if (referenceImage) {
      const base64Data = referenceImage.split(',')[1];
      const mimeType = referenceImage.split(';')[0].split(':')[1];
      parts.unshift({ inlineData: { mimeType, data: base64Data } });
      parts[parts.length - 1].text += ". Maintain the structural essence of this reference.";
    }
    const response = await ai.models.generateContent({
      model: IMAGE_MODEL,
      contents: { parts },
    });
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
      }
    }
    return null;
  } catch (error: any) {
    throw new Error(error.message);
  }
};

export const generateBillboardConcept = async (topic: string, style: string, location: string): Promise<string> => {
  try {
    const ai = getAIClient();
    const prompt = `Act as an Award-Winning Outdoor Advertising Creative. 
    Design a "Never-Before-Seen" billboard concept for: "${topic}". 
    Context: ${location}. Style: ${style}.
    Deliver: The Big Idea, Catchy Headline, Visual Description, and Execution Strategy.`;
    const response = await ai.models.generateContent({
      model: PRO_MODEL,
      contents: prompt,
      config: { thinkingConfig: { thinkingBudget: 4000 } }
    });
    return response.text || "No response.";
  } catch (error: any) {
    throw new Error(error.message);
  }
};

export const generateAdCopy = async (productName: string, targetAudience: string, format: AdFormat): Promise<string> => {
  try {
    const ai = getAIClient();
    const prompt = `Act as a Direct Response Copywriter. Create high-converting ad copy for "${productName}". Audience: ${targetAudience}. Format: ${format}. Use Markdown.`;
    const response = await ai.models.generateContent({ model: TEXT_MODEL, contents: prompt });
    return response.text || "No response.";
  } catch (error: any) {
    throw new Error(error.message);
  }
};

export const generateWebsiteCode = async (topic: string, style: string, pageType: string): Promise<string> => {
  try {
    const ai = getAIClient();
    const prompt = `Act as a Senior Frontend Architect and Creative Designer. 
    Generate a full, responsive, and VERY CREATIVE Tailwind CSS landing page <div> block for: "${topic}". 
    Style: ${style}. Page Type: ${pageType}.
    Requirements:
    - Use modern design patterns: Bento grids, glassmorphism, subtle gradients, and large typography.
    - Include a sophisticated Navbar, a high-impact Hero section with a clear CTA, a Features grid, a Testimonials section, and a minimalist Footer.
    - Use Lucide-react icons (represented as <i> tags with descriptive classes if needed, but primarily focus on Tailwind-styled divs and spans for icons).
    - Ensure the design is minimal yet striking.
    - Output ONLY the <div> code. No markdown blocks, no conversational text.`;
    const response = await ai.models.generateContent({ 
      model: PRO_MODEL, 
      contents: prompt,
      config: { thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH } }
    });
    return response.text || "No response.";
  } catch (error: any) {
    throw new Error(error.message);
  }
};

export const generatePosterPrompt = async (t: string, s: string, m: string, tm: string, isM: boolean, hasR: boolean): Promise<string> => {
  try {
    const ai = getAIClient();
    const prompt = `Act as an Elite Graphic Designer. Create a ${isM ? 'mockup' : 'poster'} for: "${t}". Style: ${s}. Layout: ${tm}. Detailed prompt only.`;
    const response = await ai.models.generateContent({ model: TEXT_MODEL, contents: prompt });
    return response.text || "No response.";
  } catch (error: any) {
    throw new Error(error.message);
  }
};

export const generateAdVisualPrompt = async (copy: string, product: string, format: AdFormat): Promise<string> => {
  try {
    const ai = getAIClient();
    const prompt = `Create a cinematic ad visual prompt for ${product} based on this copy: "${copy}". Focus on commercial aesthetics.`;
    const response = await ai.models.generateContent({
      model: TEXT_MODEL,
      contents: prompt,
    });
    return response.text?.trim() || product;
  } catch (error: any) {
    return product;
  }
};

export const generateBrandPalettes = async (brandName: string, industry: string, style: string): Promise<string> => {
  try {
    const ai = getAIClient();
    const prompt = `Act as a Brand Consultant. Propose 3 modern palettes for "${brandName}" in "${industry}". Style: ${style}. Include Hex codes.`;
    const response = await ai.models.generateContent({
      model: TEXT_MODEL,
      contents: prompt,
    });
    return response.text || "No response.";
  } catch (error: any) {
    throw new Error(error.message);
  }
};
