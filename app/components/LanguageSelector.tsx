'use client';

import { useIntl } from '@/providers/IntlProvider';
import { Button } from '@/components/ui/button';
import { Globe } from 'lucide-react';

const languages = [
  { code: 'pt', name: 'Português', flag: '🇧🇷' },
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'es', name: 'Español', flag: '🇪🇸' },
  { code: 'ja', name: '日本語', flag: '🇯🇵' },
  { code: 'zh', name: '中文', flag: '🇨🇳' },
];

export function LanguageSelector() {
  const { locale, setLocale } = useIntl();

  return (
    <div className='flex items-center gap-2'>
      <Globe className='w-4 h-4 text-gray-400' />
      {languages.map(lang => (
        <Button
          key={lang.code}
          variant={locale === lang.code ? 'default' : 'ghost'}
          size='sm'
          onClick={() => setLocale(lang.code as any)}
          className={`h-8 px-2 ${
            locale === lang.code
              ? 'bg-purple-600 hover:bg-purple-700'
              : 'hover:bg-gray-100 dark:hover:bg-gray-800'
          }`}
        >
          <span className='mr-1'>{lang.flag}</span>
          <span className='text-xs'>{lang.name}</span>
        </Button>
      ))}
    </div>
  );
}
