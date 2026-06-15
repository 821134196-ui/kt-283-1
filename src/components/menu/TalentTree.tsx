import { useState } from 'react';
import { useMetaStore } from '@/store/useMetaStore';
import { TALENT_TREE, getTalentCost } from '@/game/config/talents';
import { TalentNodeConfig } from '@/game/types';
import Button from '@/components/ui/Button';
import { cn } from '@/lib/utils';

const TalentTree = () => {
  const { saveData, setScreen, unlockTalent, getTalentLevel, canUnlockTalentNode } = useMetaStore();
  const [selectedTalent, setSelectedTalent] = useState<TalentNodeConfig | null>(null);
  const [hoveredTalent, setHoveredTalent] = useState<string | null>(null);

  const gridCols = Math.max(...TALENT_TREE.map((t) => t.position.x)) + 1;
  const gridRows = Math.max(...TALENT_TREE.map((t) => t.position.y)) + 1;

  const handleUnlock = (talentId: string) => {
    unlockTalent(talentId);
    const node = TALENT_TREE.find((t) => t.id === talentId);
    if (node) {
      setSelectedTalent(node);
    }
  };

  const getNodeState = (node: TalentNodeConfig) => {
    const level = getTalentLevel(node.id);
    const canUnlock = canUnlockTalentNode(node);
    const isMaxed = level >= node.maxLevel;

    if (isMaxed) return 'maxed';
    if (canUnlock) return 'unlockable';
    if (level > 0) return 'unlocked';
    return 'locked';
  };

  const stateStyles: Record<string, string> = {
    maxed: 'border-neon-500 bg-neon-500/20 shadow-neon-green',
    unlockable: 'border-gold-500 bg-gold-500/10 hover:border-gold-400 cursor-pointer animate-pulse-slow',
    unlocked: 'border-gothic-400 bg-gothic-700/80',
    locked: 'border-gothic-600 bg-gothic-800/50 opacity-50',
  };

  return (
    <div className="min-h-screen bg-gothic-gradient flex flex-col p-6 md:p-8">
      <div className="max-w-6xl mx-auto w-full flex-1 flex flex-col">
        <div className="flex items-center justify-between mb-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setScreen('menu')}
            className="flex items-center gap-2"
          >
            ← 返回
          </Button>
          <h2 className="font-gothic text-3xl md:text-4xl font-bold text-neon-500 text-shadow-neon-green">
            天赋树
          </h2>
          <div className="flex items-center gap-2 bg-gothic-800/80 px-4 py-2 rounded-lg border border-gothic-600">
            <span className="text-2xl">💰</span>
            <span className="text-gold-500 font-bold text-lg">{saveData.gold.toLocaleString()}</span>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 flex-1">
          <div className="flex-1 bg-gothic-900/50 rounded-xl border border-gothic-700 p-6 overflow-auto">
            <div
              className="grid gap-4 mx-auto"
              style={{
                gridTemplateColumns: `repeat(${gridCols}, minmax(120px, 1fr))`,
                gridTemplateRows: `repeat(${gridRows}, auto)`,
                maxWidth: `${gridCols * 140}px`,
              }}
            >
              {TALENT_TREE.map((node) => {
                const state = getNodeState(node);
                const level = getTalentLevel(node.id);
                const cost = getTalentCost(node, level);
                const isSelected = selectedTalent?.id === node.id;
                const isHovered = hoveredTalent === node.id;

                return (
                  <div
                    key={node.id}
                    style={{
                      gridColumn: node.position.x + 1,
                      gridRow: node.position.y + 1,
                    }}
                    className={cn(
                      'relative rounded-xl p-4 border-2 transition-all duration-300',
                      stateStyles[state],
                      isSelected && 'ring-2 ring-neon-500 ring-offset-2 ring-offset-gothic-900',
                      isHovered && state !== 'locked' && 'scale-105'
                    )}
                    onClick={() => {
                      if (state !== 'locked') {
                        setSelectedTalent(node);
                        if (state === 'unlockable') {
                          handleUnlock(node.id);
                        }
                      }
                    }}
                    onMouseEnter={() => setHoveredTalent(node.id)}
                    onMouseLeave={() => setHoveredTalent(null)}
                  >
                    <div className="text-center">
                      <div className="text-3xl mb-2">
                        {state === 'maxed' ? '⭐' : state === 'unlockable' ? '✨' : state === 'unlocked' ? '🔓' : '🔒'}
                      </div>
                      <h4 className="font-gothic font-bold text-sm text-white mb-1">
                        {node.name}
                      </h4>
                      <div className="flex justify-center gap-1 mb-2">
                        {Array.from({ length: node.maxLevel }).map((_, i) => (
                          <div
                            key={i}
                            className={cn(
                              'w-3 h-3 rounded-full transition-all',
                              i < level ? 'bg-neon-500 shadow-neon-green' : 'bg-gothic-600'
                            )}
                          />
                        ))}
                      </div>
                      <p className="text-xs text-gray-400">
                        Lv.{level}/{node.maxLevel}
                      </p>
                      {state === 'unlockable' && (
                        <p className="text-xs text-gold-500 mt-1 font-medium">
                          💰 {cost}
                        </p>
                      )}
                    </div>

                    {state === 'unlockable' && (
                      <div className="absolute -top-1 -right-1 w-3 h-3 bg-gold-500 rounded-full animate-ping" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="w-full lg:w-80 bg-gothic-900/50 rounded-xl border border-gothic-700 p-6">
            <h3 className="font-gothic text-xl font-bold text-neon-500 mb-4">
              天赋详情
            </h3>

            {selectedTalent ? (
              <div className="space-y-4">
                <div>
                  <h4 className="font-gothic text-lg font-bold text-white mb-1">
                    {selectedTalent.name}
                  </h4>
                  <p className="text-gray-400 text-sm">{selectedTalent.description}</p>
                </div>

                <div className="bg-gothic-800/50 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-400 text-sm">当前等级</span>
                    <span className="text-neon-500 font-bold">
                      {getTalentLevel(selectedTalent.id)} / {selectedTalent.maxLevel}
                    </span>
                  </div>

                  {selectedTalent.stat && selectedTalent.valuePerLevel && (
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400 text-sm">效果</span>
                      <span className="text-white">
                        +{selectedTalent.valuePerLevel * getTalentLevel(selectedTalent.id)}
                        {selectedTalent.valueType === 'percent' ? '%' : ''} {selectedTalent.stat}
                      </span>
                    </div>
                  )}
                </div>

                {getTalentLevel(selectedTalent.id) < selectedTalent.maxLevel && (
                  <>
                    <div className="bg-gothic-800/50 rounded-lg p-4">
                      <p className="text-gray-400 text-sm mb-2">下一级效果</p>
                      {selectedTalent.stat && selectedTalent.valuePerLevel && (
                        <p className="text-neon-400 font-medium">
                          +{selectedTalent.valuePerLevel * (getTalentLevel(selectedTalent.id) + 1)}
                          {selectedTalent.valueType === 'percent' ? '%' : ''} {selectedTalent.stat}
                        </p>
                      )}
                    </div>

                    <Button
                      variant="primary"
                      size="lg"
                      className="w-full"
                      disabled={!canUnlockTalentNode(selectedTalent)}
                      onClick={() => handleUnlock(selectedTalent.id)}
                    >
                      {canUnlockTalentNode(selectedTalent)
                        ? `升级 (💰 ${getTalentCost(selectedTalent, getTalentLevel(selectedTalent.id))})`
                        : getTalentLevel(selectedTalent.id) >= selectedTalent.maxLevel
                        ? '已满级'
                        : '无法解锁'}
                    </Button>
                  </>
                )}

                {getTalentLevel(selectedTalent.id) >= selectedTalent.maxLevel && (
                  <div className="text-center py-4">
                    <span className="text-3xl">⭐</span>
                    <p className="text-neon-500 font-bold mt-2">已达最高等级</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <span className="text-4xl block mb-3">✨</span>
                <p>选择一个天赋节点查看详情</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TalentTree;
