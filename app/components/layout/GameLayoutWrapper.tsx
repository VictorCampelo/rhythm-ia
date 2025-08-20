'use client';
import { useEffect } from 'react';

interface GameLayoutWrapperProps {
  children: React.ReactNode;
}

export default function GameLayoutWrapper({
  children,
}: GameLayoutWrapperProps) {
  useEffect(() => {
    const originalBodyOverflow = document.body.style.overflow;
    const originalHtmlOverflow = document.documentElement.style.overflow;
    const originalBodyHeight = document.body.style.height;
    const originalHtmlHeight = document.documentElement.style.height;
    const originalBackgroundAttachment =
      document.body.style.backgroundAttachment;

    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    document.body.style.height = '100dvh';
    document.documentElement.style.height = '100dvh';
    document.body.style.backgroundAttachment = 'scroll';

    return () => {
      document.body.style.overflow = originalBodyOverflow;
      document.documentElement.style.overflow = originalHtmlOverflow;
      document.body.style.height = originalBodyHeight;
      document.documentElement.style.height = originalHtmlHeight;
      document.body.style.backgroundAttachment = originalBackgroundAttachment;
    };
  }, []);

  return <>{children}</>;
}
