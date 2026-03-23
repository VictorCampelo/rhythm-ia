'use client';

import {
  ReactNode,
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';

// Import all messages synchronously at the top
import aboutMessages from '../../messages/pt/about.json';
import adminMessages from '../../messages/pt/admin.json';
import adsMessages from '../../messages/pt/ads.json';
import authMessages from '../../messages/pt/auth.json';
import commonMessages from '../../messages/pt/common.json';
import communityMessages from '../../messages/pt/community.json';
import gameHistoryMessages from '../../messages/pt/components/auth/game-history.json';
import loginButtonMessages from '../../messages/pt/components/auth/login-button.json';
import imagePreloaderMessages from '../../messages/pt/components/image-preloader.json';
import languageSelectorMessages from '../../messages/pt/components/language-selector.json';
import loadingScreenMessages from '../../messages/pt/components/loading-screen.json';
import musicUploadMessages from '../../messages/pt/components/music-upload.json';
import resultsStatsMessages from '../../messages/pt/components/results-stats.json';
import shareCardMessages from '../../messages/pt/components/share-card.json';
import shareDialogMessages from '../../messages/pt/components/share-dialog.json';
import contactMessages from '../../messages/pt/contact.json';
import dailyChallengesMessages from '../../messages/pt/daily-challenges.json';
import donateMessages from '../../messages/pt/donate.json';
import engagementMessages from '../../messages/pt/engagement.json';
import exclusiveMusicMessages from '../../messages/pt/exclusive-music.json';
import faqMessages from '../../messages/pt/faq.json';
import gameCanvasMessages from '../../messages/pt/game-canvas.json';
import gameMessages from '../../messages/pt/game.json';
import layoutMessages from '../../messages/pt/layout.json';
import leaderboardsMessages from '../../messages/pt/leaderboards.json';
import legalMessages from '../../messages/pt/legal.json';
import mainMessages from '../../messages/pt/main.json';
import musicMasteryDisplayMessages from '../../messages/pt/music-mastery.json';
import pointsMessages from '../../messages/pt/points.json';
import premiumMessages from '../../messages/pt/premium.json';
import privacyMessages from '../../messages/pt/privacy.json';
import profileMessages from '../../messages/pt/profile.json';
import resultsMessages from '../../messages/pt/results.json';
import rhythmGameMessages from '../../messages/pt/rhythm-game.json';
import seasonsMessages from '../../messages/pt/seasons.json';
import settingsMessages from '../../messages/pt/settings.json';
import songResultsMessages from '../../messages/pt/song-results.json';
import songsMessages from '../../messages/pt/songs.json';
import storeMessages from '../../messages/pt/store.json';
import studioMessages from '../../messages/pt/studio.json';
import subscriptionMessages from '../../messages/pt/subscription.json';
import uploadsMessages from '../../messages/pt/uploads.json';
import weeklyMessages from '../../messages/pt/weekly.json';

type Locale = 'pt' | 'en' | 'es' | 'ja' | 'zh';

interface IntlContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (
    key: string,
    namespace?: string,
    variables?: Record<string, string>
  ) => string;
}

const IntlContext = createContext<IntlContextType | undefined>(undefined);

interface IntlProviderProps {
  children: ReactNode;
  initialLocale?: Locale;
}

// Cache for loaded messages
const messageCache = new Map<Locale, any>();

// Preload default messages synchronously
const getDefaultMessages = () => ({
  common: commonMessages,
  songs: songsMessages,
  settings: settingsMessages,
  dailyChallenges: dailyChallengesMessages,
  seasons: seasonsMessages,
  uploads: uploadsMessages,
  weekly: weeklyMessages,
  songResults: songResultsMessages,
  auth: authMessages,
  game: gameMessages,
  main: mainMessages,
  community: communityMessages,
  leaderboards: leaderboardsMessages,
  profile: profileMessages,
  results: resultsMessages,
  studio: studioMessages,
  store: storeMessages,
  exclusiveMusic: exclusiveMusicMessages,
  points: pointsMessages,
  subscription: subscriptionMessages,
  premium: premiumMessages,
  rhythmGame: rhythmGameMessages,
  gameCanvas: gameCanvasMessages,
  ads: adsMessages,
  imagePreloader: imagePreloaderMessages,
  languageSelector: languageSelectorMessages,
  loadingScreen: loadingScreenMessages,
  musicUpload: musicUploadMessages,
  resultsStats: resultsStatsMessages,
  shareCard: shareCardMessages,
  shareDialog: shareDialogMessages,
  gameHistory: gameHistoryMessages,
  loginButton: loginButtonMessages,
  musicMasteryDisplay: musicMasteryDisplayMessages,
  layout: layoutMessages,
  engagement: engagementMessages,
  faq: faqMessages,
  about: aboutMessages,
  legal: legalMessages,
  admin: adminMessages,
  contact: contactMessages,
  privacy: privacyMessages,
  donate: donateMessages,
});

