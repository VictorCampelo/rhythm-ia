# Planejamento de Feature: Studio Evolution (Salvamento e Coleções)

Este documento detalha o plano para permitir que usuários salvem, gerenciem e compartilhem músicas criadas no Studio.

## 1. Visão Geral

Atualmente, o Studio permite a geração e edição de mapas de notas, mas não oferece uma forma nativa de persistência no banco de dados vinculada ao perfil do usuário. A nova funcionalidade permitirá salvar criações na "Minha Coleção", definir visibilidade pública, associar imagens de fundo e editar posteriormente.

## 2. Mudanças no Banco de Dados (MongoDB)

A interface `Music` em `@/app/lib/types/collections.ts` precisa ser expandida:

```typescript
export interface Music {
  // ... campos existentes mantidos
  ownerId?: string; // ID do usuário que criou a música
  isPublic: boolean; // Flag para exibição na lista pública/comunidade
  status: 'draft' | 'published'; // Estado da música
  version: number; // Controle de versão para edições
  tags?: string[]; // Tags para busca (e.g., 'seasons', 'community')
  originalMusicId?: string; // Se for um remix/versão de outra música

  // Metadados de temporada (opcional)
  isSeasonal?: boolean;
  seasonId?: string;

  // Campos adicionais para criação via Studio
  studioData?: {
    originalAudioUrl?: string; // URL do áudio original usado
    generationSettings?: any; // Configurações usadas na geração
    editHistory?: {
      timestamp: Date;
      changes: string;
      userId: string;
    }[];
  };
}
```

## 3. Fluxos de Usuário

### A. Salvamento e Publicação

1. **Configuração Final:** No Studio, o usuário clica em "Salvar na Coleção".
2. **Modal de Metadados:**
   - Upload de Imagem de Fundo (preview imediato).
   - Título, Artista, Gênero.
   - Toggle "Tornar Pública".
   - Seleção de Dificuldade.
3. **Persistência:** O sistema faz upload do MP3 (se novo), Imagem e JSON para o storage (e.g., S3/Uploadthing) e salva a referência no MongoDB.

### B. Jogar Própria Criação

- Uma nova aba "Minha Coleção" em `/songs` listará as músicas onde `ownerId === currentUserId`.
- Ao clicar em "Jogar", o fluxo segue o padrão existente, mas carregando os assets recém-criados.

### C. Edição Posterior

- Na lista da coleção, um botão "Editar no Studio" recarrega o estado completo (JSON, áudio e imagem) no editor.

## 4. Novas Telas e Componentes

### 1. Studio: Painel de Upload/Configuração

- Componente `StudioSaveModal`: Formulário para definir metadados e upload de imagem.
- Integração com o background do canvas: Ao subir a imagem no Studio, ela deve aparecer como fundo do preview, simulando a experiência real do jogo.

### 2. Página: Minha Coleção (`/app/(pages)/(main)/profile/collection/page.tsx`)

- Grid de cards de música.
- Filtros: "Públicas", "Privadas", "Drafts".
- Ações: Jogar, Editar, Excluir, Compartilhar.

### 3. Integração com Seasons

- Admin Tool: Interface para selecionar músicas públicas (`isPublic: true`) e associá-las a uma `Season` ativa.

## 5. Roadmap de Implementação

1. **Sprint 1: Persistência Base**
   - Atualizar schema e criar API routes `POST /api/songs/save`.
   - Implementar upload de JSON e Imagem no modal do Studio.

2. **Sprint 2: Gerenciamento**
   - Criar página "Minha Coleção".
   - Implementar lógica de carregamento do Studio via `songId` para edição.

3. **Sprint 3: Comunidade e Seasons**
   - Implementar flag `isPublic` na listagem global de músicas.
   - Criar fluxo de curadoria para Seasons.

## 6. Especificações Técnicas Detalhadas de Implementação

### A. Atualização do Schema do Banco de Dados

#### Extensão da Interface `Music`:

