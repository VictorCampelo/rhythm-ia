"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ClickablePoint, OnsetData } from "@/lib/shared/types";
import { GameState } from "@/lib/game-processing/game-state";

export default function StudioClient() {
  const [audioSrc, setAudioSrc] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>("");
  const [timestamps, setTimestamps] = useState<number[]>([]);
  const [generatedPoints, setGeneratedPoints] = useState<ClickablePoint[]>([]);
  const audioRef = useRef<HTMLAudioElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setAudioSrc(URL.createObjectURL(file));
      setFileName(file.name.replace(/\.[^/.]+$/, ""));
      setTimestamps([]);
      setGeneratedPoints([]);
    }
  };

  const recordTimestamp = () => {
    if (audioRef.current) {
      const currentTime = audioRef.current.currentTime;
      setTimestamps((prev) => [...prev, currentTime].sort((a, b) => a - b));
    }
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code === "Space") {
        event.preventDefault();
        recordTimestamp();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const generateGroups = () => {
    const onsetData: OnsetData[] = timestamps.map((time) => ({
      time,
      strength: 1,
      type: "mid",
      frequency: { bass: 0, mid: 0, treble: 0, energy: 0 },
      flux: 0,
    }));

    // TODO: Figure out if isMobile should be an option for the user
    const gameState = new GameState(onsetData, false);
    setGeneratedPoints(gameState.getPoints());
  };

  const downloadJson = () => {
    const dataToDownload =
      generatedPoints.length > 0 ? generatedPoints : timestamps.map((time) => ({
          time,
          strength: 1,
          type: "mid",
          frequency: { bass: 0, mid: 0, treble: 0, energy: 0 },
          flux: 0,
        }));

    const jsonString = JSON.stringify(dataToDownload, null, 2);
    const blob = new Blob([jsonString], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${fileName}${generatedPoints.length > 0 ? '.processed' : ''}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="container mx-auto p-4">
      <Card>
        <CardHeader>
          <CardTitle>Rhythm Studio</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input type="file" accept="audio/mpeg" onChange={handleFileChange} />
          {audioSrc && (
            <div className="space-y-4">
              <audio ref={audioRef} src={audioSrc} controls className="w-full" />
              <div className="flex gap-2">
                <Button
                  onClick={generateGroups}
                  disabled={timestamps.length === 0}
                >
                  Generate Groups
                </Button>
                <Button
                  onClick={downloadJson}
                  disabled={timestamps.length === 0}
                >
                  Download JSON
                </Button>
              </div>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h3 className="text-lg font-semibold">
                Recorded Timestamps ({timestamps.length})
              </h3>
              <div className="h-64 overflow-y-auto rounded-md border">
                <ul className="p-2">
                  {timestamps.map((time, index) => (
                    <li key={index}>{time.toFixed(3)}s</li>
                  ))}
                </ul>
              </div>
            </div>
            <div>
              <h3 className="text-lg font-semibold">
                Generated Points ({generatedPoints.length})
              </h3>
              <div className="h-64 overflow-y-auto rounded-md border">
                <pre className="p-2 text-sm">
                  {JSON.stringify(generatedPoints, null, 2)}
                </pre>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
} 