export function IntlProvider({
  children,
  initialLocale = 'pt',
}: IntlProviderProps) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);
  const [messages, setMessages] = useState<any>(getDefaultMessages());

  const loadMessagesSync = async (newLocale: Locale) => {
    // Always clear cache to ensure fresh load
    messageCache.delete(newLocale);

    try {
      console.log(`[Intl] Loading messages for locale: ${newLocale}`);
      // Load all messages for the new locale
      const [
        common,
        songs,
        settings,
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
        engagement,
        faq,
        about,
        legal,
        admin,
        contact,
        privacy,
        donate,
      ] = await Promise.all([
        import(`../../messages/${newLocale}/common.json`),
        import(`../../messages/${newLocale}/songs.json`),
        import(`../../messages/${newLocale}/settings.json`),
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
        import(`../../messages/${newLocale}/music-mastery.json`),
        import(`../../messages/${newLocale}/layout.json`),
        import(`../../messages/${newLocale}/engagement.json`),
        import(`../../messages/${newLocale}/faq.json`),
        import(`../../messages/${newLocale}/about.json`),
        import(`../../messages/${newLocale}/legal.json`),
        import(`../../messages/${newLocale}/admin.json`),
        import(`../../messages/${newLocale}/contact.json`),
        import(`../../messages/${newLocale}/privacy.json`),
        import(`../../messages/${newLocale}/donate.json`),
      ]);

      const combinedMessages = {
        common: common.default,
        songs: songs.default,
        settings: settings.default,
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
        engagement: engagement.default,
        faq: faq.default,
        about: about.default,
        legal: legal.default,
        admin: admin.default,
        contact: contact.default,
        privacy: privacy.default,
        donate: donate.default,
      };

      // Verify community messages loaded correctly
      if (
        !combinedMessages.community ||
        !combinedMessages.community.community
      ) {
        console.error(
          'Community messages not loaded correctly for locale:',
          newLocale
        );
      }

      // Verify profile messages loaded correctly
      if (!combinedMessages.profile || !combinedMessages.profile.profile) {
        console.error(
          'Profile messages not loaded correctly for locale:',
          newLocale,
          combinedMessages.profile
        );
      }

      messageCache.set(newLocale, combinedMessages);
      return combinedMessages;
    } catch (error) {
      console.error('Failed to load messages for locale:', newLocale, error);
      return getDefaultMessages();
    }
  };

  const setLocale = async (newLocale: Locale) => {
    // Clear cache to force fresh load
    messageCache.delete(newLocale);

    const newMessages = await loadMessagesSync(newLocale);
    setMessages(newMessages);
    setLocaleState(newLocale);

    if (typeof window !== 'undefined') {
      localStorage.setItem('preferred-locale', newLocale);
    }
  };

  const t = (
    key: string,
    namespace?: string,
    variables?: Record<string, string>
  ): string => {
    if (!messages) {
      console.warn('Messages not loaded yet for key:', key);
      return key;
    }

    // If namespace is provided, prepend it to the key
    let fullKey = key;
    if (namespace) {
      fullKey = `${namespace}.${key}`;
    }

    const keys = fullKey.split('.');
    let value = messages;

    // Navigate through the nested object
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      if (value && typeof value === 'object' && k in value) {
        value = value[k];
      } else {
        const availableKeys =
          value && typeof value === 'object' ? Object.keys(value) : [];
        console.warn(
          `Translation key not found: ${fullKey}. ` +
            `Current path: ${keys.slice(0, i).join('.')}. ` +
            `Available keys: ${availableKeys.join(', ')}`
        );
        return key;
      }
    }

    if (typeof value !== 'string') {
      return key;
    }

    // Replace variables in the translation string
    let result = value;
    if (variables) {
      Object.entries(variables).forEach(([k, v]) => {
        result = result.replace(new RegExp(`\\{${k}\\}`, 'g'), v);
      });
    }

    return result;
  };

  useEffect(() => {
    const initializeLocale = async () => {
      if (typeof window !== 'undefined') {
        const savedLocale = localStorage.getItem('preferred-locale') as Locale;
        if (savedLocale && savedLocale !== locale) {
          // Clear cache and load the saved locale
          messageCache.delete(savedLocale);
          const newMessages = await loadMessagesSync(savedLocale);
          setMessages(newMessages);
          setLocaleState(savedLocale);
        } else if (!savedLocale) {
          // Load initial locale
          const initialMessages = await loadMessagesSync(locale);
          setMessages(initialMessages);
        }
      }
    };

    initializeLocale();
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
