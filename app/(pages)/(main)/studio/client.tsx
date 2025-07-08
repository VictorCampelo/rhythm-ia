"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { GenerationSettings, OnsetData, GenerationResult } from "@/lib/types/game-canvas-types";
import {
  GameState,
  defaultSettings,
} from "@/lib/processing/game-processing/game-state";
import StudioPreviewCanvas from "@/components/StudioPreviewCanvas";
import { Music2, XCircle } from "lucide-react";

export default function StudioClient() {
  const [audioSrc, setAudioSrc] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>("");
  const [timestamps, setTimestamps] = useState<number[]>([]);
  const [generationResult, setGenerationResult] =
    useState<GenerationResult | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [highQualityPreview, setHighQualityPreview] = useState(false);
  const [settings, setSettings] =
    useState<GenerationSettings>(defaultSettings);
  const audioRef = useRef<HTMLAudioElement>(null);

  const clearAll = () => {
    setTimestamps([]);
    setGenerationResult(null);
  };

  const generateGroups = () => {
    if (timestamps.length === 0) {
      setGenerationResult(null);
      return;
    }
    const onsetData: OnsetData[] = timestamps.map((time) => ({
      time,
      strength: 1,
      type: "mid",
      frequency: { bass: 0, mid: 0, treble: 0, energy: 0 },
      flux: 0,
    }));

    const gameState = new GameState(onsetData, isMobile, settings);
    setGenerationResult({
      points: gameState.getPoints(),
      groups: gameState.getGroups(),
      settings: settings,
    });
  };

  const handlePointPositionChange = (pointId: string, x: number, y: number) => {
    setGenerationResult(prevResult => {
      if (!prevResult) return null;

      const newPoints = prevResult.points.map(p =>
        p.id === pointId ? { ...p, x, y } : p
      );

      const newGroups = prevResult.groups.map(group =>
        group.map(p =>
          p.id === pointId ? { ...p, x, y } : p
        )
      );

      return {
        ...prevResult,
        points: newPoints,
        groups: newGroups,
      };
    });
  };

  const handleSettingsChange = (key: keyof GenerationSettings, value: number) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setAudioSrc(URL.createObjectURL(file));
      setFileName(file.name.replace(/\.[^/.]+$/, ""));
      setTimestamps([]);
      setGenerationResult(null);
    }
  };

  const recordTimestamp = () => {
    if (audioRef.current) {
      const currentTime = audioRef.current.currentTime;
      setTimestamps((prev) => [...prev, currentTime].sort((a, b) => a - b));
    }
  };

  useEffect(() => {
    const handleKeyDown = (
      event: KeyboardEvent
    ) => {
      if (event.code === "Space" && document.activeElement?.tagName !== "INPUT") {
        event.preventDefault();
        recordTimestamp();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const downloadJson = () => {
    const dataToDownload =
      generationResult
        ? {
            settings: generationResult.settings,
            points: generationResult.points,
          }
        : {
            settings,
            points: timestamps.map((time) => ({
              time,
              strength: 1,
              type: "mid",
              frequency: { bass: 0, mid: 0, treble: 0, energy: 0 },
              flux: 0,
            })),
          };

    const jsonString = JSON.stringify(dataToDownload, null, 2);
    const blob = new Blob([jsonString], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${fileName}${
      generationResult ? ".processed" : ""
    }.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="container mx-auto p-4 h-[calc(100vh-80px)]">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-full">
        <div className="lg:col-span-1 space-y-4 flex flex-col">
          <Card>
            <CardHeader>
              <CardTitle>Rhythm Studio</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                type="file"
                accept="audio/mpeg"
                onChange={handleFileChange}
              />
              {audioSrc && (
                <div className="space-y-4">
                  <audio
                    ref={audioRef}
                    src={audioSrc}
                    controls
                    className="w-full"
                  />
                  <div className="flex gap-2">
                    <Button
                      onClick={clearAll}
                      variant="destructive"
                      className="w-full"
                    >
                      <XCircle className="w-4 h-4 mr-2" />
                      Clear
                    </Button>
                    <Button
                      onClick={generateGroups}
                      disabled={timestamps.length === 0}
                      className="w-full"
                    >
                      Generate
                    </Button>
                    <Button
                      onClick={downloadJson}
                      disabled={timestamps.length === 0}
                      className="w-full"
                      variant="outline"
                    >
                      Download JSON
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Accordion type="single" collapsible defaultValue="item-1" className="w-full">
            <AccordionItem value="item-1">
              <AccordionTrigger className="text-lg font-semibold px-4">Settings</AccordionTrigger>
              <AccordionContent className="space-y-4 p-4 border rounded-b-lg">
                 <div className="flex items-center justify-between rounded-lg border p-3 shadow-sm">
                    <div className="space-y-0.5">
                        <Label>Mobile Layout</Label>
                        <CardDescription>
                            Toggles mobile-specific generation logic.
                        </CardDescription>
                    </div>
                    <Switch
                      id="mobile-mode"
                      checked={isMobile}
                      onCheckedChange={setIsMobile}
                    />
                  </div>
                  <div className="flex items-center justify-between rounded-lg border p-3 shadow-sm">
                    <div className="space-y-0.5">
                        <Label>High-Quality Preview</Label>
                        <CardDescription>
                            Enables glow & particle effects (heavier).
                        </CardDescription>
                    </div>
                    <Switch
                      id="hq-preview"
                      checked={highQualityPreview}
                      onCheckedChange={setHighQualityPreview}
                    />
                  </div>
                <div>
                  <Label>Min Group Size: {settings.minGroupSize}</Label>
                  <Slider
                    value={[settings.minGroupSize]}
                    onValueChange={([val]) =>
                      handleSettingsChange("minGroupSize", val)
                    }
                    min={2} max={10} step={1}
                  />
                </div>
                <div>
                  <Label>Max Group Size: {settings.maxGroupSize}</Label>
                  <Slider
                    value={[settings.maxGroupSize]}
                    onValueChange={([val]) =>
                      handleSettingsChange("maxGroupSize", val)
                    }
                    min={3} max={15} step={1}
                  />
                </div>
                <div>
                  <Label>Max Time Gap (ms): {settings.maxTimeGapMs}</Label>
                  <Slider
                    value={[settings.maxTimeGapMs]}
                    onValueChange={([val]) =>
                      handleSettingsChange("maxTimeGapMs", val)
                    }
                    min={100} max={2000} step={50}
                  />
                </div>
                <div>
                  <Label>Min Spacing: {settings.minSpacing.toFixed(2)}</Label>
                  <Slider
                    value={[settings.minSpacing]}
                    onValueChange={([val]) =>
                      handleSettingsChange("minSpacing", val)
                    }
                    min={0.05} max={0.5} step={0.01}
                  />
                </div>
                <div>
                  <Label>Group Spacing: {settings.groupSpacing.toFixed(2)}</Label>
                  <Slider
                    value={[settings.groupSpacing]}
                    onValueChange={([val]) =>
                      handleSettingsChange("groupSpacing", val)
                    }
                    min={0.1} max={1.0} step={0.05}
                  />
                </div>
                <div>
                  <Label>Min Distance: {settings.minDist.toFixed(2)}</Label>
                  <Slider
                    value={[settings.minDist]}
                    onValueChange={([val]) =>
                      handleSettingsChange("minDist", val)
                    }
                    min={0.1} max={0.5} step={0.01}
                  />
                </div>
                <div>
                  <Label>Radius: {settings.radius.toFixed(2)}</Label>
                  <Slider
                    value={[settings.radius]}
                    onValueChange={([val]) =>
                      handleSettingsChange("radius", val)
                    }
                    min={0.1} max={0.7} step={0.01}
                  />
                </div>
                <div>
                  <Label>Flow Strength: {settings.flowStrength.toFixed(2)}</Label>
                  <Slider
                    value={[settings.flowStrength]}
                    onValueChange={([val]) =>
                      handleSettingsChange("flowStrength", val)
                    }
                    min={0.05} max={1.0} step={0.05}
                  />
                </div>
                <div>
                  <Label>Flow Damping: {settings.flowDamping.toFixed(2)}</Label>
                  <Slider
                    value={[settings.flowDamping]}
                    onValueChange={([val]) =>
                      handleSettingsChange("flowDamping", val)
                    }
                    min={0.7} max={0.99} step={0.01}
                  />
                </div>
                <div>
                  <Label>Min Angle (degrees): {settings.angleMinDegrees}</Label>
                  <Slider
                    value={[settings.angleMinDegrees]}
                    onValueChange={([val]) =>
                      handleSettingsChange("angleMinDegrees", val)
                    }
                    min={10} max={90} step={1}
                  />
                </div>
                <div>
                  <Label>Group Angle Cosine: {settings.groupAngleCosineThreshold.toFixed(2)}</Label>
                  <Slider
                    value={[settings.groupAngleCosineThreshold]}
                    onValueChange={([val]) =>
                      handleSettingsChange("groupAngleCosineThreshold", val)
                    }
                    min={-1.0} max={1.0} step={0.05}
                  />
                </div>
              </AccordionContent>
            </AccordionItem>
             <AccordionItem value="item-2">
                <AccordionTrigger className="text-lg font-semibold px-4">
                    Recorded Timestamps ({timestamps.length})
                </AccordionTrigger>
                <AccordionContent>
                    <div className="h-64 overflow-y-auto rounded-md border mt-4">
                        <ul className="p-2">
                        {timestamps.map((time, index) => (
                            <li key={index}>{time.toFixed(3)}s</li>
                        ))}
                        </ul>
                    </div>
                </AccordionContent>
             </AccordionItem>
          </Accordion>
        </div>
        <div className="lg:col-span-2 h-full">
          <Card className="h-full flex flex-col">
            <CardHeader>
              <CardTitle>Preview</CardTitle>
              <CardDescription>A visual representation of the generated points.</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow relative">
                {generationResult === null ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-muted/50 rounded-lg">
                        <Music2 className="w-16 h-16 text-muted-foreground" />
                        <p className="text-muted-foreground mt-4">No points generated yet.</p>
                        <p className="text-sm text-muted-foreground">Record timestamps and click "Generate".</p>
                    </div>
                ) : (
                    <StudioPreviewCanvas
                      generationResult={generationResult}
                      audioRef={audioRef}
                      isMobile={isMobile}
                      highQuality={highQualityPreview}
                      onPointPositionChange={handlePointPositionChange}
                    />
                )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
