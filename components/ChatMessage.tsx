import React from 'react';
import { Message } from '../types';
import { Bot, User, AlertCircle } from 'lucide-react';

interface ChatMessageProps {
  message: Message;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isBot = message.role === 'model';
  const isError = message.isError;

  return (
    <div className={`flex w-full mb-6 ${isBot ? 'justify-start' : 'justify-end'}`}>
      <div className={`flex max-w-[85%] md:max-w-[75%] ${isBot ? 'flex-row' : 'flex-row-reverse'} gap-3 items-start`}>
        
        {/* Avatar */}
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
          isBot ? 'bg-orange-100 text-orange-600' : 'bg-slate-200 text-slate-600'
        }`}>
          {isBot ? <Bot size={18} /> : <User size={18} />}
        </div>

        {/* Bubble */}
        <div className={`p-4 rounded-2xl shadow-sm text-sm md:text-base leading-relaxed whitespace-pre-wrap ${
          isError 
            ? 'bg-red-50 text-red-600 border border-red-200' 
            : isBot 
              ? 'bg-white text-slate-800 border border-slate-100 rounded-tl-none' 
              : 'bg-orange-500 text-white rounded-tr-none'
        }`}>
          {isError && <div className="flex items-center gap-2 mb-1 font-bold"><AlertCircle size={16}/> 오류 발생</div>}
          {message.content}
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;