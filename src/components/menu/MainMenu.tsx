import { useEffect } from 'react';
import { useMetaStore } from '@/store/useMetaStore';
import Button from '@/components/ui/Button';
import ParticleBackground from './ParticleBackground';

const MainMenu = () => {
  const { saveData, setScreen, loadSave } = useMetaStore();

  useEffect(() => {
    loadSave();
  }, [loadSave]);

  const menuItems = [
    { label: '开始游戏', action: () => setScreen('game'), variant: 'primary' as const, isGlowing: true },
    { label: '天赋树', action: () => setScreen('talent'), variant: 'secondary' as const },
    { label: '角色选择', action: () => setScreen('character_select'), variant: 'secondary' as const },
    { label: '排行榜', action: () => setScreen('leaderboard'), variant: 'secondary' as const },
  ];

  return (
    <div className="relative min-h-screen bg-gothic-gradient flex flex-col items-center justify-center overflow-hidden">
      <ParticleBackground />
      
      <div className="relative z-10 flex flex-col items-center gap-12 px-4">
        <div className="text-center">
          <h1 className="font-gothic text-6xl md:text-8xl font-black text-neon-500 text-shadow-neon-green tracking-wider animate-float">
            暗夜幸存者
          </h1>
          <p className="mt-4 text-gothic-300 text-xl tracking-widest">
            NIGHT SURVIVORS
          </p>
          <div className="mt-2 h-1 w-32 mx-auto bg-gradient-to-r from-transparent via-blood-500 to-transparent" />
        </div>

        <div className="flex flex-col gap-4 w-full max-w-xs">
          {menuItems.map((item, index) => (
            <Button
              key={index}
              variant={item.variant}
              size="lg"
              isGlowing={item.isGlowing}
              onClick={item.action}
              className="w-full font-gothic tracking-wider text-lg"
            >
              {item.label}
            </Button>
          ))}
        </div>

        <div className="flex gap-8 mt-4">
          <div className="flex items-center gap-2 bg-gothic-800/80 px-4 py-2 rounded-lg border border-gothic-600">
            <span className="text-2xl">💰</span>
            <div>
              <p className="text-xs text-gray-400">金币</p>
              <p className="text-gold-500 font-bold text-lg">{saveData.gold.toLocaleString()}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-gothic-800/80 px-4 py-2 rounded-lg border border-gothic-600">
            <span className="text-2xl">🏆</span>
            <div>
              <p className="text-xs text-gray-400">最高分</p>
              <p className="text-neon-500 font-bold text-lg">{saveData.highScore.toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className="text-gothic-400 text-sm mt-8">
          累计击杀: {saveData.totalKills.toLocaleString()} | 总游戏时长: {Math.floor(saveData.totalPlayTime / 60)}分钟
        </div>
      </div>

      <div className="absolute bottom-4 left-0 right-0 text-center text-gothic-500 text-xs">
        v1.0.0 | 按 ESC 暂停游戏
      </div>
    </div>
  );
};

export default MainMenu;
