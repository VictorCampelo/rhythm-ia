"use client";
import Link from "next/link";
import { useState } from "react";
import { Menu, X, Play, BarChart3, Zap, Users, User } from "lucide-react";
import { LoginButton } from "@/components/auth/LoginButton";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  const toggleMenu = () => setIsOpen(!isOpen);

  return (
    <nav id="main-navbar" className="shrink-0 w-full bg-black/90 backdrop-blur-xl z-50 border-b border-gray-700/50 shadow-2xl">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-3">
          <Link
            href="/"
            className="group flex items-center gap-2 text-xl font-black text-white hover:scale-105 transition-transform duration-300"
          >
            <div className="w-7 h-7 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center group-hover:rotate-12 transition-transform duration-300">
              <Zap className="w-4 h-4 text-white" suppressHydrationWarning />
            </div>
            <span className="bg-gradient-to-r from-blue-400 via-pink-500 to-purple-500 bg-clip-text text-transparent group-hover:from-pink-400 group-hover:via-purple-500 group-hover:to-orange-500 transition-all duration-300">
              Rhytfy
            </span>
          </Link>

          <div className="hidden md:flex space-x-6 items-center">
            <Link
              href="/game"
              className="group flex items-center gap-2 text-gray-300 hover:text-white transition-all duration-300 relative px-3 py-2 rounded-lg hover:bg-white/5"
            >
              <Play
                className="w-4 h-4 group-hover:scale-110 transition-transform duration-300"
                suppressHydrationWarning
              />
              <span className="font-semibold">Jogar</span>
              <span className="absolute left-0 -bottom-1 w-full h-0.5 bg-gradient-to-r from-purple-400 to-pink-500 scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300 ease-out"></span>
            </Link>
            <Link
              href="/leaderboards"
              className="group flex items-center gap-2 text-gray-300 hover:text-white transition-all duration-300 relative px-3 py-2 rounded-lg hover:bg-white/5"
            >
              <BarChart3
                className="w-4 h-4 group-hover:scale-110 transition-transform duration-300"
                suppressHydrationWarning
              />
              <span className="font-semibold">Rankings</span>
              <span className="absolute left-0 -bottom-1 w-full h-0.5 bg-gradient-to-r from-yellow-400 to-red-500 scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300 ease-out"></span>
            </Link>
            <Link
              href="/community"
              className="group flex items-center gap-2 text-gray-300 hover:text-white transition-all duration-300 relative px-3 py-2 rounded-lg hover:bg-white/5"
            >
              <Users
                className="w-4 h-4 group-hover:scale-110 transition-transform duration-300"
                suppressHydrationWarning
              />
              <span className="font-semibold">Comunidade</span>
              <span className="absolute left-0 -bottom-1 w-full h-0.5 bg-gradient-to-r from-green-400 to-blue-500 scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300 ease-out"></span>
            </Link>
            <Link
              href="/profile"
              className="group flex items-center gap-2 text-gray-300 hover:text-white transition-all duration-300 relative px-3 py-2 rounded-lg hover:bg-white/5"
            >
              <User
                className="w-4 h-4 group-hover:scale-110 transition-transform duration-300"
                suppressHydrationWarning
              />
              <span className="font-semibold">Profile</span>
              <span className="absolute left-0 -bottom-1 w-full h-0.5 bg-gradient-to-r from-blue-500 to-cyan-500 scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300 ease-out"></span>
            </Link>
            <LoginButton />
          </div>

          <button
            onClick={toggleMenu}
            className="md:hidden p-2 text-white hover:text-purple-300 transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 rounded-lg"
            aria-label="Toggle menu"
          >
            {isOpen ? (
              <X className="w-5 h-5" suppressHydrationWarning />
            ) : (
              <Menu className="w-5 h-5" suppressHydrationWarning />
            )}
          </button>
        </div>

        <div
          className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out ${
            isOpen ? "max-h-64 opacity-100" : "max-h-0 opacity-0"
          }`}
        >
          <div className="py-3 space-y-2 border-t border-purple-500/20">
            <Link
              href="/game"
              onClick={() => setIsOpen(false)}
              className="group flex items-center gap-3 text-gray-300 hover:text-white transition-all duration-300 px-3 py-2 rounded-lg hover:bg-gradient-to-r hover:from-purple-600/20 hover:to-pink-600/20"
            >
              <div className="w-6 h-6 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <Play className="w-3 h-3" suppressHydrationWarning />
              </div>
              <span className="font-semibold">Jogar</span>
            </Link>
            <Link
              href="/leaderboards"
              onClick={() => setIsOpen(false)}
              className="group flex items-center gap-3 text-gray-300 hover:text-white transition-all duration-300 px-3 py-2 rounded-lg hover:bg-gradient-to-r hover:from-yellow-600/20 hover:to-red-600/20"
            >
              <div className="w-6 h-6 bg-gradient-to-br from-yellow-500/20 to-red-500/20 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <BarChart3 className="w-3 h-3" suppressHydrationWarning />
              </div>
              <span className="font-semibold">Rankings</span>
            </Link>
            <Link
              href="/community"
              onClick={() => setIsOpen(false)}
              className="group flex items-center gap-3 text-gray-300 hover:text-white transition-all duration-300 px-3 py-2 rounded-lg hover:bg-gradient-to-r hover:from-green-600/20 hover:to-blue-600/20"
            >
              <div className="w-6 h-6 bg-gradient-to-br from-green-500/20 to-blue-500/20 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <Users className="w-3 h-3" suppressHydrationWarning />
              </div>
              <span className="font-semibold">Comunidade</span>
            </Link>
            <Link
              href="/profile"
              onClick={() => setIsOpen(false)}
              className="group flex items-center gap-3 text-gray-300 hover:text-white transition-all duration-300 px-3 py-2 rounded-lg hover:bg-gradient-to-r hover:from-blue-600/20 hover:to-cyan-600/20"
            >
              <div className="w-6 h-6 bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <User className="w-3 h-3" suppressHydrationWarning />
              </div>
              <span className="font-semibold">Profile</span>
            </Link>
            <div className="px-3 py-2">
              <LoginButton />
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-purple-500/50 to-transparent"></div>
    </nav>
  );
}
