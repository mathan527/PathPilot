import React, { useState, useEffect } from 'react';
import { CheckCircle, Trophy, Clock, Target } from 'lucide-react';

const SimulationCompleteModal = ({ isVisible, onClose, results }) => {
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    if (isVisible) {
      setShowConfetti(true);
      // Optional: Play completion sound
      try {
        const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmcfBjiN1/LNeSsFJHfH8N2QQAoUXLTp66hVFApGn+DyvmcfBjmN1/LNeisFJXfH8N2QQAoUXLTp66hVFApGn+DyvmcfBjmN1/LNeisFJXfH8N2QQAoUXrTp66hVFApGn+DyvmcfBjiN1/LNeisFJXbH8N2QQAoUXrTp66hVFApGn+DyvmcfBjiN1/LNeisFJXbH8N2QQAoUXrTp66hVFApGn+DyvmcfBjeP2O/NeSsFJXbH8N2QQAoUXrTp66hVFApGn+DyvmcfBjeP2O/NeSsFJXbH8N2QQAoUXrTp66hVFApGn+DyvmcfBjeP2O/NeSsFJXbH8N2QQAoUXrTp66hVFApGn+DyvmcfBjeP2O/NeSsFJXbH8N2QQAoUXrTp66hVFApGn+DyvmcfBjeP2O/NeSsFJXbH8N2QQAoUXrTp66hVFApGn+DyvmcfBjeP2O/NeSsFJXbH8N2QQAoUXrTp66hVFApGn+DyvmcfBjeP2O/NeSsFJXbH8N2QQAoUXrTp66hVFApGn+DyvmcfBjeP2O/NeSsFJXbH8N2QQAoUXrTp66hVFApGn+DyvmcfBjeP2O/NeSsFJXbH8N2QQAoUXrTp66hVFApGn+DyvmcfBjeP2O/NeSsFJXbH8N2QQAoUXrTp66hVFApGn+DyvmcfBjeP2O/NeSsFJXbH8N2QQAoUXrTp66hVFApGn+DyvmcfBjeP2O/NeSsFJXbH8N2QQAoUXrTp66hVFApGn+DyvmcfBjeP2O/NeSsFJXbH8N2QQAoUXrTp66hVFApGn+DyvmcfBjeP2O/NeSsFJXbH8N2QQAoUXrTp66hVFApGn+DzvmcfBjeP2O/NeSsFJXbH8N2QQAoUXrTp66hVFApGn+DyvmcfBjeP2O/NeSsFJXbH8N2QQAoUXrTp66hVFApGn+DzvmcfBjeP2O/NeSsFJXbH8N2QQAoUXrTp66hVFApGn+DyvmcfBjeP2O/NeSsFJXbH8N2QQAoUXrTp66hVFApGn+DzvmcfBjeP2O/NeSsFJXbH8N2QQAoUXrTp66hVFApGn+DyvmcfBjeP2O/NeSsFJXbH8N2QQAoUXrTp66hVFApGn+DzvmcfBjeP2O/NeSsFJXbH8N2QQAoUXrTp66hVFApGn+DyvmcfBjeP2O/NeSsFJXbH8N2QQAoUXrTp66hVFApGn+DyvmcfBjeP2O/NeSsFJXbH8N2QQAoUXrTp66hVFApGn+DyvmcfBjeP2O/NeSsFJXbH8N2QQAoUXrTp66hVFApGn+DyvmcfBjeP2O/NeSsFJXbH8N2QQAoUXrTp66hVFApGn+DyvmcfBjeP2O/NeSsFJXbH8N2QQAoUXrTp66hVFApGn+DyvmcfBjeP2O/NeSsFJXbH8N2QQAoUXrTp66hVFApGn+DyvmcfBjeP2O/NeSsFJXbH8N2QQAoUXrTp66hVFApGn+DyvmcfBjeP2O/NeSsFJXbH8N2QQAoUXrTp66hVFApGn+DyvmcfBjeP2O/NeSsFJXbH8N2QQAoUXrTp66hVFApGn+DyvmcfBjeP2O/NeSsFJXbH8N2QQAoUXrTp66hVFApGn+DyvmcfBjeP2O/NeSsFJXbH8N2QQAoUXrTp66hVFApGn+DyvmcfBjeP2O/NeSsFJXbH8N2QQAoUXrTp66hVFApGn+DyvmcfBjeP2O/NeSsFJXbH8N2QQAoUXrTp66hVFApGn+DyvmcfBI=');
        audio.volume = 0.3;
        audio.play().catch(() => {}); // Silent fail if no audio permission
      } catch (e) {
        // Silent fail for audio
      }

      const timer = setTimeout(() => setShowConfetti(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [isVisible]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 backdrop-blur-sm">
      {/* Confetti Effect */}
      {showConfetti && (
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className={`absolute w-2 h-2 bg-gradient-to-r ${
                ['from-yellow-400 to-orange-400', 'from-blue-400 to-cyan-400', 'from-green-400 to-lime-400', 'from-purple-400 to-pink-400'][i % 4]
              } rounded animate-bounce`}
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`,
                animationDuration: `${1 + Math.random() * 2}s`
              }}
            />
          ))}
        </div>
      )}

      {/* Modal Content */}
      <div className="bg-gradient-to-br from-dark-900 to-dark-800 rounded-2xl border-2 border-green-500/50 p-8 max-w-md mx-4 shadow-2xl shadow-green-500/20 transform animate-bounce">

        {/* Header */}
        <div className="text-center mb-6">
          <div className="flex items-center justify-center mb-4">
            <Trophy className="w-12 h-12 text-yellow-400 animate-spin mr-2" />
            <CheckCircle className="w-12 h-12 text-green-500 animate-pulse" />
            <Trophy className="w-12 h-12 text-yellow-400 ml-2" style={{animationDirection: 'reverse'}} />
          </div>
          <h2 className="text-2xl font-bold text-green-400 mb-2">
            🎉 Simulation Complete! 🎉
          </h2>
          <p className="text-gray-300">
            All delivery agents have successfully completed their routes!
          </p>
        </div>

        {/* Results Summary */}
        {results && (
          <div className="space-y-3 mb-6">
            <div className="flex items-center justify-between p-3 bg-dark-800/50 rounded-lg border border-green-500/30">
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4 text-blue-400" />
                <span className="text-sm text-gray-300">Total Time</span>
              </div>
              <span className="text-sm font-bold text-blue-400">
                {((results.timeElapsed || 0) / 1000).toFixed(1)}s
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-dark-800/50 rounded-lg border border-green-500/30">
              <div className="flex items-center space-x-2">
                <Target className="w-4 h-4 text-green-400" />
                <span className="text-sm text-gray-300">Deliveries Made</span>
              </div>
              <span className="text-sm font-bold text-green-400">
                {results.deliveriesCompleted || 0}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-dark-800/50 rounded-lg border border-green-500/30">
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-300">🚗 Agents Used</span>
              </div>
              <span className="text-sm font-bold text-cyan-400">
                {results.agentsUsed || 0}
              </span>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex space-x-3">
          <button
            onClick={onClose}
            className="flex-1 btn btn-success hover:bg-green-600 transition-all duration-200 transform hover:scale-105"
          >
            🎮 Run Another Simulation
          </button>
          <button
            onClick={onClose}
            className="btn btn-secondary hover:bg-gray-600 transition-all duration-200"
          >
            ✨ Close
          </button>
        </div>

        {/* Fun Message */}
        <p className="text-center text-xs text-gray-400 mt-4">
          🚀 Ready for the next delivery challenge?
        </p>
      </div>
    </div>
  );
};

export default SimulationCompleteModal;