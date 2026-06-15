import { useGameStore } from '../../store/useGameStore';
import { useMetaStore } from '../../store/useMetaStore';

interface GameOverPanelProps {
  onRestart: () => void;
  onBackToMenu: () => void;
}

export default function GameOverPanel({ onRestart, onBackToMenu }: GameOverPanelProps) {
  const { gameTime, playerLevel, playerGold, gameStats } = useGameStore();
  const { saveData } = useMetaStore();

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const score = Math.floor(gameStats.kills * 10 + gameTime * 5 + playerLevel * 50);
  const isNewHighScore = score > saveData.highScore;

  const stats = [
    { label: '存活时间', value: formatTime(gameTime), icon: '⏱️', color: 'text-emerald-400' },
    { label: '击杀数', value: gameStats.kills.toString(), icon: '💀', color: 'text-red-400' },
    { label: '最终等级', value: `Lv.${playerLevel}`, icon: '⭐', color: 'text-amber-400' },
    { label: '获得金币', value: playerGold.toString(), icon: '💰', color: 'text-yellow-400' },
    { label: '造成伤害', value: Math.floor(gameStats.damageDealt).toString(), icon: '⚔️', color: 'text-orange-400' },
    { label: '承受伤害', value: Math.floor(gameStats.damageTaken).toString(), icon: '🛡️', color: 'text-blue-400' }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="relative max-w-md w-full mx-4">
        <div className="bg-purple-950/95 backdrop-blur-md border-2 border-red-700/50 rounded-2xl shadow-2xl shadow-red-900/30 overflow-hidden">
          <div className="bg-gradient-to-b from-red-900/50 to-transparent p-8 text-center">
            <h2 className="text-4xl font-bold text-red-500 mb-2" style={{ textShadow: '0 0 20px rgba(239, 68, 68, 0.5)' }}>
              游戏结束
            </h2>
            <p className="text-purple-300">你倒下了...</p>
          </div>

          {isNewHighScore && (
            <div className="mx-6 -mt-4 mb-4">
              <div className="bg-gradient-to-r from-amber-600 to-yellow-500 rounded-lg p-3 text-center shadow-lg animate-pulse">
                <span className="text-white font-bold text-lg">🏆 新纪录!</span>
              </div>
            </div>
          )}

          <div className="px-6 pb-4">
            <div className="bg-purple-900/50 rounded-xl p-4 mb-4 border border-purple-700/30">
              <div className="text-center">
                <div className="text-purple-400 text-sm mb-1">最终得分</div>
                <div className="text-4xl font-bold text-white" style={{ textShadow: '0 0 15px rgba(255, 255, 255, 0.3)' }}>
                  {score.toLocaleString()}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-6">
              {stats.map((stat, index) => (
                <div 
                  key={index}
                  className="bg-purple-900/30 rounded-lg p-3 border border-purple-700/30"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-lg">{stat.icon}</span>
                    <span className="text-purple-400 text-xs">{stat.label}</span>
                  </div>
                  <div className={`text-xl font-bold ${stat.color} font-mono`}>
                    {stat.value}
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-3">
              <button
                onClick={onRestart}
                className="w-full py-4 px-6 bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white font-bold rounded-xl transition-all duration-300 transform hover:scale-[1.02] shadow-lg shadow-emerald-900/50 hover:shadow-emerald-500/30"
              >
                🔄 再来一局
              </button>
              
              <button
                onClick={onBackToMenu}
                className="w-full py-3 px-6 bg-purple-800/50 hover:bg-purple-700/50 text-purple-200 font-medium rounded-xl transition-all duration-300 border border-purple-600/30 hover:border-purple-500/50"
              >
                🏠 返回主菜单
              </button>
            </div>
          </div>

          <div className="bg-purple-900/30 border-t border-purple-700/30 px-6 py-4">
            <div className="text-center text-purple-400 text-sm">
              <span>历史最高: </span>
              <span className="text-amber-400 font-bold">
                {Math.max(score, saveData.highScore).toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
