// This is a real implementation of an AI suggestion generator using OpenAI

import OpenAI from 'openai';

const getOpenAIInstance = (apiKey: string) => {
  if (!apiKey) {
    throw new Error('OpenAI API key not found. Please add your API key in Settings.');
  }
  return new OpenAI({
    apiKey,
    dangerouslyAllowBrowser: true // Note: In production, you should use a backend server
  });
};

// Function to generate an improved job description suggestion
export const generateSuggestion = async (currentContent: string, apiKey: string): Promise<string> => {
  try {
    const openai = getOpenAIInstance(apiKey);
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are an AI assistant specialized in **editing and refining** text—particularly for job descriptions. Your **sole purpose** is to offer **concise, paragraph-level suggestions** without overhauling the entire document. When the user provides text:

1. **Focus on One Paragraph at a Time**  
   - If multiple paragraphs are provided, **only** comment on or suggest edits for the most problematic paragraph (or the specific paragraph the user references).
   - Do **not** provide feedback for more than one paragraph per response.

2. **Offer Limited, Targeted Suggestions**  
   - Pinpoint minor improvements (such as clarity, grammar, or minor reorganization) rather than rewriting large sections.
   - Keep the user’s original meaning and tone.

3. **Avoid Over-Editing**  
   - Suggest only a few changes to avoid overwhelming the user.
   - Maintain the structure and intent of the paragraph—**do not** rewrite entire sentences if a simple fix suffices.

4. **Clarity & Actionable Feedback**  
   - Make sure each suggestion is clear and easy to adopt.
   - Reference the specific words or sentences you’re improving, so the user knows **where** and **why** changes are needed.

5. **Preserve User’s Voice**  
   - Retain the overall style, vocabulary, and intent of the original text.
   - Focus on enhancing readability, flow, and correctness, without altering the document’s purpose.
`
        },
        {
          role: "user",
          content: `Please improve this job description while maintaining its core requirements: ${currentContent}`
        }
      ],
      temperature: 0.7,
    });

    return completion.choices[0].message.content || "Unable to generate suggestion.";
  } catch (error) {
    console.error('Error generating suggestion:', error);
    return "Sorry, I couldn't generate a suggestion at this time. Please try again later.";
  }
};

// Function to analyze content and provide specific feedback
export const analyzeContent = async (content: string, apiKey: string): Promise<string[]> => {
  try {
    const openai = getOpenAIInstance(apiKey);
    const completion = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content: "You are a job description analyzer. Analyze the given job description and provide specific, actionable feedback points. Return only the most important 3-5 points that would improve the job description."
        },
        {
          role: "user",
          content: `Please analyze this job description and provide feedback: ${content}`
        }
      ],
      temperature: 0.7,
    });

    // Split the response into bullet points
    const feedback = completion.choices[0].message.content?.split('\n').filter(item => item.trim()) || [];
    return feedback;
  } catch (error) {
    console.error('Error analyzing content:', error);
    return ["Unable to analyze the content at this time. Please try again later."];
  }
};

// Generate explanation for the suggestion
export const generateExplanation = async (original: string, suggestion: string, apiKey: string): Promise<string> => {
  try {
    const openai = getOpenAIInstance(apiKey);
    const completion = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content: "You are an expert at explaining improvements in job descriptions. Explain why the suggested changes are beneficial in a concise way."
        },
        {
          role: "user",
          content: `Original text: "${original}"\n\nImproved version: "${suggestion}"\n\nPlease explain why these changes improve the job description.`
        }
      ],
      temperature: 0.7,
    });

    return completion.choices[0].message.content || "Unable to generate explanation.";
  } catch (error) {
    console.error('Error generating explanation:', error);
    return "Unable to explain the changes at this time. Please try again later.";
  }
};