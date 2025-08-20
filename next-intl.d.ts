import type { Messages } from 'next-intl';

declare global {
  namespace Intl {
    interface Locale {
      messages: Messages;
    }
  }
}

export {};
