"use client";

import { Card } from "@/app/components/ui/card";
import { PRELOADED_SONGS } from "../constants/songs";
import type React from "react";
import { Play, Star, Lock, Crown, Flame, BarChart3, UploadCloud, Music } from "lucide-react";
import Link from "next/link";
import { Button } from "@/app/components/ui/button";

interface SongSelectionProps {
  onStartPreloaded: (name: string) => void;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onStartUploadedGame: () => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  audioFile: File | null;
  isMobile: boolean;
  isLoggedIn?: boolean;
}

const FREE_SONGS = 3;

export default function SongSelection({
  onStartPreloaded,
  onFileUpload,
  onStartUploadedGame,
  fileInputRef,
  audioFile,
  isMobile,
  isLoggedIn = false,
}: SongSelectionProps) {
  const availableSongs = isLoggedIn ? PRELOADED_SONGS : PRELOADED_SONGS.slice(0, FREE_SONGS);

  return (
    <div className="w-full">
      {!isLoggedIn && (
        <Card className="mb-6 p-4 bg-gradient-to-r from-blue-950 to-purple-950/80 border border-blue-800/80">
          <div className="flex items-center gap-4">
            <Crown className="h-6 w-6 text-blue-300" />
            <div>
              <h3 className="font-bold text-white">Modo Visitante</h3>
              <p className="text-sm text-gray-400">
                Você pode jogar {FREE_SONGS} músicas gratuitas. Faça login para mais!
              </p>
            </div>
          </div>
        </Card>
      )}

      <Card className="p-4 bg-slate-900/50 border border-gray-800">
         <div className="flex items-center justify-between">
          <h3 className="text-xl font-bold text-white">Biblioteca de Músicas</h3>
           <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
              <UploadCloud className="mr-2 h-4 w-4" />
              Upload
            </Button>
            <input
              type="file"
              accept="audio/*"
              ref={fileInputRef as React.RefObject<HTMLInputElement>}
              onChange={onFileUpload}
              className="hidden"
            />
            {audioFile && (
              <Button size="sm" onClick={onStartUploadedGame}>
                <Play className="mr-2 h-4 w-4" />
                Tocar "{audioFile.name}"
              </Button>
            )}
          </div>
        </div>
      </Card>

      <div className="mt-4 flex flex-col gap-3">
        {availableSongs.map((song, index) => (
          <Card
            key={song.name}
            onClick={() => {
              if (index >= FREE_SONGS && !isLoggedIn) return;
              onStartPreloaded(song.name);
            }}
            className={`group relative flex flex-col sm:flex-row items-start sm:items-center gap-4 p-3 border transition-all duration-300 rounded-lg ${
              index >= FREE_SONGS && !isLoggedIn
                ? "cursor-not-allowed bg-slate-900/30 border-gray-800"
                : "cursor-pointer bg-slate-900/50 border-gray-800 hover:bg-slate-800/70 hover:border-purple-700/60"
            }`}
          >
            {index >= FREE_SONGS && !isLoggedIn && (
              <div className="absolute inset-0 z-10 flex items-center justify-end pr-8 bg-black/30 backdrop-blur-[2px] rounded-lg">
                <Lock className="h-5 w-5 text-yellow-400" />
              </div>
            )}

            <div className="flex w-full sm:w-auto items-center gap-4">
              <div
                className={`flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-purple-600/50 to-pink-600/50 transition-transform duration-300 group-hover:scale-105 ${
                  index >= FREE_SONGS && !isLoggedIn ? "opacity-30" : ""
                }`}
              >
                <Music className="h-8 w-8 text-white" />
              </div>

              <div className="flex-1">
                <h4 className="text-base font-bold text-white">{song.title}</h4>
                <p className="text-sm text-gray-400">{song.artist}</p>
              </div>
            </div>

            <div className="flex w-full sm:w-auto items-center justify-between sm:justify-end gap-2 ml-auto">
              <div className="hidden sm:flex items-center gap-1 text-sm text-gray-400">
                {[...Array(song.difficulty || 3)].map((_, i) => (
                  <Star key={i} className="h-3 w-3 text-yellow-400" fill="currentColor" />
                ))}
                {[...Array(5 - (song.difficulty || 3))].map((_, i) => (
                  <Star key={i + 5} className="h-3 w-3 text-yellow-400/30" fill="currentColor" />
                ))}
              </div>

              <Link
                href={`/songs/${encodeURIComponent(song.name)}/results`}
                className="z-20 p-2 text-gray-500 rounded-md transition hover:bg-slate-700 hover:text-white"
                onClick={(e) => e.stopPropagation()}
              >
                <BarChart3 className="h-4 w-4" />
              </Link>

              <div className={`flex h-12 w-12 items-center justify-center rounded-full transition-all duration-300 group-hover:bg-pink-500 ${
                  index >= FREE_SONGS && !isLoggedIn ? "bg-gray-700" : "bg-purple-600"
              }`}>
                <Play className="h-5 w-5 text-white" />
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
