import { useMetaStore } from '@/store/useMetaStore';
import MainMenu from '@/components/menu/MainMenu';
import CharacterSelect from '@/components/menu/CharacterSelect';
import TalentTree from '@/components/menu/TalentTree';
import Leaderboard from '@/components/menu/Leaderboard';
import GamePage from './GamePage';
import { useEffect } from 'react';

export default function Home() {
  const { currentScreen, loadSave } = useMetaStore();

  useEffect(() => {
    loadSave();
  }, [loadSave]);

  const renderScreen = () => {
    switch (currentScreen) {
      case 'menu':
        return <MainMenu />;
      case 'character_select':
        return <CharacterSelect />;
      case 'talent':
        return <TalentTree />;
      case 'leaderboard':
        return <Leaderboard />;
      case 'game':
        return <GamePage />;
      default:
        return <MainMenu />;
    }
  };

  return <>{renderScreen()}</>;
}
