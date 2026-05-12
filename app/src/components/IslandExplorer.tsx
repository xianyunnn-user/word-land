import { useNavigate } from 'react-router';
import IslandCard from './IslandCard';
import { Sparkles } from 'lucide-react';

const islands = [
  {
    id: 'fruit',
    name: '水果小岛',
    image: '/assets/island-fruit.png',
    isUnlocked: true,
    scale: 1.05,
    floatDelay: 0,
    position: { col: 'col-start-2', row: 'row-start-1' },
  },
  {
    id: 'animal',
    name: '动物小岛',
    image: '/assets/island-animal.png',
    isUnlocked: false,
    unlockCondition: '学习完水果小岛解锁',
    scale: 0.95,
    floatDelay: 0.5,
    position: { col: 'col-start-1', row: 'row-start-2' },
  },
  {
    id: 'transport',
    name: '交通小岛',
    image: '/assets/island-transport.png',
    isUnlocked: false,
    unlockCondition: '学习完动物小岛解锁',
    scale: 0.88,
    floatDelay: 1.0,
    position: { col: 'col-start-3', row: 'row-start-2' },
  },
  {
    id: 'home',
    name: '家的小岛',
    image: '/assets/island-home.png',
    isUnlocked: false,
    unlockCondition: '学习完交通小岛解锁',
    scale: 0.92,
    floatDelay: 1.5,
    position: { col: 'col-start-2', row: 'row-start-3' },
  },
];

export default function IslandExplorer() {
  const navigate = useNavigate();

  const handleIslandClick = (islandId: string) => {
    if (islandId === 'fruit') {
      navigate('/learn/fruit');
    }
  };

  return (
    <div className="page-enter stagger-2 w-full max-w-lg mx-auto px-4 pt-2 pb-4">
      {/* Section Title */}
      <div className="flex items-center justify-center gap-2 mb-6">
        <Sparkles size={18} className="text-yellow-400" style={{ filter: 'drop-shadow(0 0 6px rgba(255, 204, 0, 0.4))' }} />
        <h2
          className="text-white font-bold text-lg tracking-wider"
          style={{
            textShadow: '0 2px 8px rgba(0,0,0,0.5)',
            fontFamily: 'Nunito, Quicksand, sans-serif',
          }}
        >
          选择你的探险岛屿
        </h2>
        <Sparkles size={18} className="text-yellow-400" style={{ filter: 'drop-shadow(0 0 6px rgba(255, 204, 0, 0.4))' }} />
      </div>

      {/* Islands Grid - staggered layout for depth illusion */}
      <div
        className="grid grid-cols-3 gap-3"
        style={{ perspective: '800px' }}
      >
        {islands.map((island) => (
          <div
            key={island.id}
            className={`${island.position.col} ${island.position.row} flex justify-center`}
            style={{
              transformStyle: 'preserve-3d',
            }}
          >
            <IslandCard
              id={island.id}
              name={island.name}
              image={island.image}
              isUnlocked={island.isUnlocked}
              unlockCondition={island.unlockCondition}
              scale={island.scale}
              floatDelay={island.floatDelay}
              onClick={() => handleIslandClick(island.id)}
            />
          </div>
        ))}
      </div>

      {/* Hint text */}
      <p
        className="text-center mt-6 text-sm"
        style={{ color: '#A3B8CC', textShadow: '0 1px 4px rgba(0,0,0,0.5)' }}
      >
        点击已解锁的岛屿开始学习之旅
      </p>
    </div>
  );
}
