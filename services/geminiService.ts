import { GoogleGenAI, Chat } from "@google/genai";
import { SYSTEM_INSTRUCTION } from "../constants";
import { UserContext } from "../types";

let chatSession: Chat | null = null;
let currentAiInstance: GoogleGenAI | null = null;

const getAiInstance = () => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing.");
  }
  // Singleton-like pattern but ensures fresh key if env changes theoretically
  if (!currentAiInstance) {
    currentAiInstance = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }
  return currentAiInstance;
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
    // Since we can't easily update system instructions mid-chat in a stateful way without restarting,
    // we will send a hidden prompt to the model to update its context.
    if (!chatSession) return;

    const contextUpdateMessage = `
      [시스템 업데이트: 사용자 상황이 변경되었습니다. 이 설정에 맞춰 답변하세요.]
      - 인원 수: ${context.groupSize}명
      - 상황: ${context.occasion}
      - 식사 방식: ${context.eatingType}
      - 특이사항: ${context.dietaryNotes || '없음'}
    `;
    
    // We send this message but we might not want to show the output to the user immediately,
    // or we just assume the next user prompt will use this context. 
    // For simplicity in this architecture, we send it as a standard message but purely for context injection.
    await chatSession.sendMessage({ message: contextUpdateMessage });
};
