'use client';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useIntl } from '@/providers/IntlProvider';
import { Globe } from 'lucide-react';

export function LanguageSelector() {
  const { locale, setLocale, t } = useIntl();

  const languages = [
    { code: 'pt', name: t('portuguese', 'languageSelector'), flag: '🇧🇷' },
    { code: 'en', name: t('english', 'languageSelector'), flag: '🇺🇸' },
    { code: 'es', name: t('spanish', 'languageSelector'), flag: '🇪🇸' },
    { code: 'ja', name: t('japanese', 'languageSelector'), flag: '🇯🇵' },
    { code: 'zh', name: t('chinese', 'languageSelector'), flag: '🇨🇳' },
  ];

  const currentLanguage = languages.find(lang => lang.code === locale);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant='ghost'
          size='icon'
          className='h-8 w-8 flex items-center justify-center rounded-md hover:bg-gray-100 dark:hover:bg-gray-800'
        >
          <span className='text-lg leading-none'>{currentLanguage?.flag ?? '🌐'}</span>
          <span className='sr-only'>{currentLanguage?.name}</span>
          <Globe className='w-3 h-3 text-gray-400 absolute opacity-70' suppressHydrationWarning />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-48'>
        {languages.map(lang => (
          <DropdownMenuItem
            key={lang.code}
            onClick={() => setLocale(lang.code as any)}
            className={`flex items-center gap-2 cursor-pointer ${locale === lang.code ? 'bg-purple-100 dark:bg-purple-900/20' : ''
              }`}
          >
            <span className='text-lg'>{lang.flag}</span>
            <span className='text-sm'>{lang.name}</span>
            {locale === lang.code && (
              <span className='ml-auto text-purple-600 dark:text-purple-400'>
                ✓
              </span>
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
