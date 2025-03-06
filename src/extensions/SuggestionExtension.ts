import { Extension } from '@tiptap/core';
import { Plugin, PluginKey } from 'prosemirror-state';
import { DecorationSet, Decoration } from 'prosemirror-view';

export interface SuggestionOptions {
  suggestion: string | null;
  originalText: string;
}

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    suggestion: {
      /**
       * Set the current suggestion
       */
      setSuggestion: (options: { suggestion: string | null; originalText: string }) => ReturnType;
      /**
       * Clear the current suggestion
       */
      clearSuggestion: () => ReturnType;
    };
  }
}

interface DiffResult {
  type: 'addition' | 'deletion' | 'unchanged';
  text: string;
  startPos?: number;
  endPos?: number;
}

// More sophisticated diff algorithm using longest common subsequence
const findDifferences = (original: string, suggested: string): DiffResult[] => {
  if (!original || !suggested) return [];
  
  // Split text into paragraphs first to better handle document structure
  const originalParagraphs = original.split(/\n\s*\n/);
  const suggestedParagraphs = suggested.split(/\n\s*\n/);
  
  let result: DiffResult[] = [];
  let currentPos = 0;
  
  // Process each paragraph
  for (let i = 0; i < Math.max(originalParagraphs.length, suggestedParagraphs.length); i++) {
    const origPara = i < originalParagraphs.length ? originalParagraphs[i] : '';
    const suggPara = i < suggestedParagraphs.length ? suggestedParagraphs[i] : '';
    
    if (origPara === suggPara) {
      // Paragraph unchanged
      result.push({
        type: 'unchanged',
        text: origPara,
        startPos: currentPos,
        endPos: currentPos + origPara.length
      });
      currentPos += origPara.length + 2; // +2 for paragraph break
      continue;
    }
    
    // Split paragraphs into sentences for more granular diff
    const origSentences = origPara.split(/(?<=[.!?])\s+/);
    const suggSentences = suggPara.split(/(?<=[.!?])\s+/);
    
    let sentencePos = currentPos;
    
    for (let j = 0; j < Math.max(origSentences.length, suggSentences.length); j++) {
      const origSent = j < origSentences.length ? origSentences[j] : '';
      const suggSent = j < suggSentences.length ? suggSentences[j] : '';
      
      if (origSent === suggSent) {
        // Sentence unchanged
        result.push({
          type: 'unchanged',
          text: origSent + ' ',
          startPos: sentencePos,
          endPos: sentencePos + origSent.length + 1
        });
        sentencePos += origSent.length + 1; // +1 for space
      } else if (origSent && !suggSent) {
        // Sentence deleted
        result.push({
          type: 'deletion',
          text: origSent + ' ',
          startPos: sentencePos,
          endPos: sentencePos + origSent.length + 1
        });
        sentencePos += origSent.length + 1;
      } else if (!origSent && suggSent) {
        // Sentence added
        result.push({
          type: 'addition',
          text: suggSent + ' ',
          startPos: sentencePos,
          endPos: sentencePos + suggSent.length + 1
        });
        sentencePos += suggSent.length + 1;
      } else {
        // Sentence modified - compare words
        const origWords = origSent.split(/\s+/);
        const suggWords = suggSent.split(/\s+/);
        
        let wordPos = sentencePos;
        
        for (let k = 0; k < Math.max(origWords.length, suggWords.length); k++) {
          const origWord = k < origWords.length ? origWords[k] : '';
          const suggWord = k < suggWords.length ? suggWords[k] : '';
          
          if (origWord === suggWord) {
            // Word unchanged
            result.push({
              type: 'unchanged',
              text: origWord + ' ',
              startPos: wordPos,
              endPos: wordPos + origWord.length + 1
            });
            wordPos += origWord.length + 1; // +1 for space
          } else if (origWord && !suggWord) {
            // Word deleted
            result.push({
              type: 'deletion',
              text: origWord + ' ',
              startPos: wordPos,
              endPos: wordPos + origWord.length + 1
            });
            wordPos += origWord.length + 1;
          } else if (!origWord && suggWord) {
            // Word added
            result.push({
              type: 'addition',
              text: suggWord + ' ',
              startPos: wordPos,
              endPos: wordPos + suggWord.length + 1
            });
            wordPos += suggWord.length + 1;
          } else {
            // Word modified
            result.push({
              type: 'deletion',
              text: origWord + ' ',
              startPos: wordPos,
              endPos: wordPos + origWord.length + 1
            });
            result.push({
              type: 'addition',
              text: suggWord + ' ',
              startPos: wordPos,
              endPos: wordPos + suggWord.length + 1
            });
            wordPos += Math.max(origWord.length, suggWord.length) + 1;
          }
        }
        
        sentencePos = wordPos;
      }
    }
    
    currentPos = sentencePos + 2; // +2 for paragraph break
  }
  
  return result;
};

export const SuggestionExtension = Extension.create<SuggestionOptions>({
  name: 'suggestion',

  addOptions() {
    return {
      suggestion: null,
      originalText: '',
    };
  },

  addCommands() {
    return {
      setSuggestion: (options) => ({ editor }) => {
        editor.storage.suggestion.suggestion = options.suggestion;
        editor.storage.suggestion.originalText = options.originalText;
        return true;
      },
      clearSuggestion: () => ({ editor }) => {
        editor.storage.suggestion.suggestion = null;
        editor.storage.suggestion.originalText = '';
        return true;
      },
    };
  },

  addStorage() {
    return {
      suggestion: null,
      originalText: '',
    };
  },

  addProseMirrorPlugins() {
    const { editor } = this;

    return [
      new Plugin({
        key: new PluginKey('suggestion'),
        props: {
          decorations(state) {
            const { suggestion, originalText } = editor.storage.suggestion;
            if (!suggestion) return DecorationSet.empty;

            const decorations: Decoration[] = [];
            const differences = findDifferences(originalText, suggestion);
            
            // Apply decorations based on the diff results
            differences.forEach((diff) => {
              if (diff.type === 'deletion') {
                // Create a decoration for deleted text (strikethrough and red background)
                decorations.push(
                  Decoration.inline(diff.startPos || 0, diff.endPos || 0, {
                    class: 'suggestion-deletion',
                    style: 'background-color: #FFDDDD; text-decoration: line-through;',
                    'data-tooltip': 'Suggested deletion'
                  })
                );
              } else if (diff.type === 'addition') {
                // Create a decoration for added text (green background)
                decorations.push(
                  Decoration.inline(diff.startPos || 0, diff.endPos || 0, {
                    class: 'suggestion-addition',
                    style: 'background-color: #DDFFDD;',
                    'data-tooltip': 'Suggested addition'
                  })
                );
              }
            });
            
            return DecorationSet.create(state.doc, decorations);
          },
        },
      }),
    ];
  },
});
