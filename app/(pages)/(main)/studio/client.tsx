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
import { Progress } from "@/components/ui/progress";
import { GenerationSettings, OnsetData, GenerationResult } from "@/lib/types/game-canvas-types";
import {
  GameState,
  defaultSettings,
} from "@/lib/processing/game-processing/game-state";
import StudioPreviewCanvas from "@/components/StudioPreviewCanvas";
import CoreAudioProcessor from "@/lib/processing/audio-processing";
import { improvePointPositions } from "@/lib/processing/game-processing/improved-positions";
import { Music2, XCircle, Wand2, Plus, Minus, ChevronLeft, ChevronRight, Play, Eye, EyeOff, Layout } from "lucide-react";

export default function StudioClient() {
  const [audioSrc, setAudioSrc] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>("");
  const [timestamps, setTimestamps] = useState<number[]>([]);
  const [generationResult, setGenerationResult] =
    useState<GenerationResult | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [highQualityPreview, setHighQualityPreview] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingProgress, setProcessingProgress] = useState(0);
  const [editMode, setEditMode] = useState<'view' | 'add' | 'remove'>('view');
  const [selectedGroupIndex, setSelectedGroupIndex] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<'all' | 'group'>('all');
  const [settings, setSettings] =
    useState<GenerationSettings>(defaultSettings);
  const audioRef = useRef<HTMLAudioElement>(null);
  const audioProcessorRef = useRef<CoreAudioProcessor | null>(null);
  const currentFileRef = useRef<File | null>(null);

  useEffect(() => {
    audioProcessorRef.current = new CoreAudioProcessor();
    return () => {
      audioProcessorRef.current?.dispose();
    };
  }, []);

  const clearAll = () => {
    setTimestamps([]);
    setGenerationResult(null);
  };

  const autoGeneratePoints = async () => {
    if (!currentFileRef.current) {
      alert("Carregue um arquivo de áudio primeiro");
      return;
    }

    if (!audioProcessorRef.current) {
      alert("Processador de áudio não disponível");
      return;
    }

    setIsProcessing(true);
    setProcessingProgress(0);

    try {
      const onsetData = await audioProcessorRef.current.processAudio(
        currentFileRef.current,
        (progress) => setProcessingProgress(progress)
      );

      const timestamps = onsetData.map(onset => onset.time);
      setTimestamps(timestamps);

      const gameState = new GameState(onsetData, isMobile, settings);
      setGenerationResult({
        points: gameState.getPoints(),
        groups: gameState.getGroups(),
        settings: settings,
      });

      alert(`Detectados ${onsetData.length} pontos automaticamente!`);
    } catch (error) {
      console.error("Erro na auto-geração:", error);
      alert(error instanceof Error ? error.message : "Erro na auto-geração");
    } finally {
      setIsProcessing(false);
      setProcessingProgress(0);
    }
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

  const addPoint = (x: number, y: number, time: number) => {
    const newPoint = {
      id: `manual-${Date.now()}`,
      time: time * 1000,
      x,
      y,
      isActive: false,
      wasClicked: false,
      number: 1,
      groupNumber: 999,
      groupId: `manual-group-${Date.now()}`,
      type: "circle" as const,
      noteType: "mid" as const,
      noteStyle: "single" as const,
      requiredHits: undefined,
      hits: undefined,
      color: "#3b82f6",
      intensity: 1,
      spawnTime: performance.now(),
      isGroupComplete: false,
      isClickable: false,
      isNextInSequence: false,
    };

    setGenerationResult(prevResult => {
      if (!prevResult) {
        return {
          points: [newPoint],
          groups: [[newPoint]],
          settings: settings,
        };
      }

      return {
        ...prevResult,
        points: [...prevResult.points, newPoint].sort((a, b) => a.time - b.time),
        groups: [...prevResult.groups, [newPoint]],
      };
    });

    setTimestamps(prev => [...prev, time].sort((a, b) => a - b));
  };

  const removePoint = (pointId: string) => {
    setGenerationResult(prevResult => {
      if (!prevResult) return null;

      const pointToRemove = prevResult.points.find(p => p.id === pointId);
      if (!pointToRemove) return prevResult;

      const newPoints = prevResult.points.filter(p => p.id !== pointId);
      const newGroups = prevResult.groups
        .map(group => group.filter(p => p.id !== pointId))
        .filter(group => group.length > 0);

      setTimestamps(prev => prev.filter(t => Math.abs(t - pointToRemove.time / 1000) > 0.01));

      return {
        ...prevResult,
        points: newPoints,
        groups: newGroups,
      };
    });
  };

  const selectGroup = (groupIndex: number) => {
    setSelectedGroupIndex(groupIndex);
    setViewMode('group');
  };

  const navigateGroup = (direction: 'prev' | 'next') => {
    if (!generationResult) return;

    const totalGroups = generationResult.groups.length;
    if (totalGroups === 0) return;

    if (selectedGroupIndex === null) {
      setSelectedGroupIndex(0);
      setViewMode('group');
      return;
    }

    let newIndex = selectedGroupIndex;
    if (direction === 'prev') {
      newIndex = selectedGroupIndex > 0 ? selectedGroupIndex - 1 : totalGroups - 1;
    } else {
      newIndex = selectedGroupIndex < totalGroups - 1 ? selectedGroupIndex + 1 : 0;
    }

    setSelectedGroupIndex(newIndex);
  };

  const playGroup = () => {
    if (!audioRef.current || !generationResult || selectedGroupIndex === null) return;

    const group = generationResult.groups[selectedGroupIndex];
    if (!group || group.length === 0) return;

    const firstPoint = group[0];
    const startTime = (firstPoint.time / 1000) - 0.5; // Start 0.5s before first note

    audioRef.current.currentTime = Math.max(0, startTime);
    audioRef.current.play();
  };

  const showAllGroups = () => {
    setViewMode('all');
    setSelectedGroupIndex(null);
  };

  const improveLayout = () => {
    if (!generationResult) return;

    const improvedGroups = improvePointPositions(
      generationResult.groups,
      1, // normalized canvas width
      1, // normalized canvas height
      0.08 // minimum distance between points
    );

    const allImprovedPoints = improvedGroups.flat();

    setGenerationResult({
      ...generationResult,
      groups: improvedGroups,
      points: allImprovedPoints.sort((a, b) => a.time - b.time),
    });
  };

  const handleSettingsChange = (key: keyof GenerationSettings, value: number) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      currentFileRef.current = file;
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
      if (document.activeElement?.tagName === "INPUT") return;

      if (event.code === "Space") {
        event.preventDefault();
        recordTimestamp();
      }

      if (generationResult && viewMode === 'group') {
        if (event.code === "ArrowLeft") {
          event.preventDefault();
          navigateGroup('prev');
        }
        if (event.code === "ArrowRight") {
          event.preventDefault();
          navigateGroup('next');
        }
        if (event.code === "Enter") {
          event.preventDefault();
          playGroup();
        }
      }

      if (generationResult) {
        if (event.code === "KeyA") {
          event.preventDefault();
          showAllGroups();
        }
        if (event.code === "KeyG") {
          event.preventDefault();
          if (viewMode === 'all') {
            navigateGroup('next');
          }
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [generationResult, viewMode, selectedGroupIndex]);

  const downloadJson = () => {
    const dataToDownload =
      generationResult
        ? {
            settings: generationResult.settings,
            points: generationResult.points.map(point => ({
              id: point.id,
              time: point.time,
              x: point.x,
              y: point.y,
              number: point.number,
              groupNumber: point.groupNumber,
              groupId: point.groupId,
              noteType: point.noteType,
              noteStyle: point.noteStyle,
              color: point.color,
              intensity: point.intensity,
            })),
            groups: generationResult.groups.map(group =>
              group.map(point => ({
                id: point.id,
                time: point.time,
                x: point.x,
                y: point.y,
                number: point.number,
                groupNumber: point.groupNumber,
                groupId: point.groupId,
                noteType: point.noteType,
                noteStyle: point.noteStyle,
                color: point.color,
                intensity: point.intensity,
              }))
            ),
            metadata: {
              fileName,
              totalPoints: generationResult.points.length,
              totalGroups: generationResult.groups.length,
              exportDate: new Date().toISOString(),
            },
          }
        : {
            settings,
            timestamps,
            metadata: {
              fileName,
              totalTimestamps: timestamps.length,
              exportDate: new Date().toISOString(),
            },
          };

    const jsonString = JSON.stringify(dataToDownload, null, 2);
    const blob = new Blob([jsonString], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${fileName || "rhythm-data"}${
      generationResult ? "-processed" : "-timestamps"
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
                                        <div className="w-full space-y-2">
                      <Button
                        onClick={autoGeneratePoints}
                        disabled={!audioSrc || isProcessing}
                        className="w-full"
                      >
                        <Wand2 className="h-4 w-4 mr-2" />
                        {isProcessing ? "Processing..." : "Auto Generate"}
                      </Button>
                      {isProcessing && (
                        <div className="space-y-1">
                          <Progress value={processingProgress} className="w-full" />
                          <p className="text-xs text-center text-muted-foreground">
                            {processingProgress}% - Detecting rhythm points...
                          </p>
                        </div>
                      )}
                    </div>
                    <Button
                      onClick={generateGroups}
                      disabled={timestamps.length === 0}
                      className="w-full"
                      variant="outline"
                    >
                      Manual Generate
                    </Button>

                    {generationResult && (
                      <div className="space-y-2">
                        <div className="flex gap-1 w-full">
                          <Button
                            variant={editMode === 'view' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setEditMode('view')}
                            className="flex-1"
                          >
                            View
                          </Button>
                          <Button
                            variant={editMode === 'add' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setEditMode('add')}
                            className="flex-1"
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                          <Button
                            variant={editMode === 'remove' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setEditMode('remove')}
                            className="flex-1"
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                        </div>

                        <div className="flex gap-1 w-full">
                          <Button
                            variant={viewMode === 'all' ? 'default' : 'outline'}
                            size="sm"
                            onClick={showAllGroups}
                            className="flex-1"
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            All
                          </Button>
                          <Button
                            variant={viewMode === 'group' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => navigateGroup('next')}
                            className="flex-1"
                          >
                            <EyeOff className="h-4 w-4 mr-1" />
                            Groups
                          </Button>
                        </div>

                        {viewMode === 'group' && (
                          <div className="flex gap-1 w-full items-center">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => navigateGroup('prev')}
                              className="px-2"
                            >
                              <ChevronLeft className="h-4 w-4" />
                            </Button>

                            <div className="flex-1 text-center text-sm font-medium">
                              Group {(selectedGroupIndex || 0) + 1} / {generationResult.groups.length}
                            </div>

                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => navigateGroup('next')}
                              className="px-2"
                            >
                              <ChevronRight className="h-4 w-4" />
                            </Button>

                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={playGroup}
                              className="px-2"
                            >
                              <Play className="h-4 w-4" />
                            </Button>
                          </div>
                        )}
                      </div>
                    )}

                    {generationResult && (
                      <Button
                        onClick={improveLayout}
                        className="w-full"
                        variant="outline"
                      >
                        <Layout className="w-4 h-4 mr-2" />
                        Fix Layout
                      </Button>
                    )}

                    <Button
                      onClick={clearAll}
                      variant="destructive"
                      className="w-full"
                    >
                      <XCircle className="w-4 h-4 mr-2" />
                      Clear
                    </Button>
                    <Button
                      onClick={downloadJson}
                      disabled={timestamps.length === 0}
                      className="w-full"
                      variant="secondary"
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
                  <div className="flex items-center justify-between rounded-lg border p-3 shadow-sm">
                    <div className="space-y-0.5">
                        <Label>Show Grid</Label>
                        <CardDescription>
                            Display grid lines for better positioning.
                        </CardDescription>
                    </div>
                    <Switch
                      id="show-grid"
                      checked={showGrid}
                      onCheckedChange={setShowGrid}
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
                        <ul className="p-2 space-y-1">
                        {timestamps.map((time, index) => (
                            <li key={index} className="flex justify-between items-center text-sm">
                              <span>#{index + 1}</span>
                              <span className="font-mono">{time.toFixed(3)}s</span>
                            </li>
                        ))}
                        </ul>
                    </div>
                </AccordionContent>
             </AccordionItem>

             {generationResult && (
               <AccordionItem value="item-3">
                 <AccordionTrigger className="text-lg font-semibold px-4">
                   Generated Points ({generationResult.points.length})
                 </AccordionTrigger>
                 <AccordionContent>
                   <div className="space-y-4 p-4">
                     <div className="grid grid-cols-2 gap-4 text-sm">
                       <div className="space-y-2">
                         <div className="font-medium">Statistics</div>
                         <div>Total Points: {generationResult.points.length}</div>
                         <div>Total Groups: {generationResult.groups.length}</div>
                         <div>Avg Points/Group: {(generationResult.points.length / generationResult.groups.length).toFixed(1)}</div>
                       </div>
                       <div className="space-y-2">
                         <div className="font-medium">Note Types</div>
                         <div>Bass: {generationResult.points.filter(p => p.noteType === 'bass').length}</div>
                         <div>Mid: {generationResult.points.filter(p => p.noteType === 'mid').length}</div>
                         <div>Treble: {generationResult.points.filter(p => p.noteType === 'treble').length}</div>
                       </div>
                     </div>
                     <div className="h-48 overflow-y-auto rounded-md border">
                       <div className="p-2 space-y-1">
                         {generationResult.groups.map((group, groupIndex) => (
                           <div
                             key={groupIndex}
                             className={`border-l-2 pl-2 text-xs cursor-pointer hover:bg-muted/50 rounded p-1 transition-colors ${
                               selectedGroupIndex === groupIndex ? 'bg-muted' : ''
                             }`}
                             style={{ borderColor: group[0]?.color }}
                             onClick={() => selectGroup(groupIndex)}
                           >
                             <div className="font-medium flex justify-between items-center">
                               <span>Group {groupIndex + 1} ({group.length} points)</span>
                               <span className="text-xs text-muted-foreground">
                                 {(group[0]?.time / 1000).toFixed(1)}s
                               </span>
                             </div>
                             {group.slice(0, 3).map((point, pointIndex) => (
                               <div key={point.id} className="ml-2 text-muted-foreground">
                                 #{point.number} - {(point.time / 1000).toFixed(3)}s ({point.x.toFixed(3)}, {point.y.toFixed(3)})
                               </div>
                             ))}
                             {group.length > 3 && (
                               <div className="ml-2 text-muted-foreground">
                                 ... and {group.length - 3} more points
                               </div>
                             )}
                           </div>
                         ))}
                       </div>
                     </div>
                   </div>
                 </AccordionContent>
               </AccordionItem>
             )}
          </Accordion>
        </div>
        <div className="lg:col-span-2 h-full">
          <Card className="h-full flex flex-col">
            <CardHeader>
              <CardTitle>Interactive Preview</CardTitle>
              <CardDescription>
                Visual representation of the generated points. Use modes: View (drag to move), Add (click to create), Remove (click to delete).
                {audioSrc && " Play audio to see timing indicators."}
              </CardDescription>
              <div className="text-xs text-muted-foreground mt-2">
                <strong>Shortcuts:</strong> Space (record), A (show all), G (group mode), ←→ (navigate groups), Enter (play group)
              </div>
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
                      showGrid={showGrid}
                      editMode={editMode}
                      viewMode={viewMode}
                      selectedGroupIndex={selectedGroupIndex}
                      onPointPositionChange={handlePointPositionChange}
                      onPointAdd={addPoint}
                      onPointRemove={removePoint}
                    />
                )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
