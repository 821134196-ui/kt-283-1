import { useMetaStore } from '@/store/useMetaStore';
import { getAllCharacters } from '@/game/config/characters';
import { CharacterConfig } from '@/game/types';
import Button from '@/components/ui/Button';
import { cn } from '@/lib/utils';

const CharacterSelect = () => {
  const { setScreen, selectedCharacter, setSelectedCharacter, isCharacterUnlocked } = useMetaStore();
  const characters = getAllCharacters();

  const handleSelect = (char: CharacterConfig) => {
    if (isCharacterUnlocked(char.id)) {
      setSelectedCharacter(char.id);
    }
  };

  const statLabels: Record<string, string> = {
    maxHp: '生命值',
    moveSpeed: '移动速度',
    damage: '伤害',
    attackSpeed: '攻击速度',
  };

  const statValues: Record<string, number> = {
    maxHp: 100,
    moveSpeed: 120,
    damage: 1,
    attackSpeed: 1,
  };

  return (
    <div className="min-h-screen bg-gothic-gradient flex flex-col p-6 md:p-8">
      <div className="max-w-6xl mx-auto w-full flex-1 flex flex-col">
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
            角色选择
          </h2>
          <div className="w-20" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 flex-1">
          {characters.map((char) => {
            const unlocked = isCharacterUnlocked(char.id);
            const isSelected = selectedCharacter === char.id;

            return (
              <div
                key={char.id}
                onClick={() => handleSelect(char)}
                className={cn(
                  'relative rounded-xl overflow-hidden cursor-pointer transition-all duration-300 transform',
                  'border-2 bg-gothic-800/60 backdrop-blur-sm',
                  isSelected
                    ? 'border-neon-500 shadow-neon-green scale-105'
                    : unlocked
                    ? 'border-gothic-600 hover:border-gothic-400 hover:scale-102'
                    : 'border-gothic-700 opacity-60 cursor-not-allowed'
                )}
              >
                <div
                  className="h-40 flex items-center justify-center relative overflow-hidden"
                  style={{ backgroundColor: char.color + '20' }}
                >
                  <div
                    className="w-24 h-24 rounded-full flex items-center justify-center text-5xl font-bold"
                    style={{
                      backgroundColor: char.color,
                      boxShadow: `0 0 30px ${char.color}80`,
                    }}
                  >
                    {char.name.charAt(0)}
                  </div>
                  
                  {!unlocked && (
                    <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center">
                      <span className="text-4xl mb-2">🔒</span>
                      <p className="text-gray-400 text-sm text-center px-4">
                        {char.unlockCondition || '未解锁'}
                      </p>
                    </div>
                  )}

                  {isSelected && (
                    <div className="absolute top-3 right-3 bg-neon-500 text-gothic-950 rounded-full w-8 h-8 flex items-center justify-center font-bold">
                      ✓
                    </div>
                  )}
                </div>

                <div className="p-4">
                  <h3 className="font-gothic text-xl font-bold text-white mb-1">
                    {char.name}
                  </h3>
                  <p className="text-gothic-300 text-sm mb-4">{char.description}</p>

                  <div className="space-y-2">
                    {Object.entries(statLabels).map(([key, label]) => {
                      const value = char[key as keyof CharacterConfig] as number;
                      const baseValue = statValues[key];
                      const percentage = (value / baseValue) * 100;
                      const isHigher = value > baseValue;
                      const isLower = value < baseValue;

                      return (
                        <div key={key} className="flex items-center gap-2">
                          <span className="text-xs text-gray-400 w-16">{label}</span>
                          <div className="flex-1 h-2 bg-gothic-700 rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all"
                              style={{
                                width: `${Math.min(percentage, 150)}%`,
                                backgroundColor: isHigher ? '#39ff14' : isLower ? '#dc143c' : '#8b5cf6',
                              }}
                            />
                          </div>
                          <span
                            className={cn(
                              'text-xs font-medium w-12 text-right',
                              isHigher ? 'text-neon-500' : isLower ? 'text-blood-500' : 'text-white'
                            )}
                          >
                            {typeof value === 'number' && key !== 'moveSpeed'
                              ? `+${((value - 1) * 100).toFixed(0)}%`
                              : value}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-8 flex justify-center gap-4">
          <Button
            variant="secondary"
            size="lg"
            onClick={() => setScreen('menu')}
          >
            返回
          </Button>
          <Button
            variant="primary"
            size="lg"
            onClick={() => setScreen('game')}
            isGlowing
            disabled={!isCharacterUnlocked(selectedCharacter)}
          >
            开始游戏
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CharacterSelect;
