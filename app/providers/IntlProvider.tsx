'use client';

import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useRouter } from 'next/navigation';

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

export function IntlProvider({ children, initialLocale = 'pt' }: IntlProviderProps) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);
  const [messages, setMessages] = useState<any>(null);
  const router = useRouter();

  const setLocale = async (newLocale: Locale) => {
    try {
      const newMessages = await import(`../../messages/${newLocale}.json`);
      setMessages(newMessages.default);
      setLocaleState(newLocale);
      
      // Salvar preferência no localStorage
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

  // Carregar mensagens quando o locale mudar
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedLocale = localStorage.getItem('preferred-locale') as Locale;
      if (savedLocale && savedLocale !== locale) {
        setLocale(savedLocale);
      }
    }
    
    // Carregar mensagens iniciais
    import(`../../messages/${locale}.json`)
      .then((module) => setMessages(module.default))
      .catch((error) => console.error('Failed to load initial messages:', error));
  }, [locale]);

  const value: IntlContextType = {
    locale,
    setLocale,
    t,
  };

  return (
    <IntlContext.Provider value={value}>
      {children}
    </IntlContext.Provider>
  );
}

export function useIntl() {
  const context = useContext(IntlContext);
  if (context === undefined) {
    throw new Error('useIntl must be used within an IntlProvider');
  }
  return context;
}
