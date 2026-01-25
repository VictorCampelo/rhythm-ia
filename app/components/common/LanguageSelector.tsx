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
          className='h-9 w-9 flex items-center justify-center rounded-md hover:bg-white/10 transition-all duration-200 group'
        >
          <div className='relative'>
            <span className='text-lg leading-none group-hover:scale-110 transition-transform'>
              {currentLanguage?.flag ?? '🌐'}
            </span>
            <Globe className='w-3 h-3 text-gray-400 absolute -bottom-1 -right-1 opacity-70 group-hover:opacity-100 transition-opacity' />
          </div>
          <span className='sr-only'>{currentLanguage?.name}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align='end'
        className='w-48 bg-gray-900/95 backdrop-blur-lg border border-white/10 rounded-lg overflow-hidden'
      >
        {languages.map(lang => (
          <DropdownMenuItem
            key={lang.code}
            onClick={() => setLocale(lang.code as any)}
            className={`flex items-center gap-3 cursor-pointer px-3 py-2 transition-colors duration-150 ${locale === lang.code ? 'bg-purple-500/10 text-purple-400' : 'hover:bg-white/5 text-gray-300'}`}
          >
            <span className='text-lg'>{lang.flag}</span>
            <span className='text-sm flex-1'>{lang.name}</span>
            {locale === lang.code && (
              <span className='text-purple-400'>
                ✓
              </span>
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
