import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function generateMCQs(topic: string, classLevel: string, subject: string, difficulty: 'easy' | 'medium' | 'hard' = 'medium') {
  const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

  const prompt = `Generate 5 multiple choice questions for a "${classLevel}" student on the topic "${topic}" in the subject "${subject}". 
  The difficulty level should be "${difficulty}".
  
  Return the response strictly as a JSON array of objects with this structure:
  [
    {
      "question": "Question text in Bengali if possible, otherwise English",
      "options": ["Option 1", "Option 2", "Option 3", "Option 4"],
      "correctAnswer": 0
    }
  ]
  Where correctAnswer is the index (0-3) of the correct option.
  Only return the JSON array, no other text.`;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    // Clean up potential markdown formatting
    const jsonStr = text.replace(/```json|```/g, '').trim();
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error("Error generating MCQs:", error);
    throw error;
  }
}
