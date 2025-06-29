"use client";
import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="fixed top-0 left-0 w-full bg-black/50 backdrop-blur-lg z-30 border-b border-purple-500/30 shadow-lg">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-3 flex justify-between items-center">
        <Link href="/" className="text-2xl font-bold text-white hover:text-purple-300 transition-colors">
          <span className="bg-gradient-to-r from-purple-400 via-pink-500 to-orange-400 bg-clip-text text-transparent">
            BeatSync
          </span>
        </Link>
        <div className="flex space-x-6 items-center">
          <Link href="/game" className="text-gray-300 hover:text-white transition-colors relative group text-lg">
            Jogar
            <span className="absolute left-0 -bottom-1 w-full h-0.5 bg-purple-400 scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300 ease-out"></span>
          </Link>
          <Link href="/results" className="text-gray-300 hover:text-white transition-colors relative group text-lg">
            Resultados
            <span className="absolute left-0 -bottom-1 w-full h-0.5 bg-pink-500 scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300 ease-out"></span>
          </Link>
        </div>
      </div>
    </nav>
  );
}
