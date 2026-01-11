# Documentação Funcional: Conversão de Músicas Criadas pelo Usuário para Músicas do Sistema

## 1. Visão Geral

Este documento descreve o processo de conversão de músicas criadas pelos usuários no Studio do Rhyffy para músicas integradas ao sistema principal do jogo. O objetivo é permitir que músicas criadas pelos usuários sejam tratadas como músicas regulares do sistema, podendo ser jogadas, avaliadas e integradas às funcionalidades existentes como placares, conquistas e modos de jogo.

## 2. Arquitetura Atual

### 2.1 Estrutura de Dados

Atualmente, temos duas coleções principais para músicas:

1. **Coleção Principal (`musics`)**: Músicas oficiais do sistema
2. **Coleção de Usuários (`userMusics`)**: Músicas criadas pelos usuários no Studio

As músicas criadas no Studio são armazenadas na coleção `userMusics` com a seguinte estrutura:

```typescript
interface UserMusic {
  songId: string;
  title: string;
  artist: string;
  genre: string;
  bpm?: number;
  duration?: number;
  musicUrl: string; // URL do arquivo de áudio
  imageUrl: string; // URL da imagem de capa
  jsonUrl: string; // URL do arquivo JSON com os dados dos pontos/notas
  tags?: string[];
  playCount?: number;
  averageScore?: number;
  isPublic: boolean; // Define se é visível para outros usuários
  isStudioCreated: boolean; // Indica que foi criada no Studio
  creatorEmail: string; // Email do criador
  isProcessed: boolean; // Indica se já foi completamente processada
  status: string; // Status (draft, published, etc.)
  releaseDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}
```

### 2.2 Fluxo Atual

1. Usuário cria música no Studio
2. Música é salva na coleção `userMusics` via `/api/studio/save`
3. Música aparece na coleção pessoal do usuário
4. Música pode ser editada e reproduzida apenas pelo criador
5. Música pode ser marcada como pública para outros usuários

## 3. Requisitos para Conversão

### 3.1 Critérios de Qualificação

Para uma música do usuário ser elegível para conversão ao sistema principal, ela deve atender aos seguintes critérios:

1. **Status de Publicação**: A música deve estar com `isPublic: true`
2. **Qualidade Técnica**: A música deve ter sido validada quanto a qualidade do áudio e dos padrões rítmicos
3. **Conformidade de Conteúdo**: A música deve passar por moderação para garantir conformidade com as diretrizes da plataforma
4. **Popularidade Mínima**: A música deve ter um número mínimo de plays e avaliações positivas
5. **Origem Legítima**: O conteúdo deve ser original ou ter direitos autorais claros

### 3.2 Processo de Conversão

O processo de conversão envolve:

1. Validação técnica da música
2. Verificação de conformidade com diretrizes
3. Cópia dos dados da música da coleção `userMusics` para `musics`
4. Atualização dos metadados para integração completa
5. Preservação do crédito ao criador original

## 4. Especificações Técnicas

### 4.1 Nova API: `/api/admin/convert-user-music`

Endpoint para conversão de música de usuário para música do sistema.

**Método**: POST
**Autenticação**: Requer permissão de administrador
**Endpoint**: `/api/admin/convert-user-music`

#### Request Body:

```json
{
  "songId": "string", // ID da música na coleção userMusics
  "approveForSystem": true, // Se deve ser adicionada ao sistema principal
  "addToSeasonId": "string", // ID da temporada para inclusão (opcional)
  "moderationNotes": "string", // Notas do moderador
  "conversionReason": "string" // Motivo da conversão (curadoria, destaque, etc.)
}
```

#### Response:

```json
{
  "success": boolean,
  "message": string,
  "convertedMusic": {
    "songId": "string",
    "originalUserId": "string",
    "systemMusicId": "string",
    "conversionDate": "datetime"
  }
}
```

### 4.2 Serviço de Conversão

Novo serviço `MusicConversionService` para gerenciar o processo:

```typescript
export class MusicConversionService {
  /**
   * Converte uma música de usuário para música do sistema
   */
  static async convertUserMusicToSystemMusic(
    adminEmail: string,
    songId: string,
    addToSeasonId?: string,
    moderationNotes?: string,
    conversionReason?: string
  ): Promise<ConversionResult> {
    // 1. Validar permissões de admin
    // 2. Buscar música original na coleção userMusics
    // 3. Validar critérios de conversão
    // 4. Criar entrada na coleção musics
    // 5. Atualizar status da música original
    // 6. Registrar histórico de conversão
  }

  /**
   * Valida se uma música atende aos critérios de conversão
   */
  static async validateConversionEligibility(
    songId: string
  ): Promise<ValidationResult> {
    // Verificar critérios de qualificação
  }

  /**
   * Obtém músicas elegíveis para conversão
   */
  static async getEligibleUserMusics(
    criteria: ConversionCriteria
  ): Promise<UserMusic[]> {
    // Consultar músicas públicas que atendem aos critérios
  }
}
```

### 4.3 Estrutura de Dados Alvo

Após conversão, a música na coleção `musics` terá esta estrutura expandida:

