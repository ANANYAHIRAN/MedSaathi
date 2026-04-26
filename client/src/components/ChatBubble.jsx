import React from 'react';
import { Bot, User } from 'lucide-react';

const ChatBubble = ({ message, isAI }) => {
  return (
    <div className={`flex w-full ${isAI ? 'justify-start' : 'justify-end'} mb-4`}>
      <div className={`flex max-w-[80%] ${isAI ? 'flex-row' : 'flex-row-reverse'} items-end gap-2`}>
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${isAI ? 'bg-primary/10 text-primary' : 'bg-gray-200 text-gray-600'}`}>
          {isAI ? <Bot size={16} /> : <User size={16} />}
        </div>
        <div className={`px-4 py-3 rounded-2xl ${isAI ? 'bg-white border border-gray-100 rounded-bl-sm shadow-sm' : 'bg-primary text-white rounded-br-sm shadow-sm'}`}>
          <p className="text-sm md:text-base leading-relaxed whitespace-pre-wrap">{message}</p>
        </div>
      </div>
    </div>
  );
};

export default ChatBubble;
