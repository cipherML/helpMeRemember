import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { 
  SearchResultItem, 
  CategoryType, 
  CollectionType, 
  AISynthesis, 
  ConnectedApp, 
  AppPermission 
} from '../types';
import { 
  MOCK_RECENT_SEARCHES, 
  MOCK_CONNECTED_APPS, 
  MOCK_PERMISSIONS 
} from '../models/mockData';
import { searchRepository } from '../services/SearchRepository';
import { aiSynthesisService } from '../services/AISynthesisService';
import { authenticationService } from '../services/AuthenticationService';
import { UserProfile } from '../services/SessionManager';

export type ScreenType = 'home' | 'search' | 'collections' | 'timeline' | 'settings';

interface AppContextType {
  currentScreen: ScreenType;
  searchQuery: string;
  activeCategoryFilter: CategoryType;
  activeCollectionFilter: CollectionType | null;
  searchResults: SearchResultItem[];
  aiSynthesis: AISynthesis | null;
  isSearching: boolean;
  themeMode: 'light' | 'dark';
  recentSearches: string[];
  connectedApps: ConnectedApp[];
  permissions: AppPermission[];
  selectedResultItem: SearchResultItem | null;
  isVoiceModalOpen: boolean;
  isCameraModalOpen: boolean;
  isPermissionsModalOpen: boolean;
  
  // Auth & Onboarding State
  userProfile: UserProfile | null;
  isAuthenticated: boolean;
  hasCompletedOnboarding: boolean;
  showOnboarding: boolean;
  
  // Actions
  navigateTo: (screen: ScreenType) => void;
  setSearchQuery: (query: string) => void;
  executeSearch: (query: string, category?: CategoryType, collection?: CollectionType | null) => Promise<void>;
  selectCategoryFilter: (category: CategoryType) => void;
  selectCollection: (collection: CollectionType | null) => void;
  toggleTheme: () => void;
  toggleAppConnection: (appId: string) => void;
  togglePermission: (permissionId: string) => void;
  addRecentSearch: (query: string) => void;
  removeRecentSearch: (query: string) => void;
  clearRecentSearches: () => void;
  openResultDetail: (item: SearchResultItem) => void;
  closeResultDetail: () => void;
  setVoiceModalOpen: (open: boolean) => void;
  setCameraModalOpen: (open: boolean) => void;
  setPermissionsModalOpen: (open: boolean) => void;
  
