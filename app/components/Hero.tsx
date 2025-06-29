"use client";
import Link from "next/link";
import { Play, Zap, Music } from "lucide-react";

interface HeroProps {
  title: string;
  subtitle: string;
  buttonText: string;
  href: string;
}

export default function Hero({ title, subtitle, buttonText, href }: HeroProps) {
  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 text-white flex items-center justify-center text-center overflow-hidden relative">
      {/* Dynamic gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-900/30 via-pink-900/20 to-orange-900/10 animate-pulse"></div>
      
      {/* Grid pattern overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.02)_1px,transparent_1px)] bg-[size:50px_50px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_0%,#000_70%,transparent_110%)]"></div>

      {/* Enhanced animated background shapes */}
      <div className="absolute top-10 -left-24 w-72 h-72 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full opacity-30 mix-blend-screen filter blur-xl animate-blob"></div>
      <div className="absolute -bottom-16 -right-20 w-72 h-72 bg-gradient-to-r from-pink-500 to-orange-500 rounded-full opacity-30 mix-blend-screen filter blur-xl animate-blob animation-delay-2000"></div>
      <div className="absolute top-1/2 left-1/2 w-80 h-80 bg-gradient-to-r from-orange-400 to-red-500 rounded-full opacity-20 mix-blend-screen filter blur-2xl animate-blob animation-delay-4000"></div>
      
      {/* Floating music notes */}
      <div className="absolute top-20 left-20 animate-bounce">
        <Music className="w-8 h-8 text-purple-400/40" />
      </div>
      <div className="absolute top-40 right-32 animate-bounce animation-delay-1000">
        <Zap className="w-6 h-6 text-pink-400/40" />
      </div>
      <div className="absolute bottom-32 left-40 animate-bounce animation-delay-2000">
        <Music className="w-7 h-7 text-orange-400/40" />
      </div>

      <div className="relative z-10 flex flex-col items-center space-y-6 sm:space-y-8 px-4 sm:px-6">
        {/* Enhanced title with better mobile scaling */}
        <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tighter bg-gradient-to-br from-white via-purple-200 to-pink-300 bg-clip-text text-transparent animate-fade-in-up">
          <span className="block sm:inline">{title}</span>
        </h1>
        
        {/* Subtitle with better readability */}
        <p className="max-w-2xl text-base sm:text-lg md:text-xl text-gray-300 leading-relaxed animate-fade-in-up animation-delay-300 px-4">
          {subtitle}
        </p>
        
        {/* Enhanced CTA button */}
        <div className="animate-fade-in-up animation-delay-600">
          <Link href={href}>
            <button className="group relative inline-flex items-center justify-center gap-3 px-8 sm:px-10 py-4 sm:py-5 text-base sm:text-lg font-bold text-white bg-gradient-to-r from-purple-600 via-pink-600 to-purple-700 rounded-2xl overflow-hidden transition-all duration-500 ease-out hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/50 transform-gpu backdrop-blur-sm border border-purple-400/20">
              <span className="absolute inset-0 bg-gradient-to-r from-pink-600 via-purple-600 to-orange-500 opacity-0 transition-opacity duration-500 group-hover:opacity-100"></span>
              <span className="absolute inset-0 bg-white/10 scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left"></span>
              <Play className="w-5 h-5 relative z-10 group-hover:scale-110 transition-transform duration-300" />
              <span className="relative z-10">{buttonText}</span>
            </button>
          </Link>
        </div>
        
        {/* Pulse indicator */}
        <div className="animate-fade-in-up animation-delay-800">
          <div className="w-2 h-2 bg-purple-400 rounded-full animate-ping"></div>
        </div>
      </div>
      
      {/* Bottom gradient fade */}
      <div className="absolute bottom-0 inset-x-0 h-32 bg-gradient-to-t from-slate-950 to-transparent"></div>
    </div>
  );
}
