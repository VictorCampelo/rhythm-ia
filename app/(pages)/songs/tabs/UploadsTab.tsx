"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check, Info, Lock, Play, UploadCloud } from "lucide-react";
import { useRouter } from "next/navigation";
import { DEBUG_MODE } from "@/constants/debug";
import { useState } from "react";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

interface UploadsTabProps {
  fileInput: React.RefObject<HTMLInputElement>;
  isLoggedIn: boolean;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  audioFile: File | null;
  startUploaded: (difficulty: string) => void;
}

export function UploadsTab({
  fileInput,
  isLoggedIn,
  onFileUpload,
  audioFile,
  startUploaded,
}: UploadsTabProps) {
  const router = useRouter();
  const [difficulty, setDifficulty] = useState("medium");

  return (
    <div className="h-full overflow-y-auto">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg font-bold text-white mb-2">
                Upload de Músicas
              </CardTitle>
              <p className="text-sm text-slate-400">
                Faça upload das suas músicas favoritas para jogar
              </p>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => fileInput.current?.click()}
                  disabled={!isLoggedIn && !DEBUG_MODE}
                  className="w-full bg-gradient-to-r from-purple-600/20 to-pink-600/20 border-purple-500/50 hover:from-purple-600/30 hover:to-pink-600/30 text-sm"
                >
                  <UploadCloud className="mr-2 h-5 w-5" />
                  Selecionar Arquivo
                </Button>
                <input
                  type="file"
                  accept="audio/*"
                  ref={fileInput}
                  onChange={onFileUpload}
                  className="hidden"
                />
              </div>

              {audioFile && (
                <div className="mt-4 space-y-4">
                  <RadioGroup
                    defaultValue="medium"
                    className="grid grid-cols-3 gap-4"
                    onValueChange={setDifficulty}
                  >
                    <div>
                      <RadioGroupItem value="easy" id="easy" className="peer sr-only" />
                      <Label
                        htmlFor="easy"
                        className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                      >
                        Fácil
                      </Label>
                    </div>
                    <div>
                      <RadioGroupItem
                        value="medium"
                        id="medium"
                        className="peer sr-only"
                      />
                      <Label
                        htmlFor="medium"
                        className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                      >
                        Médio
                      </Label>
                    </div>
                    <div>
                      <RadioGroupItem value="hard" id="hard" className="peer sr-only" />
                      <Label
                        htmlFor="hard"
                        className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                      >
                        Difícil
                      </Label>
                    </div>
                  </RadioGroup>
                  <Card className="bg-purple-950/30 border-purple-500/30">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-semibold text-purple-300 text-sm">
                            {audioFile.name}
                          </h4>
                          <p className="text-xs text-slate-400">
                            {(audioFile.size / (1024 * 1024)).toFixed(2)} MB
                          </p>
                        </div>
                        <Button
                          onClick={() => startUploaded(difficulty)}
                          size="sm"
                          className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-xs"
                        >
                          <Play className="mr-2 h-4 w-4" />
                          Jogar Agora
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-1 space-y-4">
          {!isLoggedIn ? (
            <Card className="bg-gradient-to-br from-yellow-950/80 to-orange-950/80 border-orange-700/50 p-4 text-center">
              <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-orange-500/20">
                <Lock className="h-5 w-5 text-yellow-400" />
              </div>
              <h3 className="mb-2 text-base font-bold text-yellow-300">
                Upload Bloqueado
              </h3>
              <p className="mb-4 text-sm text-slate-400">
                Faça login para poder enviar suas próprias músicas.
              </p>
              <Button
                onClick={() => router.push('/auth/signin')}
                size="sm"
                className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 font-bold text-white shadow-lg hover:shadow-yellow-500/20 text-sm"
              >
                Fazer Login
              </Button>
            </Card>
          ) : (
            <Card className="bg-gradient-to-br from-purple-950/80 to-blue-950/80 border-blue-700/50 p-4">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-500/20">
                    <Info className="h-4 w-4 text-blue-400" />
                  </div>
                  <div>
                    <h3 className="font-bold text-blue-300 text-sm">Dicas para Upload</h3>
                    <p className="text-xs text-slate-400">Para melhor experiência:</p>
                  </div>
                </div>
                <ul className="space-y-2 text-xs text-slate-400">
                  <li className="flex items-center gap-2">
                    <Check className="h-3 w-3 text-green-400" />
                    Use arquivos MP3 de alta qualidade
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-3 w-3 text-green-400" />
                    Tamanho máximo: 15MB
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-3 w-3 text-green-400" />
                    Evite músicas muito curtas
                  </li>
                </ul>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
