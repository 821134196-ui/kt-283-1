import { useRef, useEffect, useCallback, forwardRef, useImperativeHandle } from 'react';
import { Game } from '../../game/Game';
import { useGameStore } from '../../store/useGameStore';
import { useMetaStore } from '../../store/useMetaStore';
import { UpgradeOption, GameStats } from '../../game/types';

interface GameCanvasProps {
  characterId?: string;
}

export interface GameCanvasRef {
  selectUpgrade: (option: UpgradeOption) => void;
  restart: () => void;
  pause: () => void;
  resume: () => void;
}

const GameCanvas = forwardRef<GameCanvasRef, GameCanvasProps>(function GameCanvas(
  { characterId = 'survivor' },
  ref
) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<Game | null>(null);
  const animationFrameRef = useRef<number>(0);
  
  const {
    setGameTime,
    setGameOver,
    setLevelUp,
    setPlayerHp,
    setPlayerLevel,
    setPlayerGold,
    setPlayerDash,
    setGameStats,
    setUpgradeOptions,
    resetGame,
    isPaused,
    isLevelUp,
    isGameOver
  } = useGameStore();

  const { addScore, addGold, checkCharacterUnlocks } = useMetaStore();

  const handleGameOver = useCallback((stats: GameStats, time: number, level: number, gold: number) => {
    setGameOver(true);
    
    const score = Math.floor(stats.kills * 10 + time * 5 + level * 50);
    addScore(score, time, stats.kills, level, characterId);
    addGold(gold);
    checkCharacterUnlocks(stats.kills, time, level);
  }, [setGameOver, addScore, addGold, checkCharacterUnlocks, characterId]);

  const handleLevelUp = useCallback(() => {
    if (gameRef.current) {
      const options = gameRef.current.generateUpgradeOptions();
      setUpgradeOptions(options);
      setLevelUp(true);
      gameRef.current.pause();
    }
  }, [setUpgradeOptions, setLevelUp]);

  const selectUpgrade = useCallback((option: UpgradeOption) => {
    if (gameRef.current) {
      gameRef.current.selectUpgrade(option);
      
      const pendingLevelUps = gameRef.current.getPendingLevelUps();
      if (pendingLevelUps > 0) {
        const options = gameRef.current.generateUpgradeOptions();
        setUpgradeOptions(options);
      } else {
        setLevelUp(false);
        gameRef.current.resume();
      }
    }
  }, [setUpgradeOptions, setLevelUp]);

  const restart = useCallback(() => {
    resetGame();
    if (gameRef.current && canvasRef.current) {
      gameRef.current.stop();
      const newGame = new Game(canvasRef.current, {
        onGameOver: handleGameOver,
        onLevelUp: handleLevelUp
      });
      gameRef.current = newGame;
      newGame.start(characterId);
    }
  }, [resetGame, handleGameOver, handleLevelUp, characterId]);

  const pause = useCallback(() => {
    gameRef.current?.pause();
  }, []);

  const resume = useCallback(() => {
    gameRef.current?.resume();
  }, []);

  useImperativeHandle(ref, () => ({
    selectUpgrade,
    restart,
    pause,
    resume
  }), [selectUpgrade, restart, pause, resume]);

  useEffect(() => {
    if (!canvasRef.current) return;

    const game = new Game(canvasRef.current, {
      onGameOver: handleGameOver,
      onLevelUp: handleLevelUp
    });
    
    gameRef.current = game;
    game.start(characterId);

    const syncState = () => {
      if (!gameRef.current) return;
      
      const game = gameRef.current;
      const player = game.getPlayer();
      
      setGameTime(game.getGameTime());
      setPlayerHp(player.hp, player.maxHp);
      setPlayerLevel(player.level, player.exp, player.expToNext);
      setPlayerGold(player.gold);
      setPlayerDash(player.dashCooldown, player.dashCooldownMax);
      setGameStats(game.getGameStats());
      
      animationFrameRef.current = requestAnimationFrame(syncState);
    };
    
    animationFrameRef.current = requestAnimationFrame(syncState);

    return () => {
      cancelAnimationFrame(animationFrameRef.current);
      game.stop();
      gameRef.current = null;
    };
  }, [characterId, handleGameOver, handleLevelUp, setGameTime, setPlayerHp, setPlayerLevel, setPlayerGold, setPlayerDash, setGameStats]);

  useEffect(() => {
    if (!gameRef.current) return;
    
    if (isPaused && !isLevelUp && !isGameOver) {
      gameRef.current.pause();
    } else if (!isPaused && !isLevelUp && !isGameOver) {
      gameRef.current.resume();
    }
  }, [isPaused, isLevelUp, isGameOver]);

  return (
    <div className="w-full h-full relative bg-purple-950">
      <canvas
        ref={canvasRef}
        className="w-full h-full block"
      />
    </div>
  );
});

export default GameCanvas;
export { GameCanvas };
