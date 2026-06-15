import { useGameStore } from '../../store/useGameStore';
import { UpgradeOption } from '../../game/types';
import { WEAPONS, EVOLVED_WEAPONS } from '../../game/config/weapons';
import { PASSIVES } from '../../game/config/passives';

interface LevelUpPanelProps {
  onSelect: (option: UpgradeOption) => void;
}

export default function LevelUpPanel({ onSelect }: LevelUpPanelProps) {
  const { upgradeOptions, playerLevel } = useGameStore();

  const getOptionIcon = (option: UpgradeOption): string => {
    if (option.type === 'weapon') {
      const weapon = WEAPONS[option.configId] || EVOLVED_WEAPONS[option.configId];
      if (weapon) {
        switch (weapon.type) {
          case 'projectile': return '🗡️';
          case 'melee': return '⚔️';
          case 'aoe': return '🔥';
          case 'lightning': return '⚡';
          case 'orbital': return '🌀';
          default: return '🔫';
        }
      }
      return '🔫';
    } else {
      const passive = PASSIVES[option.configId];
      if (passive) {
        return passive.icon;
      }
      return '📜';
    }
  };

  const getOptionColor = (option: UpgradeOption): string => {
    if (option.isEvolution) return 'from-amber-500 to-yellow-400';
    if (option.type === 'weapon') {
      const weapon = WEAPONS[option.configId] || EVOLVED_WEAPONS[option.configId];
      if (weapon?.id === 'knife' || weapon?.id === 'thousand_edges') return 'from-gray-400 to-gray-200';
      if (weapon?.id === 'wand' || weapon?.id === 'holy_wand') return 'from-purple-500 to-purple-300';
      if (weapon?.id === 'whip' || weapon?.id === 'bloody_whip') return 'from-red-700 to-red-500';
      if (weapon?.id === 'lightning' || weapon?.id === 'thunder_god') return 'from-yellow-500 to-amber-300';
      if (weapon?.id === 'fireball' || weapon?.id === 'hellfire') return 'from-orange-600 to-red-500';
      if (weapon?.id === 'orbiting_blades' || weapon?.id === 'blade_storm') return 'from-blue-500 to-cyan-300';
    }
    return 'from-emerald-500 to-emerald-300';
  };

  const getTypeLabel = (option: UpgradeOption): string => {
    if (option.isEvolution) return '进化';
    if (option.isNew) return '新获得';
    if (option.type === 'weapon') return '武器升级';
    return '被动升级';
  };

  const getTypeBadgeStyle = (option: UpgradeOption): string => {
    if (option.isEvolution) return 'bg-gradient-to-r from-amber-600 to-yellow-500 text-white';
    if (option.isNew) return 'bg-gradient-to-r from-emerald-600 to-emerald-400 text-white';
    if (option.type === 'weapon') return 'bg-purple-700/80 text-purple-200';
    return 'bg-blue-700/80 text-blue-200';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="relative max-w-4xl w-full mx-4">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-700 border-2 border-emerald-400 flex items-center justify-center shadow-lg shadow-emerald-500/50">
              <span className="text-xl font-bold text-white">{playerLevel}</span>
            </div>
            <h2 className="text-3xl font-bold text-emerald-400" style={{ textShadow: '0 0 20px rgba(52, 211, 153, 0.5)' }}>
              等级提升!
            </h2>
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-700 border-2 border-emerald-400 flex items-center justify-center shadow-lg shadow-emerald-500/50">
              <span className="text-xl font-bold text-white">{playerLevel}</span>
            </div>
          </div>
          <p className="text-purple-300 text-lg">选择一项升级</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {upgradeOptions.map((option, index) => (
            <button
              key={`${option.configId}-${option.type}-${index}`}
              onClick={() => onSelect(option)}
              className={`
                group relative bg-purple-950/90 backdrop-blur-sm border-2 rounded-xl p-6 
                transition-all duration-300 ease-out transform
                hover:scale-105 hover:-translate-y-2
                focus:outline-none focus:ring-4 focus:ring-purple-500/50
                ${option.isEvolution 
                  ? 'border-amber-500/80 shadow-lg shadow-amber-500/30 hover:shadow-amber-500/50' 
                  : 'border-purple-700/50 hover:border-purple-500/80 shadow-lg shadow-purple-900/50 hover:shadow-purple-700/50'
                }
              `}
            >
              {option.isEvolution && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <div className="bg-gradient-to-r from-amber-500 to-yellow-400 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg animate-pulse">
                    ✨ 进化
                  </div>
                </div>
              )}

              <div className="text-center mb-4">
                <div className={`
                  w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br ${getOptionColor(option)} 
                  flex items-center justify-center mb-3 shadow-lg
                  group-hover:shadow-xl transition-shadow duration-300
                  ${option.isEvolution ? 'ring-4 ring-amber-400/50 ring-offset-2 ring-offset-purple-950' : ''}
                `}
                style={option.isEvolution ? { boxShadow: '0 0 30px rgba(251, 191, 36, 0.5)' } : {}}
                >
                  <span className="text-4xl">{getOptionIcon(option)}</span>
                </div>

                <div className={`inline-block text-xs font-medium px-2 py-1 rounded-md mb-2 ${getTypeBadgeStyle(option)}`}>
                  {getTypeLabel(option)}
                </div>

                <h3 className={`text-xl font-bold mb-1 ${option.isEvolution ? 'text-amber-400' : 'text-white'}`}>
                  {option.name}
                </h3>

                <div className="text-purple-400 text-sm">
                  {option.type === 'weapon' ? '武器' : '被动'} 
                  {!option.isNew && ` Lv.${option.level}`}
                </div>
              </div>

              <div className="text-center">
                <p className="text-purple-300 text-sm leading-relaxed">
                  {option.description}
                </p>
              </div>

              <div className="absolute inset-0 rounded-xl bg-gradient-to-t from-purple-600/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            </button>
          ))}
        </div>

        <div className="text-center mt-8">
          <p className="text-purple-400 text-sm">
            点击选择一项升级
          </p>
        </div>
      </div>
    </div>
  );
}
