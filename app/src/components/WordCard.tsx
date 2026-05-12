import { useState, useEffect, useRef, useCallback } from 'react';
import { RotateCcw, CheckCircle, X } from 'lucide-react';

interface WordData {
  id: string;
  text: string;
  meaning: string;
  image: string;
  phonicChunks: string[];
  chunkColors: string[];
  exampleSent: string;
  exampleMeaning: string;
}

interface WordCardProps {
  word: WordData;
  isOpen: boolean;
  onClose: () => void;
  onLearned: () => void;
}

export default function WordCard({ word, isOpen, onClose, onLearned }: WordCardProps) {
  const [activeChunk, setActiveChunk] = useState(-1);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSlowSpeaking, setIsSlowSpeaking] = useState(false);
  const synthRef = useRef<SpeechSynthesis | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    synthRef.current = window.speechSynthesis;
    return () => {
      if (synthRef.current) {
        synthRef.current.cancel();
      }
    };
  }, []);

  // Auto-play pronunciation when card opens
  useEffect(() => {
    if (isOpen && word) {
      const timer = setTimeout(() => {
        speakWord(word.text, false);
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [isOpen, word]);

  const speakWord = useCallback((text: string, slow: boolean) => {
    if (!synthRef.current) return;

    // Cancel any ongoing speech
    synthRef.current.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = slow ? 0.4 : 0.9;
    utterance.pitch = 1.1;
    utterance.volume = 1;

    utterance.onstart = () => {
      if (slow) {
        setIsSlowSpeaking(true);
        setIsSpeaking(false);
      } else {
        setIsSpeaking(true);
        setIsSlowSpeaking(false);
      }
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      setIsSlowSpeaking(false);
      setActiveChunk(-1);
    };

    utterance.onerror = () => {
      setIsSpeaking(false);
      setIsSlowSpeaking(false);
      setActiveChunk(-1);
    };

    utteranceRef.current = utterance;
    synthRef.current.speak(utterance);
  }, []);

  // Speak by syllables with highlight animation
  const speakBySyllables = useCallback(async () => {
    if (!synthRef.current || !word) return;

    synthRef.current.cancel();
    setIsSlowSpeaking(true);
    setIsSpeaking(false);

    for (let i = 0; i < word.phonicChunks.length; i++) {
      setActiveChunk(i);

      const utterance = new SpeechSynthesisUtterance(word.phonicChunks[i]);
      utterance.lang = 'en-US';
      utterance.rate = 0.5;
      utterance.pitch = 1.1;
      utterance.volume = 1;

      await new Promise<void>((resolve) => {
        utterance.onend = () => resolve();
        utterance.onerror = () => resolve();
        synthRef.current!.speak(utterance);
      });

      // Pause between syllables
      await new Promise<void>((resolve) => setTimeout(resolve, 300));
    }

    setActiveChunk(-1);
    setIsSlowSpeaking(false);
  }, [word]);

  const handleListenAgain = () => {
    speakBySyllables();
  };

  const handleILearned = () => {
    if (synthRef.current) {
      synthRef.current.cancel();
    }
    setIsSpeaking(false);
    setIsSlowSpeaking(false);
    setActiveChunk(-1);
    onLearned();
    onClose();
  };

  const handleClose = () => {
    if (synthRef.current) {
      synthRef.current.cancel();
    }
    setIsSpeaking(false);
    setIsSlowSpeaking(false);
    setActiveChunk(-1);
    onClose();
  };

  if (!isOpen || !word) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-4"
      style={{ animation: 'cardFadeIn 0.3s ease-out forwards' }}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0"
        style={{ background: 'rgba(5, 20, 45, 0.75)', backdropFilter: 'blur(6px)' }}
        onClick={handleClose}
      />

      {/* Card */}
      <div
        className="relative w-full max-w-sm rounded-3xl overflow-hidden"
        style={{
          background: 'linear-gradient(180deg, rgba(15, 70, 120, 0.95) 0%, rgba(8, 45, 85, 0.98) 100%)',
          border: '1.5px solid rgba(78, 205, 196, 0.25)',
          boxShadow: '0 20px 60px rgba(0, 20, 50, 0.5), 0 0 30px rgba(78, 205, 196, 0.1)',
          animation: 'cardSlideUp 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) forwards',
        }}
      >
        {/* Close Button */}
        <button
          className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
          style={{ background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(4px)' }}
          onClick={handleClose}
        >
          <X size={16} className="text-white" />
        </button>

        {/* Fruit Image */}
        <div
          className="relative w-full flex items-center justify-center pt-6 pb-3"
          style={{
            background: 'radial-gradient(ellipse at center, rgba(78, 205, 196, 0.08) 0%, transparent 70%)',
          }}
        >
          <img
            src={word.image}
            alt={word.text}
            className="w-28 h-28 object-contain"
            style={{
              filter: 'drop-shadow(0 6px 12px rgba(0, 0, 0, 0.3))',
              animation: 'fruitBounce 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards',
            }}
            draggable={false}
          />
          {/* Speaking indicator ring */}
          {(isSpeaking || isSlowSpeaking) && (
            <div
              className="absolute w-32 h-32 rounded-full"
              style={{
                border: '2px solid rgba(78, 205, 196, 0.3)',
                animation: 'speakPulse 1s ease-in-out infinite',
              }}
            />
          )}
        </div>

        {/* Word Text */}
        <div className="px-5 pb-4">
          <h2
            className="text-center text-3xl font-extrabold tracking-wider"
            style={{
              color: '#FFFFFF',
              textShadow: '0 2px 8px rgba(78, 205, 196, 0.3)',
              fontFamily: 'Nunito, Quicksand, sans-serif',
              textTransform: 'uppercase',
            }}
          >
            {word.text}
          </h2>
          <p
            className="text-center text-sm mt-1"
            style={{ color: 'rgba(255, 255, 255, 0.6)' }}
          >
            {word.meaning}
          </p>
        </div>

        {/* Phonic Chunks Breakdown */}
        <div className="px-5 pb-4">
          <p className="text-xs font-medium mb-2" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>
            自然拼读拆解
          </p>
          <div className="flex items-center justify-center gap-1 flex-wrap">
            {word.phonicChunks.map((chunk, index) => (
              <div
                key={index}
                className="flex items-center"
              >
                <span
                  className="px-3 py-1.5 rounded-xl text-lg font-bold transition-all duration-200"
                  style={{
                    background: activeChunk === index
                      ? `${word.chunkColors[index]}30`
                      : 'rgba(255, 255, 255, 0.06)',
                    color: activeChunk === index
                      ? word.chunkColors[index]
                      : 'rgba(255, 255, 255, 0.7)',
                    border: `1.5px solid ${activeChunk === index ? word.chunkColors[index] + '60' : 'rgba(255, 255, 255, 0.08)'}`,
                    boxShadow: activeChunk === index
                      ? `0 0 12px ${word.chunkColors[index]}30`
                      : 'none',
                    transform: activeChunk === index ? 'scale(1.08)' : 'scale(1)',
                    fontFamily: 'Nunito, Quicksand, sans-serif',
                  }}
                >
                  {chunk}
                </span>
                {index < word.phonicChunks.length - 1 && (
                  <span className="text-white/20 mx-0.5 text-lg">-</span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Example Sentence */}
        <div
          className="mx-5 mb-4 px-4 py-3 rounded-2xl"
          style={{ background: 'rgba(255, 255, 255, 0.05)' }}
        >
          <p className="text-sm font-medium" style={{ color: 'rgba(255, 255, 255, 0.85)' }}>
            {word.exampleSent}
          </p>
          <p className="text-xs mt-1" style={{ color: 'rgba(255, 255, 255, 0.45)' }}>
            {word.exampleMeaning}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="px-5 pb-5 flex items-center gap-3">
          {/* Listen Again Button */}
          <button
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl cursor-pointer transition-all duration-200 active:scale-95"
            style={{
              background: 'rgba(255, 255, 255, 0.08)',
              border: '1.5px solid rgba(255, 255, 255, 0.15)',
            }}
            onClick={handleListenAgain}
            disabled={isSlowSpeaking}
          >
            <RotateCcw
              size={16}
              className={isSlowSpeaking ? 'animate-spin' : ''}
              style={{ color: 'rgba(255, 255, 255, 0.8)' }}
            />
            <span className="text-sm font-semibold" style={{ color: 'rgba(255, 255, 255, 0.8)' }}>
              {isSlowSpeaking ? '朗读中...' : '再听一次'}
            </span>
          </button>

          {/* I Learned Button */}
          <button
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl cursor-pointer transition-all duration-200 active:scale-95"
            style={{
              background: 'linear-gradient(135deg, #4ECDC4 0%, #2EB5AC 100%)',
              boxShadow: '0 4px 16px rgba(78, 205, 196, 0.35)',
            }}
            onClick={handleILearned}
          >
            <CheckCircle size={16} className="text-white" />
            <span className="text-sm font-bold text-white">我会了</span>
          </button>
        </div>
      </div>

      <style>{`
        @keyframes cardFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes cardSlideUp {
          from {
            opacity: 0;
            transform: translateY(30px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        @keyframes fruitBounce {
          from {
            opacity: 0;
            transform: scale(0.5) translateY(20px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
        @keyframes speakPulse {
          0%, 100% {
            transform: scale(1);
            opacity: 0.6;
          }
          50% {
            transform: scale(1.15);
            opacity: 0.2;
          }
        }
      `}</style>
    </div>
  );
}
