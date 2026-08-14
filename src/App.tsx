import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { TopAppBar } from './components/layout/TopAppBar';
import { BottomNavBar } from './components/layout/BottomNavBar';
import { SideNavBar } from './components/layout/SideNavBar';

import { HomeScreen } from './components/screens/HomeScreen';
import { SearchResultsScreen } from './components/screens/SearchResultsScreen';
import { CollectionsScreen } from './components/screens/CollectionsScreen';
import { TimelineScreen } from './components/screens/TimelineScreen';
import { SettingsScreen } from './components/screens/SettingsScreen';

import { VoiceSearchModal } from './components/modals/VoiceSearchModal';
import { CameraSearchModal } from './components/modals/CameraSearchModal';
import { PermissionsModal } from './components/modals/PermissionsModal';
import { ResultDetailModal } from './components/modals/ResultDetailModal';
import { OnboardingFlow } from './components/onboarding/OnboardingFlow';

const MainContent: React.FC = () => {
  const { currentScreen, showOnboarding, completeOnboarding } = useApp();

  if (showOnboarding) {
    return <OnboardingFlow onCompleteOnboarding={completeOnboarding} />;
  }

  const renderScreen = () => {
    switch (currentScreen) {
      case 'home':
        return <HomeScreen />;
      case 'search':
        return <SearchResultsScreen />;
      case 'collections':
        return <CollectionsScreen />;
      case 'timeline':
        return <TimelineScreen />;
      case 'settings':
        return <SettingsScreen />;
      default:
        return <HomeScreen />;
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa] dark:bg-[#121316] text-[#191c1d] dark:text-[#e1e3e4] flex flex-col transition-colors duration-200">
      {/* Top Header Navigation */}
      <TopAppBar />

      <div className="flex-1 flex w-full">
        {/* Desktop Side Navigation Bar */}
        <SideNavBar />

        {/* Primary Screen View Container */}
        <main className="flex-1 md:ml-60 w-full min-h-[calc(100vh-3.5rem)] flex flex-col">
          {renderScreen()}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <BottomNavBar />

      {/* Interactive Global Modals */}
      <VoiceSearchModal />
      <CameraSearchModal />
      <PermissionsModal />
      <ResultDetailModal />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}

