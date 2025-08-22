'use client';

import { useIntl } from '@/providers/IntlProvider';
import { Button } from '@/components/ui/button';
import { Globe, ChevronDown } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const languages = [
  { code: 'pt', name: 'Português', flag: '🇧🇷' },
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'es', name: 'Español', flag: '🇪🇸' },
  { code: 'ja', name: '日本語', flag: '🇯🇵' },
  { code: 'zh', name: '中文', flag: '🇨🇳' },
];

export function LanguageSelector() {
  const { locale, setLocale } = useIntl();

  const currentLanguage = languages.find(lang => lang.code === locale);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant='ghost'
          size='sm'
          className='h-8 px-3 flex items-center gap-2 hover:bg-gray-100 dark:hover:bg-gray-800'
        >
          <Globe className='w-4 h-4 text-gray-400' />
          <span className='mr-1'>{currentLanguage?.flag}</span>
          <span className='text-xs'>{currentLanguage?.name}</span>
          <ChevronDown className='w-3 h-3 text-gray-400' />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-48'>
        {languages.map(lang => (
          <DropdownMenuItem
            key={lang.code}
            onClick={() => setLocale(lang.code as any)}
            className={`flex items-center gap-2 cursor-pointer ${
              locale === lang.code ? 'bg-purple-100 dark:bg-purple-900/20' : ''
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
