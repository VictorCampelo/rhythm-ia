"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/app/components/ui/card";
import { Button } from "@/app/components/ui/button";
import { UploadCloud, Play, Lock, Info, Check } from "lucide-react";
import { useRouter } from "next/navigation";
import type React from "react";

interface UploadsTabProps {
  fileInput: React.RefObject<HTMLInputElement | null>;
  isLoggedIn: boolean;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  audioFile: File | null;
  startUploaded: () => void;
}

export function UploadsTab({
  fileInput,
  isLoggedIn,
  onFileUpload,
  audioFile,
  startUploaded,
}: UploadsTabProps) {
  const router = useRouter();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
      <div className="lg:col-span-2">
        <Card className="p-6 bg-slate-900/50 border border-gray-800">
          <CardHeader className="px-0 pt-0">
            <CardTitle className="text-xl font-bold text-white mb-2">Upload de Músicas</CardTitle>
            <p className="text-sm text-gray-400">
              Faça upload das suas músicas favoritas para jogar
            </p>
          </CardHeader>
          <CardContent className="px-0 pb-0">
            <div className="mt-4 space-y-4">
              <div className="flex items-center gap-4">
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => fileInput.current?.click()}
                  disabled={!isLoggedIn}
                  className="w-full bg-gradient-to-r from-purple-600/20 to-pink-600/20 border-purple-500/50 hover:from-purple-600/30 hover:to-pink-600/30"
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
                <Card className="bg-purple-950/30 border-purple-500/30">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold text-purple-300">{audioFile.name}</h4>
                        <p className="text-sm text-gray-400">
                          {(audioFile.size / (1024 * 1024)).toFixed(2)} MB
                        </p>
                      </div>
                      <Button
                        onClick={startUploaded}
                        className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500"
                      >
                        <Play className="mr-2 h-4 w-4" />
                        Jogar Agora
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="lg:col-span-1 space-y-6">
        {!isLoggedIn ? (
          <Card className="bg-gradient-to-br from-yellow-950/80 to-orange-950/80 border-orange-700/50 p-6 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-orange-500/20">
              <Lock className="h-6 w-6 text-yellow-400" />
            </div>
            <h3 className="mb-2 text-lg font-bold text-yellow-300">
              Upload Bloqueado
            </h3>
            <p className="mb-4 text-sm text-gray-400">
              Faça login para poder enviar suas próprias músicas.
            </p>
            <Button
              onClick={() => router.push('/auth/signin')}
              className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 font-bold text-white shadow-lg hover:shadow-yellow-500/20"
            >
              Fazer Login
            </Button>
          </Card>
        ) : (
          <Card className="bg-gradient-to-br from-purple-950/80 to-blue-950/80 border-blue-700/50 p-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-500/20">
                  <Info className="h-5 w-5 text-blue-400" />
                </div>
                <div>
                  <h3 className="font-bold text-blue-300">Dicas para Upload</h3>
                  <p className="text-sm text-gray-400">Para melhor experiência:</p>
                </div>
              </div>
              <ul className="space-y-2 text-sm text-gray-400">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-green-400" />
                  Use arquivos MP3 de alta qualidade
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-green-400" />
                  Tamanho máximo: 15MB
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-green-400" />
                  Evite músicas muito curtas
                </li>
              </ul>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
