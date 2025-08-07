// src/App.js

import React, { useState, useRef, useEffect } from 'react';
import './index.css';

// Main application component
export default function FsaDeenAi() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatRef = useRef(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = { role: 'user', content: input };
    setMessages(prevMessages => [...prevMessages, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const prompt = `
        You are an AI assistant for a Q&A website that provides answers to Islamic questions.
        Your answer must be based on authentic Islamic sources, such as the Quran and the most authentic Hadith.
        The answer must follow Sharia law and be presented in a clear, straightforward manner.
        Provide the answer in English.
        After the English answer, provide the proofs from the Quran or Hadith. Each proof must be presented with both its English and Arabic translation.
        The Arabic text should be in a specific font suitable for Quranic verses.
        Question: ${input}
        
        Example format:
        
        Answer: [The detailed answer in English]
        
        Proof from the Quran:
        
        [English Translation of the verse]
        
        [Arabic text of the verse]
        
        Proof from the Hadith:
        
        [English Translation of the Hadith]
        
        [Arabic text of the Hadith]
      `;
      
      const apiKey = ""; // The environment will provide the API key.
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;
      
      const chatHistory = [{ role: "user", parts: [{ text: prompt }] }];
      const payload = { contents: chatHistory };
      
      const res = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      const data = await res.json();
      
      let botMessageContent = "I apologize, but I could not generate a response. Please try again.";
      if (data.candidates && data.candidates.length > 0 && data.candidates[0].content && data.candidates[0].content.parts && data.candidates[0].content.parts.length > 0) {
        botMessageContent = data.candidates[0].content.parts[0].text;
      }
      
      const botMessage = { role: 'model', content: botMessageContent };
      setMessages(prevMessages => [...prevMessages, botMessage]);
    } catch (error) {
      console.error('Error fetching response:', error);
      const errorMessage = { role: 'model', content: "An error occurred. Please try again later." };
      setMessages(prevMessages => [...prevMessages, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [messages]);

  const formatMessage = (text) => {
    if (!text) return "";
    let formattedText = text.replace(/\n/g, '<br />');

    const arabicRegex = /\[Arabic text of the (?:verse|Hadith)\]<br \/>(.*?)(?=<br \/>)/g;
    formattedText = formattedText.replace(arabicRegex, (match, p1) => {
      return `[Arabic text of the Hadith]<br /><span className="arabic-font">${p1}</span>`;
    });

    return formattedText;
  };

  return (
    <div className="flex flex-col h-screen bg-green-900 text-white font-[Inter]">
      
      <header className="p-4 bg-green-800 shadow-md">
        <h1 className="text-3xl font-bold text-center">FSA DEEN AI</h1>
      </header>

      <main ref={chatRef} className="flex-1 p-4 overflow-y-auto space-y-4">
        {messages.map((msg, index) => (
          <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`p-4 rounded-lg max-w-[75%] shadow-lg ${msg.role === 'user' ? 'bg-green-700 text-white' : 'bg-green-800 text-white'}`}>
              <div dangerouslySetInnerHTML={{ __html: formatMessage(msg.content) }}></div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="p-4 rounded-lg bg-green-800 text-white">
              <span className="dot-flashing"></span>
            </div>
          </div>
        )}
      </main>

      <footer className="p-4 bg-green-800">
        <form onSubmit={handleSubmit} className="flex items-center space-x-2">
          <input
            type="text"
            className="flex-1 p-3 rounded-full bg-green-700 text-white placeholder-green-300 focus:outline-none focus:ring-2 focus:ring-green-500"
            placeholder="Ask an Islamic question..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button
            type="submit"
            className="p-3 bg-green-500 rounded-full hover:bg-green-400 transition-colors duration-200"
            disabled={isLoading}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </form>
      </footer>
    </div>
  );
}
