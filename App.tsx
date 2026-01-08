import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Message, UserContext } from './types';
import { INITIAL_WELCOME_MESSAGE } from './constants';
import { initializeChat, sendMessageToGemini, updateContextInSession } from './services/geminiService';
import ChatMessage from './components/ChatMessage';
import ContextPanel from './components/ContextPanel';
import { Send, Menu, Loader2, Sparkles } from 'lucide-react';
import { GenerateContentResponse } from '@google/genai';

const App: React.FC = () => {
  // State
  const [messages, setMessages] = useState<Message[]>([
    { id: 'welcome', role: 'model', content: INITIAL_WELCOME_MESSAGE }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [userContext, setUserContext] = useState<UserContext>({
    groupSize: 1,
    eatingType: 'delivery',
    occasion: '일상/한끼',
    dietaryNotes: ''
  });

  // Refs
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const isInitialized = useRef(false);

  // Initialize Chat Session on Mount
  useEffect(() => {
    const init = async () => {
      try {
        await initializeChat(userContext);
        isInitialized.current = true;
      } catch (error) {
        console.error("Failed to initialize chat:", error);
      }
    };
    if (!isInitialized.current) {
        init();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only run once

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Handlers
  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      if (!isInitialized.current) {
         await initializeChat(userContext);
         isInitialized.current = true;
      }

      const streamResult = await sendMessageToGemini(userMessage.content);
      
      // Temporary placeholder for bot message
      const botMessageId = (Date.now() + 1).toString();
      setMessages(prev => [...prev, { id: botMessageId, role: 'model', content: '' }]);

      let accumulatedText = '';
      
      for await (const chunk of streamResult) {
          const c = chunk as GenerateContentResponse;
          const text = c.text;
          if (text) {
              accumulatedText += text;
              setMessages(prev => 
                  prev.map(msg => 
                      msg.id === botMessageId 
                          ? { ...msg, content: accumulatedText }
                          : msg
                  )
              );
          }
      }

    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { 
        id: Date.now().toString(), 
        role: 'model', 
        content: "죄송해요, 일시적인 오류가 발생했습니다. 잠시 후 다시 시도해주세요.",
        isError: true 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleContextUpdate = async () => {
      try {
          setIsLoading(true);
          await updateContextInSession(userContext);
          // Optional: Add a system message locally to show it was updated
          setMessages(prev => [...prev, {
              id: Date.now().toString(),
              role: 'model',
              content: `✅ 설정이 업데이트 되었습니다! \n(인원: ${userContext.groupSize}명, 상황: ${userContext.occasion}) \n이제 바뀐 상황에 맞춰 추천해드릴게요.`
          }]);
      } catch (e) {
          console.error("Failed to update context", e);
      } finally {
          setIsLoading(false);
          if (window.innerWidth < 768) {
              setIsSidebarOpen(false); // Close sidebar on mobile after update
          }
      }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar (Desktop: Fixed, Mobile: Toggleable) */}
      <ContextPanel 
        context={userContext} 
        setContext={setUserContext} 
        isOpen={isSidebarOpen} 
        toggleOpen={() => setIsSidebarOpen(!isSidebarOpen)}
        onUpdate={handleContextUpdate}
      />

      {/* Overlay for mobile sidebar */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col h-full w-full relative">
        
        {/* Header */}
        <header className="bg-white/90 backdrop-blur-md border-b border-slate-200 p-4 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="md:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              <Menu size={20} />
            </button>
            <div className="flex items-center gap-2">
                <div className="bg-orange-500 p-1.5 rounded-lg text-white">
                    <Sparkles size={18} />
                </div>
                <h1 className="text-lg md:text-xl font-bold text-slate-800 tracking-tight">MenuGenie</h1>
            </div>
          </div>
          <div className="text-xs text-slate-500 hidden sm:block">
            Gemini 3 Flash Powered
          </div>
        </header>

        {/* Chat List */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-2">
          {messages.map((msg) => (
            <ChatMessage key={msg.id} message={msg} />
          ))}
          
          {isLoading && messages[messages.length - 1]?.role === 'user' && (
            <div className="flex justify-start w-full mb-6">
                 <div className="flex items-center gap-2 text-slate-500 bg-white p-4 rounded-2xl rounded-tl-none shadow-sm border border-slate-100">
                    <Loader2 size={18} className="animate-spin text-orange-500" />
                    <span className="text-sm">맛있는 메뉴를 고민 중입니다...</span>
                 </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white border-t border-slate-200">
          <div className="max-w-4xl mx-auto relative flex items-end gap-2 bg-slate-100 p-2 rounded-2xl border border-transparent focus-within:border-orange-300 focus-within:bg-white transition-all shadow-inner focus-within:shadow-md">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="예: 오늘 비 오는데 파전에 막걸리 어때? 4명이서 먹을거야."
              className="w-full bg-transparent border-none focus:ring-0 resize-none p-3 max-h-32 min-h-[50px] text-slate-800 placeholder:text-slate-400 text-sm md:text-base"
              rows={1}
            />
            <button
              onClick={handleSendMessage}
              disabled={isLoading || !input.trim()}
              className="mb-1 p-3 bg-orange-500 text-white rounded-xl hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
            >
              <Send size={18} />
            </button>
          </div>
          <p className="text-center text-[10px] text-slate-400 mt-2">
            AI는 실수를 할 수 있습니다. 알러지 정보 등 중요한 사항은 다시 확인해주세요.
          </p>
        </div>
      </main>
    </div>
  );
};

export default App;