"use client";
import Link from "next/link";

interface HeroProps {
  title: string;
  subtitle: string;
  buttonText: string;
  href: string;
}

export default function Hero({ title, subtitle, buttonText, href }: HeroProps) {
  return (
    <div className="min-h-screen w-full bg-slate-900 text-white flex items-center justify-center text-center overflow-hidden relative">
      <div className="absolute inset-0 bg-gradient-to-br from-purple-900/50 via-slate-900 to-slate-900"></div>

      {/* Animated background shapes */}
      <div className="absolute top-10 -left-24 w-72 h-72 bg-purple-500 rounded-full opacity-20 mix-blend-multiply filter blur-xl animate-blob"></div>
      <div className="absolute -bottom-16 -right-20 w-72 h-72 bg-pink-500 rounded-full opacity-20 mix-blend-multiply filter blur-xl animate-blob animation-delay-2000"></div>
      <div className="absolute top-1/2 left-1/2 w-80 h-80 bg-orange-400 rounded-full opacity-10 mix-blend-multiply filter blur-2xl animate-blob animation-delay-4000"></div>

      <div className="relative z-10 flex flex-col items-center space-y-8 px-4">
        <h1 className="text-6xl md:text-8xl font-black tracking-tighter bg-gradient-to-br from-white to-gray-400 bg-clip-text text-transparent animate-fade-in-up">
          {title}
        </h1>
        <p className="max-w-xl text-lg md:text-xl text-gray-300 animate-fade-in-up animation-delay-300">
          {subtitle}
        </p>
        <div className="animate-fade-in-up animation-delay-600">
          <Link href={href}>
            <button className="mt-6 group relative inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white bg-purple-600 rounded-full overflow-hidden transition-all duration-300 ease-out hover:bg-purple-700 hover:shadow-2xl hover:shadow-purple-500/50">
              <span className="absolute inset-0 w-0 bg-white opacity-20 transition-all duration-300 ease-out group-hover:w-full"></span>
              <span className="relative">{buttonText}</span>
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}
