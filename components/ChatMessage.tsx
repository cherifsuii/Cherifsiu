import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { Message } from './ChatInterface';

interface ChatMessageProps {
  message: Message;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.sender === 'user';
  const wrapperClasses = isUser ? 'flex justify-end' : 'flex justify-start';
  const bubbleClasses = isUser
    ? 'bg-stone-200 text-stone-800'
    : 'bg-white text-stone-800 border border-stone-200';

  return (
    <div className={wrapperClasses}>
      <div className={`rounded-xl p-4 max-w-lg prose prose-sm prose-stone prose-headings:text-stone-900 prose-p:text-stone-700 prose-strong:text-stone-900 ${bubbleClasses}`}>
        {message.sender === 'ai' ? (
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.text}</ReactMarkdown>
        ) : (
          message.text
        )}
      </div>
    </div>
  );
};

export default ChatMessage;