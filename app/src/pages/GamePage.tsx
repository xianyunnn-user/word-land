import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router';
import { Volume2, Clock, Zap, ArrowLeft, HelpCircle } from 'lucide-react';
import GameResult from '../components/GameResult';
import wordsData from '../data/words.json';

interface WordData {
  id: string;
  text: string;
  meaning: string;
  image: string;
  phonicChunks: string[];
}

const words: WordData[] = wordsData.words;

// Shuffle array helper
function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Game states
type GamePhase = 'idle' | 'playing' | 'result';

interface MoleState {
  wordId: string;
  image: string;
  isVisible: boolean;
  isHit: boolean;
  isWrong: boolean;
}

export default function GamePage() {
  const navigate = useNavigate();
  const synthRef = useRef<SpeechSynthesis | null>(null);

  // Game state
  const [phase, setPhase] = useState<GamePhase>('idle');
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [totalQuestions] = useState(5);
  const [timeLeft, setTimeLeft] = useState(8);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [showCombo, setShowCombo] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [currentTarget, setCurrentTarget] = useState<WordData | null>(null);
  const [moles, setMoles] = useState<MoleState[]>([]);
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackType, setFeedbackType] = useState<'correct' | 'wrong' | ''>('');

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const moleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const questionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    synthRef.current = window.speechSynthesis;
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (moleTimerRef.current) clearTimeout(moleTimerRef.current);
      if (questionTimerRef.current) clearTimeout(questionTimerRef.current);
      synthRef.current?.cancel();
    };
  }, []);

  // Speak target word
  const speakTarget = useCallback((word: string) => {
    if (!synthRef.current) return;
    synthRef.current.cancel();
    setIsSpeaking(true);
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = 'en-US';
    utterance.rate = 0.7;
    utterance.pitch = 1.1;
    utterance.onend = () => setIsSpeaking(false);
    synthRef.current.speak(utterance);
  }, []);

  // Generate moles for current question
  const generateMoles = useCallback((target: WordData): MoleState[] => {
    const allWords = shuffle(words);
    const distractors = allWords.filter((w) => w.id !== target.id).slice(0, 8);
    const moleWords = shuffle([target, ...distractors.slice(0, 5)]);

    // 9 holes, fill first N with moles, rest empty
    const holeData: MoleState[] = Array.from({ length: 9 }, (_, i) => {
      if (i < moleWords.length) {
        return {
          wordId: moleWords[i].id,
          image: moleWords[i].image,
          isVisible: false,
          isHit: false,
          isWrong: false,
        };
      }
      return {
        wordId: '',
        image: '',
        isVisible: false,
        isHit: false,
        isWrong: false,
      };
    });

    // Shuffle holes
    return shuffle(holeData.filter((h) => h.wordId !== '')).concat(
      holeData.filter((h) => h.wordId === '')
    );
  }, []);

  // Start a new question
  const startQuestion = useCallback(
    (qIndex: number) => {
      if (qIndex >= totalQuestions) {
        setPhase('result');
        return;
      }

      setCurrentQuestion(qIndex);
      setTimeLeft(8);
      setFeedbackText('');
      setFeedbackType('');

      // Pick a random target (ensure variety)
      const remainingWords = shuffle(words);
      const target = remainingWords[qIndex % remainingWords.length];
      setCurrentTarget(target);

      // Generate moles
      const newMoles = generateMoles(target);
      setMoles(newMoles);

      // Delay before moles appear
      questionTimerRef.current = setTimeout(() => {
        speakTarget(target.text);

        // Make moles visible with stagger
        newMoles.forEach((_, i) => {
          setTimeout(() => {
            setMoles((prev) => {
              const updated = [...prev];
              if (updated[i] && updated[i].wordId) {
                updated[i] = { ...updated[i], isVisible: true };
              }
              return updated;
            });
          }, i * 150 + 200);
        });

        // Start countdown timer
        timerRef.current = setInterval(() => {
          setTimeLeft((prev) => {
            if (prev <= 1) {
              if (timerRef.current) clearInterval(timerRef.current);
              // Time up - mark as wrong
              setFeedbackText('时间到！');
              setFeedbackType('wrong');
              setCombo(0);
              // Hide moles
              setMoles((prev) => prev.map((m) => ({ ...m, isVisible: false })));

              // Next question
              questionTimerRef.current = setTimeout(() => {
                startQuestion(qIndex + 1);
              }, 1500);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);

        // Auto hide moles after 5 seconds
        moleTimerRef.current = setTimeout(() => {
          setMoles((prev) => prev.map((m) => ({ ...m, isVisible: false })));
        }, 5000);
      }, 600);
    },
    [generateMoles, speakTarget, totalQuestions]
  );

  // Start game
  const handleStartGame = () => {
    setPhase('playing');
    setScore(0);
    setCorrectCount(0);
    setCombo(0);
    setMaxCombo(0);
    setCurrentQuestion(0);
    startQuestion(0);
  };

  // Handle mole click
  const handleMoleClick = (index: number) => {
    if (phase !== 'playing' || !currentTarget) return;
    const mole = moles[index];
    if (!mole.isVisible || mole.isHit || mole.isWrong) return;

    // Check answer
    const isCorrect = mole.wordId === currentTarget.id;

    if (isCorrect) {
      // Correct!
      const timeBonus = Math.max(0, timeLeft);
      const comboBonus = Math.pow(2, combo);
      const points = 10 + timeBonus + comboBonus;
      setScore((s) => s + points);
      setCorrectCount((c) => c + 1);
      setCombo((c) => {
        const newCombo = c + 1;
        if (newCombo > maxCombo) setMaxCombo(newCombo);
        if (newCombo >= 2) {
          setShowCombo(true);
          setTimeout(() => setShowCombo(false), 1000);
        }
        return newCombo;
      });
      setFeedbackText('答对啦！');
      setFeedbackType('correct');
      // Update mole state
      setMoles((prev) =>
        prev.map((m, i) => (i === index ? { ...m, isHit: true } : { ...m, isVisible: false }))
      );

      // Play success sound (using speech for now)
      if (synthRef.current) {
        const utterance = new SpeechSynthesisUtterance('Correct!');
        utterance.lang = 'en-US';
        utterance.rate = 1.2;
        utterance.pitch = 1.5;
        synthRef.current.speak(utterance);
      }
    } else {
      // Wrong!
      setCombo(0);
      setFeedbackText('哎呀~ 再想想');
      setFeedbackType('wrong');
      // Update mole state
      setMoles((prev) =>
        prev.map((m, i) => (i === index ? { ...m, isWrong: true } : m))
      );
    }

    // Clear timers and move to next question
    if (timerRef.current) clearInterval(timerRef.current);
    if (moleTimerRef.current) clearTimeout(moleTimerRef.current);

    // Hide all moles after a moment
    setTimeout(() => {
      setMoles((prev) => prev.map((m) => ({ ...m, isVisible: false })));
    }, 800);

    // Next question
    questionTimerRef.current = setTimeout(() => {
      startQuestion(currentQuestion + 1);
    }, 1500);
  };

  // Calculate stars
  const accuracy = correctCount / totalQuestions;
  const stars = accuracy >= 0.8 ? 3 : accuracy >= 0.5 ? 2 : accuracy >= 0.2 ? 1 : 0;
  const coinsEarned = correctCount * 2 + (stars >= 3 ? 5 : 0);

  return (
    <div className="relative w-full h-screen overflow-hidden select-none">
      {/* Background */}
      <div
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: 'url(/assets/game/grass-bg.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: 'brightness(0.92)',
        }}
      />

      {/* Dark overlay */}
      <div
        className="absolute inset-0 z-[1]"
        style={{ background: 'linear-gradient(180deg, rgba(0, 40, 20, 0.15) 0%, rgba(0, 30, 15, 0.25) 100%)' }}
      />

      {/* Idle Phase - Rules Screen */}
      {phase === 'idle' && (
        <div
          className="relative z-10 w-full h-full flex flex-col items-center justify-center px-6"
          style={{ background: 'rgba(0, 40, 20, 0.55)', backdropFilter: 'blur(6px)' }}
        >
          <div
            className="w-full max-w-sm rounded-3xl p-6"
            style={{
              background: 'rgba(255, 255, 255, 0.95)',
              boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
            }}
          >
            {/* Title */}
            <div className="flex items-center justify-center gap-2 mb-4">
              <HelpCircle size={24} className="text-green-600" />
              <h2 className="text-xl font-extrabold text-gray-800" style={{ fontFamily: 'Nunito, Quicksand, sans-serif' }}>
                打地鼠游戏规则
              </h2>
            </div>

            {/* Rules */}
            <div className="space-y-3 mb-6">
              {[
                { icon: <Volume2 size={16} />, text: '仔细听单词发音' },
                { icon: <Zap size={16} />, text: '找到顶着正确水果的地鼠' },
                { icon: <Clock size={16} />, text: '每题限时 8 秒，要快哦！' },
                { icon: <span className="text-sm font-bold text-yellow-500">+</span>, text: '连续答对可以获得连击加分！' },
              ].map((rule, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ background: 'rgba(78, 205, 196, 0.15)' }}
                  >
                    <span className="text-green-600">{rule.icon}</span>
                  </div>
                  <p className="text-gray-600 text-sm">{rule.text}</p>
                </div>
              ))}
            </div>

            {/* Start Button */}
            <button
              className="w-full py-3.5 rounded-2xl cursor-pointer active:scale-98 transition-transform"
              style={{
                background: 'linear-gradient(135deg, #4ECDC4 0%, #2EB5AC 100%)',
                boxShadow: '0 4px 20px rgba(78, 205, 196, 0.4)',
              }}
              onClick={handleStartGame}
            >
              <span className="text-white font-bold text-lg">开始游戏！</span>
            </button>
          </div>
        </div>
      )}

      {/* Playing Phase */}
      {phase === 'playing' && (
        <div className="relative z-10 w-full h-full flex flex-col">
          {/* Top HUD */}
          <div
            className="flex items-center justify-between px-4 pt-3 pb-2"
            style={{ background: 'linear-gradient(180deg, rgba(0, 30, 15, 0.5) 0%, transparent 100%)' }}
          >
            <button
              className="flex items-center gap-1.5 px-3 py-2 rounded-full cursor-pointer active:scale-95 transition-transform"
              style={{ background: 'rgba(255, 255, 255, 0.15)', backdropFilter: 'blur(8px)' }}
              onClick={() => {
                if (timerRef.current) clearInterval(timerRef.current);
                if (moleTimerRef.current) clearTimeout(moleTimerRef.current);
                if (questionTimerRef.current) clearTimeout(questionTimerRef.current);
                synthRef.current?.cancel();
                navigate(-1);
              }}
            >
              <ArrowLeft size={14} className="text-white" />
              <span className="text-white text-xs">退出</span>
            </button>

            {/* Target Word Display */}
            <div className="flex flex-col items-center">
              <span className="text-white/50 text-[10px] mb-0.5">听到的是</span>
              <div className="flex items-center gap-2">
                <button
                  className="cursor-pointer"
                  onClick={() => currentTarget && speakTarget(currentTarget.text)}
                  disabled={isSpeaking}
                >
                  <Volume2
                    size={18}
                    className="text-white"
                    style={{
                      filter: isSpeaking ? 'none' : 'drop-shadow(0 0 4px rgba(255,255,255,0.3))',
                      animation: isSpeaking ? 'pulse 0.5s ease-in-out infinite' : 'none',
                    }}
                  />
                </button>
                <span
                  className="text-white font-bold text-sm"
                  style={{ textShadow: '0 1px 4px rgba(0,0,0,0.5)' }}
                >
                  {currentTarget?.meaning || '...'}
                </span>
              </div>
            </div>

            {/* Score */}
            <div className="text-right">
              <span
                className="text-yellow-400 font-bold text-lg"
                style={{
                  fontFamily: 'Nunito, Quicksand, sans-serif',
                  textShadow: '0 1px 4px rgba(0,0,0,0.5)',
                }}
              >
                {score}
              </span>
            </div>
          </div>

          {/* Timer Bar */}
          <div className="px-4 mb-2">
            <div className="flex items-center justify-between mb-1">
              <span className="text-white/60 text-[11px]">
                {currentQuestion + 1} / {totalQuestions}
              </span>
              <div className="flex items-center gap-1">
                <Clock size={10} className={timeLeft <= 3 ? 'text-red-400' : 'text-white/60'} />
                <span className={`text-[11px] font-bold ${timeLeft <= 3 ? 'text-red-400' : 'text-white/60'}`}>
                  {timeLeft}s
                </span>
              </div>
            </div>
            <div
              className="w-full h-1.5 rounded-full overflow-hidden"
              style={{ background: 'rgba(255, 255, 255, 0.15)' }}
            >
              <div
                className="h-full rounded-full transition-all duration-1000 ease-linear"
                style={{
                  width: `${(timeLeft / 8) * 100}%`,
                  background: timeLeft <= 3
                    ? 'linear-gradient(90deg, #FF6B6B, #FF4444)'
                    : 'linear-gradient(90deg, #4ECDC4, #2EB5AC)',
                }}
              />
            </div>
          </div>

          {/* Combo Display */}
          {showCombo && combo >= 2 && (
            <div
              className="absolute top-20 left-1/2 transform -translate-x-1/2 z-20"
              style={{ animation: 'comboPop 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards' }}
            >
              <div className="flex items-center gap-1 px-4 py-1.5 rounded-full" style={{ background: 'rgba(255, 204, 0, 0.9)' }}>
                <Zap size={14} className="text-[#1A1F4B]" />
                <span className="text-[#1A1F4B] font-bold text-sm">{combo} 连击！</span>
              </div>
            </div>
          )}

          {/* Feedback Text */}
          {feedbackText && (
            <div
              className="absolute top-28 left-1/2 transform -translate-x-1/2 z-20"
              style={{ animation: 'feedbackPop 0.4s ease-out forwards' }}
            >
              <span
                className={`font-bold text-lg ${
                  feedbackType === 'correct' ? 'text-green-400' : 'text-red-400'
                }`}
                style={{ textShadow: '0 2px 8px rgba(0,0,0,0.5)' }}
              >
                {feedbackText}
              </span>
            </div>
          )}

          {/* 9-Grid Mole Field */}
          <div className="flex-1 flex items-center justify-center px-4 pb-4">
            <div className="grid grid-cols-3 gap-3 w-full max-w-xs">
              {moles.map((mole, index) => (
                <div
                  key={index}
                  className="relative aspect-square flex items-center justify-center cursor-pointer"
                  onClick={() => handleMoleClick(index)}
                >
                  {/* Hole */}
                  <img
                    src="/assets/game/mole-hole.png"
                    alt="hole"
                    className="absolute bottom-0 w-full object-contain"
                    style={{ height: '40%' }}
                    draggable={false}
                  />

                  {/* Mole */}
                  {mole.wordId && (
                    <div
                      className="absolute inset-0 flex flex-col items-center justify-end pb-2"
                      style={{
                        transform: mole.isVisible
                          ? mole.isHit
                            ? 'translateY(5px) scale(0.9)'
                            : mole.isWrong
                            ? 'translateY(0) rotate(-5deg)'
                            : 'translateY(0)'
                          : 'translateY(60%)',
                        opacity: mole.isVisible ? 1 : 0,
                        transition: 'transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.15s ease',
                        pointerEvents: mole.isVisible ? 'auto' : 'none',
                      }}
                    >
                      <img
                        src={mole.isHit ? '/assets/game/mole-dizzy.png' : mole.isWrong ? '/assets/game/mole-dizzy.png' : '/assets/game/mole-up.png'}
                        alt="mole"
                        className="w-[85%] object-contain"
                        draggable={false}
                      />
                      {/* Fruit badge on mole */}
                      {!mole.isHit && !mole.isWrong && mole.isVisible && (
                        <div
                          className="absolute top-[5%] left-1/2 transform -translate-x-1/2 w-10 h-10 rounded-full overflow-hidden"
                          style={{
                            border: '2px solid white',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
                            background: 'white',
                          }}
                        >
                          <img src={mole.image} alt="fruit" className="w-full h-full object-contain" draggable={false} />
                        </div>
                      )}
                    </div>
                  )}

                  {/* Hit effect overlay */}
                  {mole.isHit && (
                    <div
                      className="absolute inset-0 flex items-center justify-center z-10"
                      style={{ animation: 'hitFlash 0.4s ease-out forwards' }}
                    >
                      <span className="text-2xl">✨</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Bottom hint */}
          <div className="px-4 pb-3">
            <p className="text-center text-white/40 text-[11px]">
              点击顶着正确水果的地鼠
            </p>
          </div>
        </div>
      )}

      {/* Result Phase */}
      {phase === 'result' && (
        <GameResult
          score={score}
          correctCount={correctCount}
          totalQuestions={totalQuestions}
          stars={stars}
          coins={coinsEarned}
          onRetry={handleStartGame}
          onHome={() => navigate('/')}
          onPet={() => navigate('/estate')}
        />
      )}

      <style>{`
        @keyframes comboPop {
          from {
            opacity: 0;
            transform: translateX(-50%) scale(0.5) translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateX(-50%) scale(1) translateY(0);
          }
        }
        @keyframes feedbackPop {
          from {
            opacity: 0;
            transform: translateX(-50%) scale(0.8);
          }
          50% {
            opacity: 1;
            transform: translateX(-50%) scale(1.1);
          }
          to {
            opacity: 1;
            transform: translateX(-50%) scale(1);
          }
        }
        @keyframes hitFlash {
          0% { opacity: 1; transform: scale(1.5); }
          100% { opacity: 0; transform: scale(2); }
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.15); }
        }
      `}</style>
    </div>
  );
}
