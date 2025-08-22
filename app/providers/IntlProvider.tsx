'use client';

import {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
} from 'react';

type Locale = 'pt' | 'en' | 'es' | 'ja' | 'zh';

interface IntlContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string, namespace?: string) => string;
}

const IntlContext = createContext<IntlContextType | undefined>(undefined);

interface IntlProviderProps {
  children: ReactNode;
  initialLocale?: Locale;
}

export function IntlProvider({
  children,
  initialLocale = 'pt',
}: IntlProviderProps) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);
  const [messages, setMessages] = useState<any>(null);

  const setLocale = async (newLocale: Locale) => {
    try {
      const [
        common,
        songs,
        dailyChallenges,
        seasons,
        uploads,
        weekly,
        songResults,
        auth,
        game,
        main,
        community,
        leaderboards,
        profile,
        results,
        studio,
        store,
        exclusiveMusic,
        points,
        subscription,
        premium,
        rhythmGame,
        gameCanvas,
        ads,
        imagePreloader,
        languageSelector,
        loadingScreen,
        musicUpload,
        resultsStats,
        shareCard,
        shareDialog,
        gameHistory,
        loginButton,
        musicMasteryDisplay,
        layout,
      ] = await Promise.all([
        import(`../../messages/${newLocale}/common.json`),
        import(`../../messages/${newLocale}/songs.json`),
        import(`../../messages/${newLocale}/daily-challenges.json`),
        import(`../../messages/${newLocale}/seasons.json`),
        import(`../../messages/${newLocale}/uploads.json`),
        import(`../../messages/${newLocale}/weekly.json`),
        import(`../../messages/${newLocale}/song-results.json`),
        import(`../../messages/${newLocale}/auth.json`),
        import(`../../messages/${newLocale}/game.json`),
        import(`../../messages/${newLocale}/main.json`),
        import(`../../messages/${newLocale}/community.json`),
        import(`../../messages/${newLocale}/leaderboards.json`),
        import(`../../messages/${newLocale}/profile.json`),
        import(`../../messages/${newLocale}/results.json`),
        import(`../../messages/${newLocale}/studio.json`),
        import(`../../messages/${newLocale}/store.json`),
        import(`../../messages/${newLocale}/exclusive-music.json`),
        import(`../../messages/${newLocale}/points.json`),
        import(`../../messages/${newLocale}/subscription.json`),
        import(`../../messages/${newLocale}/premium.json`),
        import(`../../messages/${newLocale}/rhythm-game.json`),
        import(`../../messages/${newLocale}/game-canvas.json`),
        import(`../../messages/${newLocale}/ads.json`),
        import(`../../messages/${newLocale}/components/image-preloader.json`),
        import(`../../messages/${newLocale}/components/language-selector.json`),
        import(`../../messages/${newLocale}/components/loading-screen.json`),
        import(`../../messages/${newLocale}/components/music-upload.json`),
        import(`../../messages/${newLocale}/components/results-stats.json`),
        import(`../../messages/${newLocale}/components/share-card.json`),
        import(`../../messages/${newLocale}/components/share-dialog.json`),
        import(`../../messages/${newLocale}/components/auth/game-history.json`),
        import(`../../messages/${newLocale}/components/auth/login-button.json`),
        import(
          `../../messages/${newLocale}/components/music-mastery/music-mastery-display.json`
        ),
        import(`../../messages/${newLocale}/layout.json`),
      ]);

      const combinedMessages = {
        common: common.default,
        songs: songs.default,
        dailyChallenges: dailyChallenges.default,
        seasons: seasons.default,
        uploads: uploads.default,
        weekly: weekly.default,
        songResults: songResults.default,
        auth: auth.default,
        game: game.default,
        main: main.default,
        community: community.default,
        leaderboards: leaderboards.default,
        profile: profile.default,
        results: results.default,
        studio: studio.default,
        store: store.default,
        exclusiveMusic: exclusiveMusic.default,
        points: points.default,
        subscription: subscription.default,
        premium: premium.default,
        rhythmGame: rhythmGame.default,
        gameCanvas: gameCanvas.default,
        ads: ads.default,
        imagePreloader: imagePreloader.default,
        languageSelector: languageSelector.default,
        loadingScreen: loadingScreen.default,
        musicUpload: musicUpload.default,
        resultsStats: resultsStats.default,
        shareCard: shareCard.default,
        shareDialog: shareDialog.default,
        gameHistory: gameHistory.default,
        loginButton: loginButton.default,
        musicMasteryDisplay: musicMasteryDisplay.default,
        layout: layout.default,
      };

      setMessages(combinedMessages);
      setLocaleState(newLocale);

      if (typeof window !== 'undefined') {
        localStorage.setItem('preferred-locale', newLocale);
      }
    } catch (error) {
      console.error('Failed to load messages for locale:', newLocale, error);
    }
  };

  const t = (key: string, namespace?: string): string => {
    if (!messages) return key;

    const fullKey = namespace ? `${namespace}.${key}` : key;
    const keys = fullKey.split('.');

    let value = messages;
    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k];
      } else {
        return key;
      }
    }

    return typeof value === 'string' ? value : key;
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedLocale = localStorage.getItem('preferred-locale') as Locale;
      if (savedLocale && savedLocale !== locale) {
        setLocale(savedLocale);
      }
    }

    Promise.all([
      import(`../../messages/${locale}/common.json`),
      import(`../../messages/${locale}/songs.json`),
      import(`../../messages/${locale}/daily-challenges.json`),
      import(`../../messages/${locale}/seasons.json`),
      import(`../../messages/${locale}/uploads.json`),
      import(`../../messages/${locale}/weekly.json`),
      import(`../../messages/${locale}/song-results.json`),
      import(`../../messages/${locale}/auth.json`),
      import(`../../messages/${locale}/game.json`),
      import(`../../messages/${locale}/main.json`),
      import(`../../messages/${locale}/community.json`),
      import(`../../messages/${locale}/leaderboards.json`),
      import(`../../messages/${locale}/profile.json`),
      import(`../../messages/${locale}/results.json`),
      import(`../../messages/${locale}/studio.json`),
      import(`../../messages/${locale}/store.json`),
      import(`../../messages/${locale}/exclusive-music.json`),
      import(`../../messages/${locale}/points.json`),
      import(`../../messages/${locale}/subscription.json`),
      import(`../../messages/${locale}/premium.json`),
      import(`../../messages/${locale}/rhythm-game.json`),
      import(`../../messages/${locale}/game-canvas.json`),
      import(`../../messages/${locale}/ads.json`),
      import(`../../messages/${locale}/components/image-preloader.json`),
      import(`../../messages/${locale}/components/language-selector.json`),
      import(`../../messages/${locale}/components/loading-screen.json`),
      import(`../../messages/${locale}/components/music-upload.json`),
      import(`../../messages/${locale}/components/results-stats.json`),
      import(`../../messages/${locale}/components/share-card.json`),
      import(`../../messages/${locale}/components/share-dialog.json`),
      import(`../../messages/${locale}/components/auth/game-history.json`),
      import(`../../messages/${locale}/components/auth/login-button.json`),
      import(
        `../../messages/${locale}/components/music-mastery/music-mastery-display.json`
      ),
      import(`../../messages/${locale}/layout.json`),
    ])
      .then(
        ([
          common,
          songs,
          dailyChallenges,
          seasons,
          uploads,
          weekly,
          songResults,
          auth,
          game,
          main,
          community,
          leaderboards,
          profile,
          results,
          studio,
          store,
          exclusiveMusic,
          points,
          subscription,
          premium,
          rhythmGame,
          gameCanvas,
          ads,
          imagePreloader,
          languageSelector,
          loadingScreen,
          musicUpload,
          resultsStats,
          shareCard,
          shareDialog,
          gameHistory,
          loginButton,
          musicMasteryDisplay,
          layout,
        ]) => {
          const combinedMessages = {
            common: common.default,
            songs: songs.default,
            dailyChallenges: dailyChallenges.default,
            seasons: seasons.default,
            uploads: uploads.default,
            weekly: weekly.default,
            songResults: songResults.default,
            auth: auth.default,
            game: game.default,
            main: main.default,
            community: community.default,
            leaderboards: leaderboards.default,
            profile: profile.default,
            results: results.default,
            studio: studio.default,
            store: store.default,
            exclusiveMusic: exclusiveMusic.default,
            points: points.default,
            subscription: subscription.default,
            premium: premium.default,
            rhythmGame: rhythmGame.default,
            gameCanvas: gameCanvas.default,
            ads: ads.default,
            imagePreloader: imagePreloader.default,
            languageSelector: languageSelector.default,
            loadingScreen: loadingScreen.default,
            musicUpload: musicUpload.default,
            resultsStats: resultsStats.default,
            shareCard: shareCard.default,
            shareDialog: shareDialog.default,
            gameHistory: gameHistory.default,
            loginButton: loginButton.default,
            musicMasteryDisplay: musicMasteryDisplay.default,
            layout: layout.default,
          };
          setMessages(combinedMessages);
        }
      )
      .catch(error => console.error('Failed to load initial messages:', error));
  }, [locale]);

  const value: IntlContextType = {
    locale,
    setLocale,
    t,
  };

  return <IntlContext.Provider value={value}>{children}</IntlContext.Provider>;
}

export function useIntl() {
  const context = useContext(IntlContext);
  if (context === undefined) {
    throw new Error('useIntl must be used within an IntlProvider');
  }
  return context;
}
