import { GoogleGenAI, Chat } from "@google/genai";
import { SYSTEM_INSTRUCTION } from "../constants";
import { UserContext } from "../types";

let chatSession: Chat | null = null;

// Helper to always get a fresh instance with the latest API KEY
const getAiInstance = () => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing. Please select a key.");
  }
  // Always create a new instance to ensure we use the most up-to-date API key
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const initializeChat = async (context: UserContext) => {
  const ai = getAiInstance();
  
  // Create a context string to prepend to the system instruction or first message
  const contextPrompt = `
    [현재 사용자 설정]
    - 인원 수: ${context.groupSize}명
    - 상황: ${context.occasion}
    - 식사 방식: ${context.eatingType}
    - 특이사항/못 먹는 음식: ${context.dietaryNotes || '없음'}
  `;

  chatSession = ai.chats.create({
    model: 'gemini-3-flash-preview',
    config: {
      systemInstruction: SYSTEM_INSTRUCTION + "\n\n" + contextPrompt,
      temperature: 0.7, // Slightly creative for food recommendations
    },
  });

  return chatSession;
};

export const sendMessageToGemini = async (message: string) => {
  if (!chatSession) {
    throw new Error("Chat session not initialized.");
  }

  try {
    const result = await chatSession.sendMessageStream({ message });
    return result;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

export const updateContextInSession = async (context: UserContext) => {
    if (!chatSession) return;

    const contextUpdateMessage = `
      [시스템 업데이트: 사용자 상황이 변경되었습니다. 이 설정에 맞춰 답변하세요.]
      - 인원 수: ${context.groupSize}명
      - 상황: ${context.occasion}
      - 식사 방식: ${context.eatingType}
      - 특이사항: ${context.dietaryNotes || '없음'}
    `;
    
    // Send a message to update context silently (from user perspective)
    await chatSession.sendMessage({ message: contextUpdateMessage });
};