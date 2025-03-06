import React, { useState } from 'react';
import { X, Send } from 'lucide-react';
import { generateSuggestion, analyzeContent } from '../utils/aiUtils';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface ChatSidebarProps {
  onClose: () => void;
  apiKey: string;
  currentContent: string;
  onApplyEdit?: (content: string) => void;
}

export const ChatSidebar: React.FC<ChatSidebarProps> = ({ onClose, apiKey, currentContent, onApplyEdit }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: 'Hi! I can help you improve your job description. What would you like to know?'
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !apiKey) return;

    setIsLoading(true);

    // Add user message
    const userMessage: Message = {
      role: 'user',
      content: input
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');

    try {
      let aiResponse: string;
      
      // If the message contains keywords about suggestions or improvements
      if (input.toLowerCase().includes('suggest') || input.toLowerCase().includes('improve') || input.toLowerCase().includes('edit')) {
        aiResponse = await generateSuggestion(currentContent, apiKey);
        if (onApplyEdit) {
          const applyButton = `\n\n[Click here to apply this suggestion]`;
          aiResponse += applyButton;
        }
      } else {
        // Otherwise analyze the content and provide feedback
        const feedbackPoints = await analyzeContent(currentContent, apiKey);
        aiResponse = feedbackPoints.join('\n\n');
      }

      const assistantMessage: Message = {
        role: 'assistant',
        content: aiResponse
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      const errorMessage: Message = {
        role: 'assistant',
        content: 'Sorry, I encountered an error while processing your request. Please try again.'
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMessageClick = (message: Message) => {
    if (message.role === 'assistant' && message.content.includes('[Click here to apply this suggestion]') && onApplyEdit) {
      const suggestion = message.content.replace('[Click here to apply this suggestion]', '').trim();
      onApplyEdit(suggestion);
    }
  };

  return (
    <div className="w-[384px] bg-white border-l flex flex-col h-[calc(100vh-4rem)] absolute right-0 top-0">
      <div className="p-4 border-b flex justify-between items-center">
        <h3 className="font-semibold text-gray-800">AI Assistant</h3>
        <button
          onClick={onClose}
          className="p-1 hover:bg-gray-100 rounded-full"
        >
          <X size={20} />
        </button>
      </div>

      <div className="flex-grow overflow-y-auto p-4 space-y-4">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex ${
              message.role === 'user' ? 'justify-end' : 'justify-start'
            }`}
            onClick={() => handleMessageClick(message)}
          >
            <div
              className={`max-w-[80%] rounded-lg p-3 ${
                message.role === 'user'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-800 ${message.content.includes("[Click here to apply this suggestion]") ? "cursor-pointer hover:bg-gray-200" : ""}'
              }`}
            >
              {message.content}
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="p-4 border-t">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={isLoading ? "Processing..." : "Ask about your job description..."}
            className="flex-grow px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={isLoading}
          />
          <button
            type="submit"
            className={`p-2 ${isLoading ? 'bg-gray-400' : 'bg-blue-600 hover:bg-blue-700'} text-white rounded-lg`}
            disabled={isLoading}
          >
            <Send size={20} />
          </button>
        </div>
      </form>
    </div>
  );
};