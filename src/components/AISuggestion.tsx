import React from 'react';
import { CheckCircle, XCircle } from 'lucide-react';

interface AISuggestionProps {
  suggestion: string;
  onAccept: () => void;
  onReject: () => void;
  originalText: string;
  explanation?: string;
}

export const AISuggestion: React.FC<AISuggestionProps> = ({ 
  suggestion, 
  onAccept, 
  onReject,
  originalText,
  explanation
}) => {
  // Find the differences between original and suggestion
  const findDifferences = (original: string, suggested: string) => {
    const words1 = original.split(/\s+/);
    const words2 = suggested.split(/\s+/);
    let i = 0, j = 0;
    const result = [];
    
    while (i < words1.length || j < words2.length) {
      if (i >= words1.length) {
        result.push({ type: 'addition', text: words2[j] });
        j++;
      } else if (j >= words2.length) {
        result.push({ type: 'deletion', text: words1[i] });
        i++;
      } else if (words1[i] === words2[j]) {
        result.push({ type: 'unchanged', text: words1[i] });
        i++;
        j++;
      } else {
        result.push({ type: 'deletion', text: words1[i] });
        result.push({ type: 'addition', text: words2[j] });
        i++;
        j++;
      }
    }
    return result;
  };

  const differences = findDifferences(originalText, suggestion);

  return (
    <div className="absolute right-6 bottom-6 max-w-xs md:max-w-sm bg-white border border-blue-200 shadow-lg rounded-lg p-4 animate-fade-in">
      <div className="flex items-start gap-2">
        <div className="bg-blue-100 rounded-full p-2 mt-1">
          <span className="text-blue-600 text-lg">AI</span>
        </div>
        <div className="flex-1">
          <h4 className="text-sm font-medium text-gray-900 mb-1">Suggestion</h4>
          {explanation && (
            <p className="text-sm text-gray-600 mb-2 italic">
              {explanation}
            </p>
          )}
          <div className="text-sm text-gray-700 mb-3">
            {differences.map((diff, index) => (
              <span
                key={index}
                className={
                  diff.type === 'deletion'
                    ? 'bg-red-100 line-through'
                    : diff.type === 'addition'
                    ? 'bg-green-100'
                    : ''
                }
              >
                {diff.text}{' '}
              </span>
            ))}
          </div>
          <div className="flex justify-end gap-2">
            <button
              onClick={onReject}
              className="flex items-center gap-1 px-3 py-1 text-sm text-gray-600 hover:text-gray-900 rounded"
            >
              <XCircle size={16} />
              <span>Skip</span>
            </button>
            <button
              onClick={onAccept}
              className="flex items-center gap-1 px-3 py-1 text-sm bg-blue-100 text-blue-700 hover:bg-blue-200 rounded"
            >
              <CheckCircle size={16} />
              <span>Accept</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};