  // Session & Onboarding Actions
  logout: () => Promise<void>;
  restartOnboarding: () => void;
  completeOnboarding: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentScreen, setCurrentScreen] = useState<ScreenType>('home');
  const [searchQuery, setSearchQueryState] = useState<string>('');
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<CategoryType>('all');
  const [activeCollectionFilter, setActiveCollectionFilter] = useState<CollectionType | null>(null);
  
  const [searchResults, setSearchResults] = useState<SearchResultItem[]>([]);
  const [aiSynthesis, setAiSynthesis] = useState<AISynthesis | null>(null);
  const [isSearching, setIsSearching] = useState<boolean>(false);
  
  const [themeMode, setThemeMode] = useState<'light' | 'dark'>('light');
  const [recentSearches, setRecentSearches] = useState<string[]>(MOCK_RECENT_SEARCHES);
  const [connectedApps, setConnectedApps] = useState<ConnectedApp[]>(MOCK_CONNECTED_APPS);
  const [permissions, setPermissions] = useState<AppPermission[]>(MOCK_PERMISSIONS);
  
  const [selectedResultItem, setSelectedResultItem] = useState<SearchResultItem | null>(null);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState<boolean>(false);
  const [isCameraModalOpen, setIsCameraModalOpen] = useState<boolean>(false);
  const [isPermissionsModalOpen, setIsPermissionsModalOpen] = useState<boolean>(false);

  // Auth & Onboarding State
  const [userProfile, setUserProfile] = useState<UserProfile | null>(() => {
    const session = authenticationService.restoreSession();
    return session ? session.user : null;
  });

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return authenticationService.isAuthenticated();
  });

  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState<boolean>(() => {
    return authenticationService.hasCompletedOnboarding();
  });

  const [showOnboarding, setShowOnboarding] = useState<boolean>(() => {
    // Show onboarding if not authenticated or hasn't completed onboarding
    return !authenticationService.isAuthenticated() || !authenticationService.hasCompletedOnboarding();
  });

  // Sync dark class on HTML root element
  useEffect(() => {
    const root = document.documentElement;
    if (themeMode === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.add('light');
      root.classList.remove('dark');
    }
  }, [themeMode]);

  // Handle Search Execution
  const executeSearch = async (
    query: string, 
    category: CategoryType = activeCategoryFilter, 
    collection: CollectionType | null = activeCollectionFilter
  ) => {
    setSearchQueryState(query);
    
    if (!query.trim() && !collection) {
      setSearchResults([]);
      setAiSynthesis(null);
      setCurrentScreen('home');
      return;
    }

    setIsSearching(true);
    setCurrentScreen('search');

    setTimeout(async () => {
      const results = await searchRepository.search(query, category, collection || undefined);
      setSearchResults(results);
      
      const synthesis = aiSynthesisService.generateSynthesis(query, results);
      setAiSynthesis(synthesis);
      
      setIsSearching(false);

      if (query.trim().length > 1) {
        addRecentSearch(query.trim());
      }
    }, 350);
  };

  const selectCategoryFilter = (category: CategoryType) => {
    setActiveCategoryFilter(category);
    if (searchQuery.trim() || activeCollectionFilter) {
      executeSearch(searchQuery, category, activeCollectionFilter);
    }
  };

  const selectCollection = (collection: CollectionType | null) => {
    setActiveCollectionFilter(collection);
    if (collection) {
      executeSearch('', 'all', collection);
    }
  };

  const addRecentSearch = (query: string) => {
    setRecentSearches(prev => {
      const filtered = prev.filter(q => q.toLowerCase() !== query.toLowerCase());
      return [query, ...filtered].slice(0, 10);
    });
  };

  const removeRecentSearch = (query: string) => {
    setRecentSearches(prev => prev.filter(q => q !== query));
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
  };

  const toggleTheme = () => {
    setThemeMode(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  const toggleAppConnection = (appId: string) => {
    setConnectedApps(prev => prev.map(app => {
      if (app.id === appId) {
        return {
          ...app,
          connected: !app.connected,
          lastSync: !app.connected ? 'Just now' : 'Disconnected'
        };
      }
      return app;
    }));
  };

  const togglePermission = (permissionId: string) => {
    setPermissions(prev => prev.map(perm => {
      if (perm.id === permissionId) {
        return { ...perm, granted: !perm.granted };
      }
      return perm;
    }));
  };

  const navigateTo = (screen: ScreenType) => {
    setCurrentScreen(screen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openResultDetail = (item: SearchResultItem) => {
    setSelectedResultItem(item);
  };

  const closeResultDetail = () => {
    setSelectedResultItem(null);
  };

  const logout = async () => {
    await authenticationService.logout();
    setUserProfile(null);
    setIsAuthenticated(false);
    setHasCompletedOnboarding(false);
    setShowOnboarding(true);
  };

  const restartOnboarding = () => {
    setShowOnboarding(true);
  };

  const completeOnboarding = () => {
    authenticationService.completeOnboarding();
    const session = authenticationService.restoreSession();
    if (session) {
      setUserProfile(session.user);
      setIsAuthenticated(true);
    }
    setHasCompletedOnboarding(true);
    setShowOnboarding(false);
    setCurrentScreen('home');
  };

  return (
    <AppContext.Provider
      value={{
        currentScreen,
        searchQuery,
        activeCategoryFilter,
        activeCollectionFilter,
        searchResults,
        aiSynthesis,
        isSearching,
        themeMode,
        recentSearches,
        connectedApps,
        permissions,
        selectedResultItem,
        isVoiceModalOpen,
        isCameraModalOpen,
        isPermissionsModalOpen,

        userProfile,
        isAuthenticated,
        hasCompletedOnboarding,
        showOnboarding,
        
        navigateTo,
        setSearchQuery: setSearchQueryState,
        executeSearch,
        selectCategoryFilter,
        selectCollection,
        toggleTheme,
        toggleAppConnection,
        togglePermission,
        addRecentSearch,
        removeRecentSearch,
        clearRecentSearches,
        openResultDetail,
        closeResultDetail,
        setVoiceModalOpen: setIsVoiceModalOpen,
        setCameraModalOpen: setIsCameraModalOpen,
        setPermissionsModalOpen: setIsPermissionsModalOpen,

        logout,
        restartOnboarding,
        completeOnboarding,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

