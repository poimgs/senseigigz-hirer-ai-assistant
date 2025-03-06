import React, { useState, useEffect } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Heading from '@tiptap/extension-heading';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import { 
  Bold, Italic, Heading1, Heading2, List, ListOrdered, 
  Link as LinkIcon, Code, Sparkles, ClipboardCopy,
  MessageSquare, Settings as SettingsIcon
} from 'lucide-react';

import { AISuggestion } from './AISuggestion';
import { InlineSuggestionControls } from './InlineSuggestionControls';
import { ChatSidebar } from './ChatSidebar';
import { Settings } from './Settings';
import { generateSuggestion, generateExplanation } from '../utils/aiUtils';
import { SuggestionExtension } from '../extensions/SuggestionExtension';
import '../styles/inlineSuggestions.css';

type EditorProps = {
  initialContent?: string;
};

const Editor: React.FC<EditorProps> = ({ initialContent = '' }) => {
  const [suggestion, setSuggestion] = useState<string | null>(null);
  const [showSuggestion, setShowSuggestion] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [originalText, setOriginalText] = useState('');
  const [explanation, setExplanation] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [useInlineSuggestions, setUseInlineSuggestions] = useState(true);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Heading.configure({
        levels: [1, 2, 3],
      }),
      Link.configure({
        openOnClick: false,
      }),
      Placeholder.configure({
        placeholder: 'Start typing your job description here...',
      }),
      SuggestionExtension,
    ],
    content: initialContent,
    autofocus: true
  });

  const acceptSuggestion = () => {
    if (editor && suggestion) {
      // Set the content directly since the suggestion is now plain text
      editor.commands.setContent(suggestion);
      editor.commands.focus();  // Focus the editor after accepting
      
      // Clear the suggestion state
      setSuggestion(null);
      setShowSuggestion(false);
      setExplanation('');
      
      // Clear the suggestion extension state
      if (useInlineSuggestions) {
        editor.commands.clearSuggestion();
      }
    }
  };

  const rejectSuggestion = () => {
    setSuggestion(null);
    setShowSuggestion(false);
    setExplanation('');
    
    // Clear the suggestion extension state
    if (useInlineSuggestions && editor) {
      editor.commands.clearSuggestion();
    }
  };

  const askForSuggestion = async () => {
    if (!apiKey) {
      setShowSettings(true);
      return;
    }

    if (editor) {
      setIsLoading(true);
      try {
        const currentContent = editor.getText();
        setOriginalText(currentContent);
        const newSuggestion = await generateSuggestion(currentContent, apiKey);
        const newExplanation = await generateExplanation(currentContent, newSuggestion, apiKey);
        setSuggestion(newSuggestion);
        setExplanation(newExplanation);
        
        if (useInlineSuggestions) {
          // Set the suggestion in the extension to display it inline
          editor.commands.setSuggestion({ 
            suggestion: newSuggestion, 
            originalText: currentContent 
          });
        }
        
        setShowSuggestion(true);
      } catch (error) {
        console.error('Error getting suggestion:', error);
        // You might want to show an error message to the user here
      } finally {
        setIsLoading(false);
      }
    }
  };

  const copyContent = () => {
    if (editor) {
      const htmlContent = editor.getHTML();
      navigator.clipboard.writeText(htmlContent)
        .then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        })
        .catch(err => {
          console.error('Failed to copy: ', err);
        });
    }
  };

  useEffect(() => {
    // When component unmounts, destroy editor
    return () => {
      editor?.destroy();
    };
  }, [editor]);

  if (!editor) {
    return <div className="loading">Loading editor...</div>;
  }

  return (
    <div className="flex w-full">
      <div className={`flex flex-col flex-grow ${showChat ? 'mr-[384px] 2xl:mr-[250px]' : ''} bg-white rounded-lg shadow-md overflow-hidden transition-all duration-300`}>
      <div className="border-b p-4 bg-gray-50 flex flex-wrap items-center gap-2">
        <button
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`p-2 rounded-lg hover:bg-gray-200 ${editor.isActive('bold') ? 'bg-gray-200' : ''}`}
          title="Bold"
        >
          <Bold size={18} />
        </button>
        <button
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`p-2 rounded-lg hover:bg-gray-200 ${editor.isActive('italic') ? 'bg-gray-200' : ''}`}
          title="Italic"
        >
          <Italic size={18} />
        </button>
        <button
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
          className={`p-2 rounded-lg hover:bg-gray-200 ${editor.isActive('heading', { level: 1 }) ? 'bg-gray-200' : ''}`}
          title="Heading 1"
        >
          <Heading1 size={18} />
        </button>
        <button
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={`p-2 rounded-lg hover:bg-gray-200 ${editor.isActive('heading', { level: 2 }) ? 'bg-gray-200' : ''}`}
          title="Heading 2"
        >
          <Heading2 size={18} />
        </button>
        <button
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={`p-2 rounded-lg hover:bg-gray-200 ${editor.isActive('bulletList') ? 'bg-gray-200' : ''}`}
          title="Bullet List"
        >
          <List size={18} />
        </button>
        <button
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={`p-2 rounded-lg hover:bg-gray-200 ${editor.isActive('orderedList') ? 'bg-gray-200' : ''}`}
          title="Numbered List"
        >
          <ListOrdered size={18} />
        </button>
        <button
          onClick={() => {
            const url = window.prompt('URL');
            if (url) {
              editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
            } else {
              editor.chain().focus().extendMarkRange('link').unsetLink().run();
            }
          }}
          className={`p-2 rounded-lg hover:bg-gray-200 ${editor.isActive('link') ? 'bg-gray-200' : ''}`}
          title="Link"
        >
          <LinkIcon size={18} />
        </button>
        <button
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          className={`p-2 rounded-lg hover:bg-gray-200 ${editor.isActive('codeBlock') ? 'bg-gray-200' : ''}`}
          title="Code Block"
        >
          <Code size={18} />
        </button>
        <div className="flex-grow"></div>
        <button
          onClick={askForSuggestion}
          className={`p-2 rounded-lg ${showSuggestion || isLoading ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-blue-100 hover:bg-blue-200 text-blue-700'} flex items-center gap-1`}
          title="Get AI Suggestion"
          disabled={showSuggestion || isLoading}
        >
          <Sparkles size={18} />
          <span className="hidden sm:inline">{isLoading ? 'Thinking...' : 'Suggest'}</span>
        </button>
        <button
          onClick={copyContent}
          className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center gap-1"
          title="Copy Content"
        >
          <ClipboardCopy size={18} />
          <span className="hidden sm:inline">{copied ? 'Copied!' : 'Copy'}</span>
        </button>
        <button
          onClick={() => setShowChat(!showChat)}
          className={`p-2 rounded-lg ${showChat ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 hover:bg-gray-200'} flex items-center gap-1`}
          title="Chat with AI"
        >
          <MessageSquare size={18} />
          <span className="hidden sm:inline">Chat</span>
        </button>
        <button
          onClick={() => setShowSettings(true)}
          className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center gap-1"
          title="Settings"
        >
          <SettingsIcon size={18} />
          <span className="hidden sm:inline">Settings</span>
        </button>
      </div>

      {showSuggestion && suggestion && useInlineSuggestions && (
        <div className="border-b bg-blue-50 shadow-inner transition-all duration-300 ease-in-out">
          <InlineSuggestionControls 
            explanation={explanation}
            onAccept={acceptSuggestion}
            onReject={rejectSuggestion}
          />
        </div>
      )}

      <div className="relative">
        <EditorContent 
          editor={editor} 
          className="p-6 min-h-[50vh] prose prose-sm sm:prose lg:prose-lg max-w-none focus:outline-none" 
        />
        
        {showSuggestion && suggestion && !useInlineSuggestions && (
          <AISuggestion 
            originalText={originalText}
            suggestion={suggestion} 
            explanation={explanation}
            onAccept={acceptSuggestion}
            onReject={rejectSuggestion}
          />
        )}
      </div>
      </div>
      
      {showChat && (
        <div className="fixed right-0 top-16 bottom-0 z-50">
          <ChatSidebar 
            onClose={() => setShowChat(false)} 
            apiKey={apiKey}
            currentContent={editor.getText()}
            onApplyEdit={(content) => {
              editor.commands.setContent(content);
            }}
          />
        </div>
      )}

      {showSettings && (
     <Settings 
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        apiKey={apiKey}
        onSaveApiKey={setApiKey}
        useInlineSuggestions={useInlineSuggestions}
        onToggleInlineSuggestions={setUseInlineSuggestions}
      />
      )}
    </div>
  );
};

export default Editor;