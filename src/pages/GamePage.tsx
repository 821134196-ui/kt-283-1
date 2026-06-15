import { useRef } from 'react';
import { useGameStore } from '@/store/useGameStore';
import { useMetaStore } from '@/store/useMetaStore';
import GameCanvas, { GameCanvasRef } from '@/components/game/GameCanvas';
import HUD from '@/components/game/HUD';
import LevelUpPanel from '@/components/game/LevelUpPanel';
import GameOverPanel from '@/components/game/GameOverPanel';

export default function GamePage() {
  const gameRef = useRef<GameCanvasRef>(null);
  const { isLevelUp, isGameOver, resetGame } = useGameStore();
  const { selectedCharacter, setScreen } = useMetaStore();

  const handleRestart = () => {
    gameRef.current?.restart();
  };

  const handleBackToMenu = () => {
    resetGame();
    setScreen('menu');
  };

  const handleSelectUpgrade = (option: any) => {
    gameRef.current?.selectUpgrade(option);
  };

  return (
    <div className="w-screen h-screen overflow-hidden bg-gothic-gradient">
      <GameCanvas ref={gameRef} characterId={selectedCharacter} />
      <HUD />
      
      {isLevelUp && (
        <LevelUpPanel onSelect={handleSelectUpgrade} />
      )}
      
      {isGameOver && (
        <GameOverPanel 
          onRestart={handleRestart}
          onBackToMenu={handleBackToMenu}
        />
      )}
    </div>
  );
}
