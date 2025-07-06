"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { GameResult } from "@/lib/types/auth";
import ShareCard from "./ShareCard";
import { Check, Copy, Twitter, MessageCircle } from "lucide-react";
import { useState } from "react";
import { PRELOADED_SONGS } from "@/constants/songs";

interface ShareDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  result: GameResult | null;
  songId: string;
  rank: number | null;
}

export function ShareDialog({
  open,
  onOpenChange,
  result,
  songId,
  rank,
}: ShareDialogProps) {
  const [copied, setCopied] = useState(false);

  if (!result) return null;

  const song = PRELOADED_SONGS.find((s) => s.name === decodeURIComponent(songId));
  const url = window.location.href;
  const text = `I just got rank #${rank} on ${
    song?.title
  } with ${result.score.toLocaleString()} points in Rhyffy! Can you beat me? #Rhyffy`;

  const handleCopy = () => {
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareOnTwitter = () => {
    const twitterUrl = `https://twitter.com/intent/tweet?url=${encodeURIComponent(
      url
    )}&text=${encodeURIComponent(text)}`;
    window.open(twitterUrl, "_blank");
  };

  const shareOnWhatsApp = () => {
    const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(
      text + " " + url
    )}`;
    window.open(whatsappUrl, "_blank");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-slate-900/90 backdrop-blur-lg border-purple-500/30 text-white max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-center bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            Compartilhe seu Resultado
          </DialogTitle>
          <DialogDescription className="text-center text-slate-400">
            Mostre aos seus amigos sua incrível pontuação!
          </DialogDescription>
        </DialogHeader>

        <div className="my-4">
          <ShareCard
            songName={song?.title || "Unknown Song"}
            score={result.score.toLocaleString()}
            maxCombo={result.maxCombo.toString()}
            accuracy={result.accuracy.toFixed(1)}
          />
        </div>

        <div className="flex flex-col gap-3">
          <div className="relative">
            <input
              type="text"
              readOnly
              value={url}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 pr-20 text-sm text-slate-300"
            />
            <Button
              size="sm"
              onClick={handleCopy}
              className="absolute right-1 top-1/2 -translate-y-1/2"
            >
              {copied ? (
                <Check className="w-4 h-4" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Button onClick={shareOnTwitter} variant="outline" className="w-full border-sky-400/50 text-sky-300 hover:bg-sky-400/10 hover:text-sky-200">
              <Twitter className="w-4 h-4 mr-2" /> Twitter
            </Button>
            <Button onClick={shareOnWhatsApp} variant="outline" className="w-full border-green-400/50 text-green-300 hover:bg-green-400/10 hover:text-green-200">
              <MessageCircle className="w-4 h-4 mr-2" /> WhatsApp
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
} 