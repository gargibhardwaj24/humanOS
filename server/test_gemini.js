require('dotenv').config();
const { GoogleGenAI } = require('@google/genai');

(async () => {
  try {
    console.log('API Key present:', !!process.env.GEMINI_API_KEY);
    console.log('Key starts with:', process.env.GEMINI_API_KEY?.substring(0, 10));
    
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: 'Say hello in one word',
    });
    console.log('SUCCESS:', response.text);
  } catch(e) {
    console.log('ERROR:', e.message);
    if (e.status) console.log('STATUS:', e.status);
    if (e.errorDetails) console.log('DETAILS:', JSON.stringify(e.errorDetails));
  }
  process.exit(0);
})();
