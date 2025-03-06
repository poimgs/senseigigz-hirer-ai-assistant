import React, { useState } from 'react';
import { Settings as SettingsIcon, Save, Eye, EyeOff } from 'lucide-react';

interface SettingsProps {
  isOpen: boolean;
  onClose: () => void;
  apiKey: string;
  onSaveApiKey: (key: string) => void;
  useInlineSuggestions?: boolean;
  onToggleInlineSuggestions?: (value: boolean) => void;
}

export const Settings: React.FC<SettingsProps> = ({ 
  isOpen, 
  onClose, 
  apiKey, 
  onSaveApiKey,
  useInlineSuggestions = true,
  onToggleInlineSuggestions
}) => {
  const [tempApiKey, setTempApiKey] = useState(apiKey);
  const [showApiKey, setShowApiKey] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saved' | 'error'>('idle');
  const [inlineSuggestions, setInlineSuggestions] = useState(useInlineSuggestions);

  const handleSave = () => {
    try {
      onSaveApiKey(tempApiKey.trim());
      if (onToggleInlineSuggestions) {
        onToggleInlineSuggestions(inlineSuggestions);
      }
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 2000);
    } catch (error) {
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 2000);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <SettingsIcon size={24} />
            Settings
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            ×
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              OpenAI API Key
            </label>
            <div className="relative">
              <input
                type={showApiKey ? 'text' : 'password'}
                value={tempApiKey}
                onChange={(e) => setTempApiKey(e.target.value)}
                placeholder="Enter your OpenAI API key"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 pr-10"
              />
              <button
                onClick={() => setShowApiKey(!showApiKey)}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                type="button"
              >
                {showApiKey ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            <p className="text-sm text-gray-500 mt-1">
              Your API key will only be stored temporarily while using the app
            </p>
          </div>
          
          <div>
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                checked={inlineSuggestions}
                onChange={(e) => setInlineSuggestions(e.target.checked)}
                className="h-4 w-4 text-blue-600 rounded focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-gray-700">Show AI suggestions inline in the editor</span>
            </label>
            <p className="text-sm text-gray-500 mt-1 ml-6">
              When enabled, AI suggestions will appear directly in the editor with additions and deletions highlighted
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-4">
          <span className={`text-sm ${
            saveStatus === 'saved' ? 'text-green-600' : 
            saveStatus === 'error' ? 'text-red-600' : 'hidden'
          }`}>
            {saveStatus === 'saved' ? 'Settings saved!' : 
             saveStatus === 'error' ? 'Error saving settings' : ''}
          </span>
          <button
            onClick={handleSave}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <Save size={16} />
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
};