```typescript
// Adicionar à interface Music existente em @/app/lib/types/collections.ts
export interface Music {
  // ... campos existentes mantidos

  // Novos campos para Studio/Save functionality
  ownerId?: string; // ID do usuário criador
  isPublic: boolean; // Flag para listagem pública
  status: 'draft' | 'published'; // Estado da música
  version: number; // Controle de versão para edições
  tags?: string[]; // Tags para busca e categorização
  originalMusicId?: string; // Para remixes/versões

  // Metadados de temporada
  isSeasonal?: boolean;
  seasonId?: string;

  // Campos adicionais para criação via Studio
  studioData?: {
    originalAudioUrl?: string; // URL do áudio original usado
    generationSettings?: any; // Configurações usadas na geração
    editHistory?: {
      timestamp: Date;
      changes: string;
      userId: string;
    }[];
  };
}
```

#### Nova Coleção: `userMusicUploads` (já existe, mas precisa de campos adicionais)

- `ownerId`: string (referência ao usuário)
- `isPublic`: boolean
- `status`: 'draft' | 'published'
- `version`: number
- `studioJsonUrl`: string (para dados do Studio)
- `backgroundImageUrl`: string (opcional)

### B. APIs Necessárias

#### 1. POST `/api/studio/save`

**Responsabilidades:**

- Receber dados do Studio (JSON, imagem, metadados)
- Validar permissões do usuário
- Upload dos arquivos para storage
- Criar/atualizar registro na coleção `musics`
- Retornar ID da música salva

**Request Body:**

```typescript
{
  title: string;
  artist: string;
  genre: string;
  difficulty: 'easy' | 'medium' | 'hard';
  isPublic: boolean;
  tags?: string[];
  studioData: {
    jsonData: object;        // Dados JSON do Studio
    generationSettings: object;
    timestamps: number[];
  };
  backgroundImage?: File;    // Imagem opcional
  originalAudioUrl?: string; // Se baseado em upload existente
}
```

**Response:**

```typescript
{
  success: true;
  musicId: string;
  musicUrl: string;
  jsonUrl: string;
  imageUrl?: string;
}
```

#### 2. GET `/api/user/collection`

**Responsabilidades:**

- Listar músicas criadas pelo usuário atual
- Suportar filtros (status, público/privado)
- Incluir estatísticas de jogo

**Query Parameters:**

- `status`: 'draft' | 'published' | 'all'
- `isPublic`: boolean | 'all'
- `page`: number
- `limit`: number

#### 3. POST `/api/studio/load/:musicId`

**Responsabilidades:**

- Carregar dados de uma música salva para edição no Studio
- Verificar permissões (só o dono pode editar)
- Retornar todos os dados necessários para restaurar o estado do Studio

### C. Componentes React

#### 1. `StudioSaveModal` (Novo)

**Localização:** `@/app/(pages)/(main)/studio/components/StudioSaveModal.tsx`

**Props:**

```typescript
interface StudioSaveModalProps {
  isOpen: boolean;
  onClose: () => void;
  studioData: {
    jsonData: object;
    generationSettings: object;
    timestamps: number[];
  };
  onSaveSuccess: (musicId: string) => void;
}
```

**Funcionalidades:**

- Formulário para metadados (título, artista, gênero)
- Upload de imagem de fundo com preview
- Toggle público/privado
- Validação de campos obrigatórios
- Loading states e error handling

#### 2. `MyCollectionPage` (Novo)

**Localização:** `@/app/(pages)/(main)/profile/collection/page.tsx`

**Estrutura:**

```tsx
// Grid de cards de música
// Filtros por status e visibilidade
// Ações: Jogar, Editar, Compartilhar, Excluir
// Modal de confirmação para exclusão
// Pagination se necessário
```

#### 3. Modificações no `StudioClient`

**Adicionar ao client.tsx:**

- Estado para `backgroundImageUrl`
- Função `handleImageUpload`
- Integração com `StudioSaveModal`
- Botão "Salvar na Coleção"

## 7. Considerações Técnicas

- **Background Images:** No Studio, o `StudioPreviewCanvas` deve aceitar uma `backgroundImageUrl` prop para refletir a mudança visual instantaneamente.
- **Storage:** Garantir que o storage suporte versionamento ou que nomes de arquivos incluam timestamps para evitar cache de versões antigas durante a edição.
- **Performance:** O JSON das músicas pode crescer; considerar compressão se necessário.
- **Validação:** Implementar validação rigorosa nos campos obrigatórios e tipos de arquivo aceitos.
- **Permissões:** Garantir que apenas o dono da música possa editá-la ou excluí-la.
- **Versionamento:** Manter histórico de edições para possível rollback futuro.
