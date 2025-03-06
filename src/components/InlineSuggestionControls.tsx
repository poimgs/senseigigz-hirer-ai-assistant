import React from 'react';
import { CheckCircle, XCircle, Sparkles } from 'lucide-react';

interface InlineSuggestionControlsProps {
  onAccept: () => void;
  onReject: () => void;
  explanation?: string;
}

export const InlineSuggestionControls: React.FC<InlineSuggestionControlsProps> = ({ 
  onAccept, 
  onReject,
  explanation
}) => {
  return (
    <div className="w-full px-4 py-2 animate-fade-in">
      <div className="flex items-start gap-3">
        <div className="bg-blue-100 rounded-full p-2 flex-shrink-0">
          <Sparkles size={18} className="text-blue-600" />
        </div>
        <div className="flex-1">
          <h4 className="text-sm font-medium text-gray-900 mb-1">AI Suggestion</h4>
          {explanation && (
            <p className="text-sm text-gray-600 mb-2">
              {explanation}
            </p>
          )}
          <p className="text-sm text-blue-700 mb-2">
            Review the highlighted changes in the editor below.
          </p>
          <div className="flex gap-2">
            <button
              onClick={onReject}
              className="flex items-center gap-1 px-3 py-1 text-sm text-gray-600 hover:text-gray-900 border border-gray-300 rounded"
            >
              <XCircle size={16} />
              <span>Discard</span>
            </button>
            <button
              onClick={onAccept}
              className="flex items-center gap-1 px-3 py-1 text-sm bg-blue-600 text-white hover:bg-blue-700 rounded"
            >
              <CheckCircle size={16} />
              <span>Apply Changes</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
