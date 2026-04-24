import React, { useState, useRef } from 'react';

// Simple test component to ensure React is working
const SimpleApp = () => {
  const [message, setMessage] = useState("🎮 AI Smart Delivery System Loading...");

  const testClick = () => {
    setMessage("✅ React App is Working Perfectly!");
  };

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-white mb-8">
          AI Smart Delivery Optimization System
        </h1>

        <div className="bg-blue-600/20 border border-blue-500 rounded-lg p-8 mb-6">
          <p className="text-2xl text-blue-300 mb-4">
            {message}
          </p>

          <button
            onClick={testClick}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-colors duration-200"
          >
            Test React Click
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl">
          <div className="bg-green-600/20 border border-green-500 rounded-lg p-4">
            <h3 className="text-green-300 font-bold mb-2">✅ React</h3>
            <p className="text-gray-300 text-sm">Working</p>
          </div>

          <div className="bg-blue-600/20 border border-blue-500 rounded-lg p-4">
            <h3 className="text-blue-300 font-bold mb-2">⚡ Vite</h3>
            <p className="text-gray-300 text-sm">Running</p>
          </div>

          <div className="bg-purple-600/20 border border-purple-500 rounded-lg p-4">
            <h3 className="text-purple-300 font-bold mb-2">🎨 Tailwind</h3>
            <p className="text-gray-300 text-sm">Styled</p>
          </div>
        </div>

        <p className="text-gray-400 mt-8 text-sm">
          If you see this page, the core system is working.
          <br />Ready to load the full application! 🚀
        </p>
      </div>
    </div>
  );
};

export default SimpleApp;