import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router';
import { ArrowLeft, Volume2, Zap } from 'lucide-react';
import WordCard from '../components/WordCard';
import wordsData from '../data/words.json';

interface WordData {
  id: string;
  text: string;
  meaning: string;
  image: string;
  phonicChunks: string[];
  chunkColors: string[];
  exampleSent: string;
  exampleMeaning: string;
  scenePosition: { x: number; y: number; scale: number };
}

const words: WordData[] = wordsData.words as WordData[];

export default function LearnPage() {
  const navigate = useNavigate();
  const [selectedWord, setSelectedWord] = useState<WordData | null>(null);
  const [isCardOpen, setIsCardOpen] = useState(false);
  const [learnedWords, setLearnedWords] = useState<Set<string>>(new Set());
  const [isLoaded, setIsLoaded] = useState(false);
  const [bounceItem, setBounceItem] = useState<string | null>(null);
  const [showAllLearned, setShowAllLearned] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 100);
    return () => clearTimeout(timer);
  }, []);

  // Check if all words are learned
  useEffect(() => {
    if (learnedWords.size === words.length && learnedWords.size > 0) {
      setShowAllLearned(true);
    }
  }, [learnedWords]);

  const handleFruitClick = (word: WordData) => {
    // Bounce animation
    setBounceItem(word.id);
    setTimeout(() => setBounceItem(null), 400);

    // Play pronunciation
    const synth = window.speechSynthesis;
    if (synth) {
      synth.cancel();
      const utterance = new SpeechSynthesisUtterance(word.text);
      utterance.lang = 'en-US';
      utterance.rate = 0.8;
      utterance.pitch = 1.1;
      synth.speak(utterance);
    }

    // Open card after short delay
    setTimeout(() => {
      setSelectedWord(word);
      setIsCardOpen(true);
    }, 200);
  };

  const handleCardClose = useCallback(() => {
    setIsCardOpen(false);
    setTimeout(() => setSelectedWord(null), 300);
  }, []);

  const handleLearned = useCallback(() => {
    if (selectedWord) {
      setLearnedWords((prev) => new Set(prev).add(selectedWord.id));
    }
  }, [selectedWord]);

  const handleGoBack = () => {
    navigate('/');
  };

  const handleStartGame = () => {
    navigate('/game/whack-a-mole');
  };

  const learnedCount = learnedWords.size;
  const totalCount = words.length;
  const progress = learnedCount / totalCount;

  return (
    <div
      className="relative w-full h-screen overflow-hidden"
      style={{
        opacity: isLoaded ? 1 : 0,
        transition: 'opacity 0.6s ease-out',
      }}
    >
      {/* Scene Background */}
      <div
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: 'url(/assets/scene-fruit-market.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: 'brightness(0.95)',
        }}
      />

      {/* Dark overlay for readability */}
      <div
        className="absolute inset-0 z-[1]"
        style={{ background: 'linear-gradient(180deg, rgba(5, 25, 55, 0.3) 0%, rgba(5, 25, 55, 0.15) 50%, rgba(5, 25, 55, 0.4) 100%)' }}
      />

      {/* Main Content */}
      <div className="relative z-10 w-full h-full flex flex-col">
        {/* Top Bar */}
        <div
          className="flex items-center justify-between px-4 pt-3 pb-2"
          style={{
            background: 'linear-gradient(180deg, rgba(5, 25, 55, 0.7) 0%, transparent 100%)',
          }}
        >
          <button
            className="flex items-center gap-1.5 px-3 py-2 rounded-full cursor-pointer active:scale-95 transition-transform"
            style={{
              background: 'rgba(255, 255, 255, 0.12)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }}
            onClick={handleGoBack}
          >
            <ArrowLeft size={16} className="text-white" />
            <span className="text-white text-sm font-medium">返回</span>
          </button>

          <h1
            className="text-white font-bold text-base"
            style={{ textShadow: '0 1px 4px rgba(0,0,0,0.5)' }}
          >
            水果小岛
          </h1>

          <div className="w-16" />
        </div>

        {/* Interactive Scene Area */}
        <div className="flex-1 relative">
          {/* Floating fruit items on the scene */}
          {words.map((word, index) => {
            const isLearned = learnedWords.has(word.id);
            const isBouncing = bounceItem === word.id;

            return (
              <button
                key={word.id}
                className="absolute cursor-pointer"
                style={{
                  left: `${word.scenePosition.x}%`,
                  top: `${word.scenePosition.y}%`,
                  transform: `translate(-50%, -50%) scale(${isBouncing ? 1.25 : word.scenePosition.scale})`,
                  transition: 'transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
                  animation: `fruitFloat 3s ease-in-out infinite`,
                  animationDelay: `${index * 0.6}s`,
                  filter: isLearned ? 'none' : 'none',
                }}
                onClick={() => handleFruitClick(word)}
              >
                <div className="relative">
                  <img
                    src={word.image}
                    alt={word.text}
                    className="w-16 h-16 sm:w-20 sm:h-20 object-contain"
                    style={{
                      filter: 'drop-shadow(0 4px 10px rgba(0, 0, 0, 0.35))',
                      transition: 'filter 0.3s ease',
                    }}
                    draggable={false}
                  />

                  {/* Learned checkmark */}
                  {isLearned && (
                    <div
                      className="absolute -top-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center"
                      style={{
                        background: 'linear-gradient(135deg, #4ECDC4, #2EB5AC)',
                        boxShadow: '0 2px 6px rgba(78, 205, 196, 0.4)',
                        animation: 'checkPop 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) forwards',
                      }}
                    >
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                        <path d="M2.5 6L5 8.5L9.5 3.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                  )}

                  {/* Label below fruit */}
                  <div
                    className="absolute -bottom-5 left-1/2 transform -translate-x-1/2 whitespace-nowrap px-2 py-0.5 rounded-full"
                    style={{
                      background: 'rgba(0, 0, 0, 0.4)',
                      backdropFilter: 'blur(4px)',
                    }}
                  >
                    <span
                      className="text-[10px] font-bold text-white"
                      style={{
                        fontFamily: 'Nunito, Quicksand, sans-serif',
                        textTransform: 'uppercase',
                      }}
                    >
                      {word.text}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Bottom Progress Bar */}
        <div
          className="px-4 pb-2 pt-3"
          style={{
            background: 'linear-gradient(0deg, rgba(5, 25, 55, 0.85) 0%, transparent 100%)',
          }}
        >
          {/* Progress Info */}
          <div className="flex items-center justify-between mb-2 max-w-lg mx-auto">
            <div className="flex items-center gap-2">
              <Volume2 size={14} className="text-[#4ECDC4]" />
              <span className="text-white/70 text-xs">
                进度：{learnedCount}/{totalCount} 单词
              </span>
            </div>
            <span className="text-[#4ECDC4] text-xs font-bold">
              {Math.round(progress * 100)}%
            </span>
          </div>

          {/* Progress Bar */}
          <div className="max-w-lg mx-auto mb-3">
            <div
              className="w-full h-2.5 rounded-full overflow-hidden"
              style={{ background: 'rgba(255, 255, 255, 0.1)' }}
            >
              <div
                className="h-full rounded-full transition-all duration-700 ease-out"
                style={{
                  width: `${progress * 100}%`,
                  background: 'linear-gradient(90deg, #4ECDC4, #2EB5AC)',
                  boxShadow: '0 0 10px rgba(78, 205, 196, 0.4)',
                }}
              />
            </div>
          </div>

          {/* Start Game Button */}
          <div className="max-w-lg mx-auto mb-2">
            {showAllLearned ? (
              <button
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl cursor-pointer transition-all duration-200 active:scale-98"
                style={{
                  background: 'linear-gradient(135deg, #FFCC00 0%, #FFB800 100%)',
                  boxShadow: '0 4px 20px rgba(255, 204, 0, 0.4)',
                  animation: 'buttonPulse 2s ease-in-out infinite',
                }}
                onClick={handleStartGame}
              >
                <Zap size={18} className="text-[#1A1F4B]" />
                <span
                  className="text-[#1A1F4B] font-bold text-base"
                  style={{ fontFamily: 'Nunito, Quicksand, sans-serif' }}
                >
                  开始闯关！
                </span>
              </button>
            ) : (
              <button
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl cursor-default transition-all duration-200"
                style={{
                  background: 'rgba(255, 255, 255, 0.06)',
                  border: '1.5px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                <span className="text-white/40 text-sm">
                  学完所有单词后开启闯关
                </span>
              </button>
            )}
          </div>

          {/* Hint */}
          <p
            className="text-center text-[11px] mb-3"
            style={{ color: 'rgba(255, 255, 255, 0.35)' }}
          >
            点击场景中的水果开始学习
          </p>
        </div>
      </div>

      {/* Word Card Modal */}
      <WordCard
        word={selectedWord!}
        isOpen={isCardOpen}
        onClose={handleCardClose}
        onLearned={handleLearned}
      />

      {/* All Learned Celebration Overlay */}
      {showAllLearned && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center pointer-events-none"
          style={{ animation: 'celebrationFade 0.5s ease-out forwards' }}
        >
          <div className="text-center">
            <div
              className="text-5xl mb-2"
              style={{ animation: 'trophyBounce 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards' }}
            >
              🏆
            </div>
            <p className="text-white font-bold text-lg" style={{ textShadow: '0 2px 8px rgba(0,0,0,0.5)' }}>
              太棒了！
            </p>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fruitFloat {
          0%, 100% { transform: translate(-50%, -50%) translateY(0px); }
          50% { transform: translate(-50%, -50%) translateY(-8px); }
        }
        @keyframes checkPop {
          from { transform: scale(0); }
          to { transform: scale(1); }
        }
        @keyframes buttonPulse {
          0%, 100% { box-shadow: 0 4px 20px rgba(255, 204, 0, 0.4); }
          50% { box-shadow: 0 4px 30px rgba(255, 204, 0, 0.6), 0 0 20px rgba(255, 204, 0, 0.2); }
        }
        @keyframes celebrationFade {
          from { opacity: 0; transform: scale(0.8); }
          to { opacity: 1; transform: scale(1); }
        }
        @keyframes trophyBounce {
          from { transform: scale(0) rotate(-20deg); }
          to { transform: scale(1) rotate(0deg); }
        }
      `}</style>
    </div>
  );
}
