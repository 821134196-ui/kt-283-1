import { useGameStore } from '../../store/useGameStore';

export default function HUD() {
  const {
    gameTime,
    playerHp,
    playerMaxHp,
    playerLevel,
    playerExp,
    playerExpToNext,
    playerGold,
    playerDashCooldown,
    playerDashCooldownMax,
    gameStats
  } = useGameStore();

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const hpPercent = Math.max(0, (playerHp / playerMaxHp) * 100);
  const expPercent = Math.max(0, (playerExp / playerExpToNext) * 100);
  const dashPercent = Math.max(0, ((playerDashCooldownMax - playerDashCooldown) / playerDashCooldownMax) * 100);

  const currentWave = Math.floor(gameTime / 30) + 1;

  return (
    <div className="fixed inset-0 pointer-events-none z-10">
      <div className="absolute top-4 left-4 right-4 flex justify-between items-start">
        <div className="flex flex-col gap-2">
          <div className="bg-purple-950/80 backdrop-blur-sm border border-purple-700/50 rounded-lg px-4 py-2 shadow-lg shadow-purple-900/50">
            <div className="text-purple-300 text-xs font-medium tracking-wider">存活时间</div>
            <div className="text-2xl font-bold text-emerald-400 font-mono" style={{ textShadow: '0 0 10px rgba(52, 211, 153, 0.5)' }}>
              {formatTime(gameTime)}
            </div>
          </div>
          
          <div className="bg-purple-950/80 backdrop-blur-sm border border-purple-700/50 rounded-lg px-4 py-2 shadow-lg shadow-purple-900/50">
            <div className="text-purple-300 text-xs font-medium tracking-wider">波次</div>
            <div className="text-xl font-bold text-amber-400">
              第 {currentWave} 波
            </div>
          </div>
        </div>

        <div className="flex flex-col items-end gap-2">
          <div className="bg-purple-950/80 backdrop-blur-sm border border-purple-700/50 rounded-lg px-4 py-2 shadow-lg shadow-purple-900/50 flex items-center gap-2">
            <span className="text-yellow-400 text-xl">💰</span>
            <span className="text-xl font-bold text-yellow-400 font-mono">
              {playerGold}
            </span>
          </div>

          <div className="bg-purple-950/80 backdrop-blur-sm border border-purple-700/50 rounded-lg px-4 py-2 shadow-lg shadow-purple-900/50">
            <div className="text-purple-300 text-xs font-medium tracking-wider">击杀数</div>
            <div className="text-xl font-bold text-red-400 font-mono">
              {gameStats.kills}
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-4 left-4 right-4">
        <div className="bg-purple-950/80 backdrop-blur-sm border border-purple-700/50 rounded-xl p-4 shadow-lg shadow-purple-900/50">
          <div className="flex items-center gap-4 mb-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-600 to-purple-900 border-2 border-emerald-400 flex items-center justify-center shadow-lg shadow-emerald-500/30">
              <span className="text-lg font-bold text-white">{playerLevel}</span>
            </div>

            <div className="flex-1">
              <div className="flex justify-between mb-1">
                <span className="text-purple-300 text-xs font-medium">生命值</span>
                <span className="text-red-400 text-xs font-mono">
                  {Math.ceil(playerHp)} / {playerMaxHp}
                </span>
              </div>
              <div className="h-4 bg-purple-900/80 rounded-full overflow-hidden border border-purple-700/50">
                <div
                  className="h-full bg-gradient-to-r from-red-600 to-red-400 transition-all duration-200 ease-out"
                  style={{
                    width: `${hpPercent}%`,
                    boxShadow: hpPercent > 30 ? '0 0 10px rgba(239, 68, 68, 0.5)' : '0 0 15px rgba(239, 68, 68, 0.8)'
                  }}
                />
              </div>
            </div>
          </div>

          <div className="mb-3">
            <div className="flex justify-between mb-1">
              <span className="text-purple-300 text-xs font-medium">经验值</span>
              <span className="text-emerald-400 text-xs font-mono">
                {Math.floor(playerExp)} / {playerExpToNext}
              </span>
            </div>
            <div className="h-2 bg-purple-900/80 rounded-full overflow-hidden border border-purple-700/50">
              <div
                className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 transition-all duration-300 ease-out"
                style={{
                  width: `${expPercent}%`,
                  boxShadow: '0 0 8px rgba(52, 211, 153, 0.5)'
                }}
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex gap-2">
              <div className="relative w-12 h-12 rounded-lg bg-purple-900/80 border border-purple-600/50 flex items-center justify-center overflow-hidden">
                <span className="text-2xl">🗡️</span>
                <div className="absolute bottom-0 left-0 right-0 bg-purple-950/80 text-center">
                  <span className="text-[10px] text-purple-300">1</span>
                </div>
              </div>
              <div className="relative w-12 h-12 rounded-lg bg-purple-900/50 border border-purple-700/30 flex items-center justify-center opacity-50">
                <span className="text-2xl">🔒</span>
              </div>
              <div className="relative w-12 h-12 rounded-lg bg-purple-900/50 border border-purple-700/30 flex items-center justify-center opacity-50">
                <span className="text-2xl">🔒</span>
              </div>
            </div>

            <div className="flex flex-col items-end">
              <span className="text-purple-300 text-xs font-medium mb-1">冲刺</span>
              <div className="w-20 h-3 bg-purple-900/80 rounded-full overflow-hidden border border-purple-700/50">
                <div
                  className="h-full bg-gradient-to-r from-cyan-600 to-cyan-400 transition-all duration-100"
                  style={{
                    width: `${dashPercent}%`,
                    boxShadow: dashPercent >= 100 ? '0 0 10px rgba(34, 211, 238, 0.8)' : 'none'
                  }}
                />
              </div>
              {playerDashCooldown > 0 && (
                <span className="text-cyan-400 text-xs font-mono mt-1">
                  {playerDashCooldown.toFixed(1)}s
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
