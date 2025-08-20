'use client';

import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';

export function AuthDebug() {
  const { data: session, status, update } = useSession();
  const [logs, setLogs] = useState<string[]>([]);

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [...prev, `[${timestamp}] ${message}`]);
  };

  useEffect(() => {
    addLog(`Status: ${status}`);
    addLog(`Session: ${JSON.stringify(session, null, 2)}`);
  }, [session, status]);

  const handleUpdateSession = async () => {
    addLog('Forçando atualização da sessão...');
    try {
      const result = await update();
      addLog(`Resultado da atualização: ${JSON.stringify(result)}`);
    } catch (error) {
      addLog(`Erro na atualização: ${error}`);
    }
  };

  const handleGetSession = async () => {
    addLog('Obtendo sessão...');
    try {
      const response = await fetch('/api/auth/session');
      const data = await response.json();
      addLog(`Sessão da API: ${JSON.stringify(data, null, 2)}`);
    } catch (error) {
      addLog(`Erro ao obter sessão: ${error}`);
    }
  };

  const handleTestAuth = async () => {
    addLog('Testando autenticação...');
    try {
      const response = await fetch('/api/test-auth');
      const data = await response.json();
      addLog(`Teste de auth: ${JSON.stringify(data, null, 2)}`);
    } catch (error) {
      addLog(`Erro no teste de auth: ${error}`);
    }
  };

  const handleDebugConfig = async () => {
    addLog('Verificando configurações...');
    try {
      const response = await fetch('/api/debug-config');
      const data = await response.json();
      addLog(`Configurações: ${JSON.stringify(data, null, 2)}`);
    } catch (error) {
      addLog(`Erro ao verificar configurações: ${error}`);
    }
  };

  return (
    <Card className='w-full max-w-2xl'>
      <CardHeader>
        <CardTitle>Auth Debug</CardTitle>
      </CardHeader>
      <CardContent className='space-y-4'>
        <div className='flex gap-2 flex-wrap'>
          <Button onClick={handleUpdateSession} size='sm'>
            Update Session
          </Button>
          <Button onClick={handleGetSession} size='sm'>
            Get Session API
          </Button>
          <Button onClick={handleTestAuth} size='sm'>
            Test Auth
          </Button>
          <Button onClick={handleDebugConfig} size='sm'>
            Debug Config
          </Button>
        </div>

        <div className='space-y-2'>
          <h4 className='font-semibold'>Current State:</h4>
          <div className='bg-gray-900 p-2 rounded text-sm'>
            <div>Status: {status}</div>
            <div>Session: {session ? 'Present' : 'None'}</div>
            {session && (
              <div>
                User: {session.user?.name} ({session.user?.email})
              </div>
            )}
          </div>
        </div>

        <div className='space-y-2'>
          <h4 className='font-semibold'>Logs:</h4>
          <div className='bg-gray-900 p-2 rounded text-sm max-h-40 overflow-y-auto'>
            {logs.map((log, index) => (
              <div key={index} className='text-xs font-mono'>
                {log}
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
