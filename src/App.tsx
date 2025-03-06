import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import Editor from './components/Editor';

function App() {
  const [showIntro, setShowIntro] = useState(true);

  const sampleTemplate = ``;

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <header className="bg-white shadow-sm py-4 px-6 border-b">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2 text-xl font-semibold text-blue-600">
            <Sparkles className="h-6 w-6" />
            <span>JobCraft AI</span>
          </div>
          
          <div className="text-sm text-gray-500">
            Gig Description Editor
          </div>
        </div>
      </header>

      <main className="flex-grow py-8 px-4">
        {showIntro ? (
          <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-md p-6 mb-8">
            <h1 className="text-2xl font-bold text-gray-800 mb-4">
              Create Your Perfect Gig Description
            </h1>
            <p className="text-gray-600 mb-4">
              Use our AI-powered editor to craft a clear, compelling job description that attracts the right providers.
              Get real-time suggestions as you write, and easily format your text with our intuitive editor.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 mt-6">
              <button
                onClick={() => setShowIntro(false)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex-1"
              >
                Start with a blank editor
              </button>
              <button
                onClick={() => {
                  setShowIntro(false);
                }}
                className="px-4 py-2 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors flex-1"
              >
                Use sample template
              </button>
            </div>
          </div>
        ) : (
          <div className="max-w-7xl mx-auto">
            <Editor initialContent={sampleTemplate} />
          </div>
        )}
      </main>

      <footer className="bg-white border-t py-4 px-6">
        <div className="max-w-7xl mx-auto text-center text-sm text-gray-500">
          <p>JobCraft AI - Create better job descriptions with AI assistance.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;