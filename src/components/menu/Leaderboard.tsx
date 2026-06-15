import { useMetaStore } from '@/store/useMetaStore';
import { getCharacterConfig } from '@/game/config/characters';
import Button from '@/components/ui/Button';
import { cn } from '@/lib/utils';

const Leaderboard = () => {
  const { saveData, setScreen } = useMetaStore();

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getRankStyles = (rank: number) => {
    switch (rank) {
      case 1:
        return 'bg-gradient-to-r from-yellow-500/20 to-gold-500/10 border-yellow-500/50';
      case 2:
        return 'bg-gradient-to-r from-gray-400/20 to-gray-300/10 border-gray-400/50';
      case 3:
        return 'bg-gradient-to-r from-amber-600/20 to-amber-500/10 border-amber-600/50';
      default:
        return 'bg-gothic-800/50 border-gothic-600/50';
    }
  };

  const getRankBadge = (rank: number) => {
    switch (rank) {
      case 1:
        return (
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-yellow-400 to-gold-600 flex items-center justify-center shadow-lg">
            <span className="text-2xl">👑</span>
          </div>
        );
      case 2:
        return (
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-300 to-gray-500 flex items-center justify-center">
            <span className="text-xl font-bold text-gray-800">2</span>
          </div>
        );
      case 3:
        return (
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center">
            <span className="text-xl font-bold text-white">3</span>
          </div>
        );
      default:
        return (
          <div className="w-8 h-8 rounded-full bg-gothic-700 flex items-center justify-center">
            <span className="text-sm font-medium text-gray-400">{rank}</span>
          </div>
        );
    }
  };

  const getCharacterName = (charId: string) => {
    const char = getCharacterConfig(charId);
    return char?.name || charId;
  };

  const getCharacterColor = (charId: string) => {
    const char = getCharacterConfig(charId);
    return char?.color || '#8b5cf6';
  };

  return (
    <div className="min-h-screen bg-gothic-gradient flex flex-col p-6 md:p-8">
      <div className="max-w-4xl mx-auto w-full flex-1 flex flex-col">
        <div className="flex items-center justify-between mb-8">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setScreen('menu')}
            className="flex items-center gap-2"
          >
            ← 返回
          </Button>
          <h2 className="font-gothic text-3xl md:text-4xl font-bold text-neon-500 text-shadow-neon-green">
            🏆 排行榜
          </h2>
          <div className="w-20" />
        </div>

        <div className="flex-1">
          {saveData.leaderboard.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <span className="text-6xl mb-4">🎮</span>
              <h3 className="text-2xl font-bold text-white mb-2">暂无记录</h3>
              <p className="text-gray-400 mb-6">
                开始游戏，创造你的第一个记录！
              </p>
              <Button
                variant="primary"
                size="lg"
                onClick={() => setScreen('game')}
                isGlowing
              >
                开始游戏
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {saveData.leaderboard.map((entry) => (
                <div
                  key={entry.rank}
                  className={cn(
                    'relative rounded-xl border-2 p-4 flex items-center gap-4 transition-all duration-300',
                    'hover:scale-[1.02] hover:shadow-lg',
                    getRankStyles(entry.rank)
                  )}
                >
                  <div className="flex-shrink-0">
                    {getRankBadge(entry.rank)}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1">
                      <span
                        className="w-6 h-6 rounded-full flex-shrink-0"
                        style={{
                          backgroundColor: getCharacterColor(entry.character),
                          boxShadow: `0 0 10px ${getCharacterColor(entry.character)}80`,
                        }}
                      />
                      <span className="font-gothic font-bold text-white text-lg truncate">
                        {getCharacterName(entry.character)}
                      </span>
                      <span className="text-gothic-400 text-sm">
                        Lv.{entry.level}
                      </span>
                    </div>
                    <div className="flex gap-4 text-sm">
                      <span className="text-gray-400">
                        ⏱️ {formatTime(entry.time)}
                      </span>
                      <span className="text-gray-400">
                        💀 {entry.kills} 击杀
                      </span>
                      <span className="text-gray-500 text-xs">
                        {entry.date}
                      </span>
                    </div>
                  </div>

                  <div className="flex-shrink-0 text-right">
                    <p className={cn(
                      'font-gothic font-black text-2xl',
                      entry.rank === 1 && 'text-gold-500',
                      entry.rank === 2 && 'text-gray-300',
                      entry.rank === 3 && 'text-amber-500',
                      entry.rank > 3 && 'text-neon-500'
                    )}>
                      {entry.score.toLocaleString()}
                    </p>
                    <p className="text-xs text-gray-500">分数</p>
                  </div>

                  {entry.rank <= 3 && (
                    <div
                      className="absolute -left-1 top-1/2 -translate-y-1/2 w-2 h-8 rounded-full"
                      style={{
                        backgroundColor: entry.rank === 1 ? '#ffd700' : entry.rank === 2 ? '#9ca3af' : '#d97706',
                        boxShadow: `0 0 10px ${entry.rank === 1 ? '#ffd700' : entry.rank === 2 ? '#9ca3af' : '#d97706'}`,
                      }}
                    />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {saveData.leaderboard.length > 0 && (
          <div className="mt-8 flex justify-center">
            <Button
              variant="secondary"
              size="lg"
              onClick={() => setScreen('menu')}
            >
              返回菜单
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Leaderboard;
