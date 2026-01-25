import { Inter, Space_Mono } from 'next/font/google';

export const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  weight: ['400', '700'],
  display: 'swap',
});

export const spaceMono = Space_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  weight: ['400', '700'],
  display: 'swap',
});

export const fontClasses = {
  body: `${inter.variable} font-sans`,
  heading: `${inter.variable} font-bold`,
  mono: `${spaceMono.variable} font-mono`,
};