```typescript
interface ConvertedMusic extends Music {
  // ... campos originais de Music ...

  // Campos específicos para músicas convertidas
  originalCreatorId: string; // ID do usuário que criou originalmente
  originalCreatorEmail: string; // Email do criador original
  convertedFromUserMusic: boolean; // Indica que foi convertida de userMusics
  conversionDate: Date; // Data da conversão
  conversionReason: string; // Motivo da conversão
  originalSongId: string; // ID original na coleção userMusics
  creatorAttribution: string; // Forma de atribuição ao criador

  // Campos para integração completa
  isFeatured: boolean; // Se é destaque no sistema
  featuredOrder?: number; // Ordem para destaque
  editorialNotes?: string; // Notas editoriais sobre a música
  communityRating?: number; // Avaliação média da comunidade
}
```

## 5. Processo de Integração

### 5.1 Etapas de Conversão

1. **Validação Inicial**
   - Verificar se a música existe e é pública
   - Validar formato e qualidade dos arquivos
   - Checar conformidade com diretrizes

2. **Cópia e Transformação**
   - Copiar dados da coleção `userMusics`
   - Transformar para o formato da coleção `musics`
   - Gerar novos IDs e URLs se necessário

3. **Integração ao Sistema**
   - Adicionar à coleção `musics`
   - Atualizar índices e caches
   - Integrar com temporadas se aplicável

4. **Notificação e Atribuição**
   - Notificar criador original
   - Atribuir créditos apropriadamente
   - Atualizar estatísticas do criador

### 5.2 Transação e Segurança

O processo de conversão deve ser transacional:

```typescript
async function convertUserMusicToSystemMusic(...) {
  const session = client.startSession();

  try {
    await session.withTransaction(async () => {
      // 1. Validar música original
      // 2. Criar cópia na coleção principal
      // 3. Atualizar status da música original
      // 4. Registrar histórico
      // 5. Atualizar estatísticas
    });
  } finally {
    await session.endSession();
  }
}
```

## 6. Medidas de Segurança

### 6.1 Controle de Acesso

- Apenas administradores podem iniciar conversões
- Logs detalhados de todas as operações
- Auditoria de mudanças nos dados das músicas

### 6.2 Prevenção de Abuso

- Limite de conversões por período
- Monitoramento de padrões suspeitos
- Validação humana para todas as conversões

### 6.3 Proteção de Dados

- Preservação de direitos autorais
- Proteção de informações pessoais
- Backup dos dados originais

## 7. Integração com Funcionalidades Existentes

### 7.1 Placares e Estatísticas

- Músicas convertidas mantêm histórico de plays e pontuações
- Líderes antigos são preservados
- Novas pontuações contam para o sistema principal

### 7.2 Conquistas e Desafios

- Conquistas baseadas na música são ativáveis após conversão
- Desafios diários/semanais podem incluir músicas convertidas
- Sistemas de progresso reconhecem as músicas convertidas

### 7.3 Temporadas e Eventos

- Músicas convertidas podem ser incluídas em temporadas
- Eventos especiais podem destacar músicas da comunidade
- Integração com sistemas de recompensa

## 8. Interface de Administração

### 8.1 Painel de Curadoria

Nova página `/admin/music-curation` com:

- Lista de músicas elegíveis para conversão
- Filtros por popularidade, qualidade, data
- Pré-visualização e teste das músicas
- Interface de aprovação/rejeição

### 8.2 Ferramentas de Moderação

- Sistema de classificação por qualidade
- Verificação automática de diretrizes
- Integração com ferramentas de moderação existentes

## 9. Considerações Técnicas

### 9.1 Performance

- Indexação adequada nas coleções
- Caching de músicas convertidas
- Paginação eficiente nas consultas

### 9.2 Escalabilidade

- Processamento em lote para múltiplas conversões
- Filas para processamento assíncrono
- Monitoramento de uso e desempenho

### 9.3 Manutenção

- Scripts de reversão para conversões problemáticas
- Ferramentas de migração para futuras alterações
- Documentação completa do processo

## 10. Casos de Uso

### 10.1 Música Destaque da Comunidade

1. Usuário cria música no Studio
2. Música se torna popular entre os jogadores
3. Administradores identificam música elegível
4. Música é convertida para o sistema principal
5. Música é adicionada a temporada especial
6. Criador recebe reconhecimento e recompensas

### 10.2 Curadoria Editorial

1. Equipe editorial identifica músicas de qualidade
2. Músicas são revisadas quanto a conformidade
3. Aprovação é dada para conversão
4. Músicas são integradas com destaque editorial
5. Comunidade é informada sobre novas adições

## 11. Testes e Validação

### 11.1 Testes Automatizados

- Testes unitários para o serviço de conversão
- Testes de integração para o fluxo completo
- Testes de segurança e controle de acesso

### 11.2 Validação Manual

- Testes manuais de ponta a ponta
- Validação de integração com funcionalidades existentes
- Verificação de preservação de dados e estatísticas

## 12. Implantação

### 12.1 Faseamento

1. Implementação do serviço e API
2. Testes em ambiente de desenvolvimento
3. Implantação em ambiente de testes
4. Liberação controlada para administradores
5. Monitoramento e ajustes
6. Expansão para uso geral se apropriado

### 12.2 Rollback

- Plano de reversão em caso de problemas
- Scripts para desfazer conversões
- Procedimentos de contingência

---

Esta documentação fornece a base técnica e funcional para a implementação do sistema de conversão de músicas criadas pelos usuários para músicas integradas ao sistema principal do jogo Rhyffy.
