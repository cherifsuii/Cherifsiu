import React, { useState, useRef, useEffect, useCallback } from 'react';
import { runChatStream } from '../services/geminiService';
import ChatMessage from './ChatMessage';
import LoadingSpinner from './LoadingSpinner';

export interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
}

const SuggestionChip: React.FC<{ text: string; onClick: () => void }> = ({ text, onClick }) => (
    <button
        type="button"
        onClick={onClick}
        className="px-3 py-1.5 bg-white border border-stone-300 rounded-lg text-sm text-stone-700 hover:bg-stone-100 transition-colors focus:outline-none focus:ring-2 focus:ring-rose-400"
    >
        {text}
    </button>
);


const ChatInterface: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'initial',
      text: "Hello! I am an AI advisor for ENSTP. Ask me to compare the DMS and DIB programs, or inquire about specific curriculum details, career paths, or student aptitudes based on the provided document.",
      sender: 'ai',
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const textAreaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (textAreaRef.current) {
        textAreaRef.current.style.height = 'auto';
        textAreaRef.current.style.height = `${textAreaRef.current.scrollHeight}px`;
    }
  }, [input]);

  const sendMessage = useCallback(async (messageText: string) => {
    if (!messageText.trim() || isLoading) return;

    const userMessage: Message = { id: Date.now().toString(), text: messageText, sender: 'user' };
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    const aiMessageId = (Date.now() + 1).toString();
    setMessages(prev => [...prev, { id: aiMessageId, text: '', sender: 'ai' }]);

    try {
      const stream = await runChatStream(messageText);
      for await (const chunk of stream) {
        setMessages(prev =>
          prev.map(msg =>
            msg.id === aiMessageId ? { ...msg, text: msg.text + chunk.text } : msg
          )
        );
      }
    } catch (error) {
      console.error("Error with Gemini stream:", error);
      setMessages(prev =>
        prev.map(msg =>
          msg.id === aiMessageId ? { ...msg, text: 'Sorry, I encountered an error. Please try again.' } : msg
        )
      );
    } finally {
      setIsLoading(false);
    }
  }, [isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
    setInput('');
  };

  const handleSuggestionClick = (suggestion: string) => {
    sendMessage(suggestion);
  };

  const suggestions = [
      "Compare DMS & DIB",
      "What are the DMS optional tracks?",
      "Tell me about DIB career prospects",
      "What aptitudes are best for DMS?",
  ];

  return (
    <div className="flex flex-col h-full max-h-[90vh] w-full max-w-3xl bg-gradient-to-br from-white to-orange-50 shadow-2xl shadow-stone-200 rounded-2xl border border-stone-200">
      <div className="p-6 text-center border-b border-stone-200">
          <h1 className="text-4xl font-serif text-stone-800">
              <span className="text-[#D96D54] mr-2">*</span>How's it going?
          </h1>
      </div>
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.map((msg) => (
          <ChatMessage key={msg.id} message={msg} />
        ))}
        {isLoading && messages[messages.length-1].sender === 'user' && (
            <div className="flex justify-start">
                <div className="bg-stone-100 border border-stone-200 rounded-lg p-3 max-w-lg flex items-center space-x-2">
                    <LoadingSpinner />
                    <span className="text-stone-600">Thinking...</span>
                </div>
            </div>
        )}
        <div ref={chatEndRef} />
      </div>

      <div className="p-4 pt-2">
        {messages.length <= 1 && (
            <div className="mb-4 flex flex-wrap justify-center gap-2">
                {suggestions.map(s => (
                    <SuggestionChip key={s} text={s} onClick={() => handleSuggestionClick(s)} />
                ))}
            </div>
        )}
        <div className="p-2 bg-white border border-stone-300 rounded-2xl shadow-sm">
            <form onSubmit={handleSubmit} className="flex items-start space-x-3">
            <textarea
                ref={textAreaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSubmit(e);
                    }
                }}
                placeholder="How can I help you today?"
                className="flex-1 p-2 bg-transparent focus:outline-none text-stone-800 resize-none max-h-48"
                rows={1}
                disabled={isLoading}
            />
            <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="p-2 bg-[#D96D54] text-white rounded-lg disabled:bg-stone-300 disabled:cursor-not-allowed hover:bg-rose-600 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2 transition-all duration-200 flex items-center justify-center w-10 h-10"
                aria-label="Send message"
            >
                {isLoading ? <LoadingSpinner/> : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 19V5m0 0l-7-7 7-7" transform="rotate(90 12 12) translate(0 6)"/>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 5L19 12L12 19" transform="rotate(270 12 12)"/>
                         <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14" transform="rotate(270 12 12)"/>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 19V5M5 12l7-7 7 7" />
                    </svg>
                )}
            </button>
            </form>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;