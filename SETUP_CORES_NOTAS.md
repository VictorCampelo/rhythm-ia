# Sistema de Cores das Notas - Guia Completo

## 🎨 Visão Geral

Sistema simplificado para compra e personalização de cores das 3 formas de notas do jogo:

- **Círculo** (shape 0)
- **Triângulo** (shape 1)
- **Hexágono** (shape 2)

## 📋 Passo a Passo para Configurar

### 1. Popular o Banco de Dados

Execute o seed para adicionar os pacotes de cores ao banco:

```bash
# Via API
POST http://localhost:3000/api/seeds/seed-themes
```

Isso criará 5 pacotes de cores:

- **COLOR_NEON** - 5.000 pontos (Rare)
- **COLOR_CYBER** - 7.500 pontos (Epic)
- **COLOR_SUNSET** - 5.000 pontos (Rare)
- **COLOR_OCEAN** - 7.500 pontos (Epic)
- **COLOR_ROYAL** - 10.000 pontos (Legendary)

### 2. Como Funciona

#### Fluxo de Compra:

1. Usuário acessa `/store`
2. Clica na aba "Colors" (Sparkles icon)
3. Vê os pacotes de cores disponíveis (carregados dinamicamente do banco)
4. Clica em "Purchase" no tema desejado
5. Sistema chama `POST /api/store/purchase` com `itemId: "COLOR_NEON"` (exemplo)
6. Se bem-sucedido, adiciona `COLOR_NEON` ao array `users.premiumFeatures`

#### Fluxo de Seleção:

1. Usuário acessa `/settings` (link no Navbar com ícone Palette)
2. Vê todos os temas (owned vs locked)
3. Clica no tema desejado (se possui)
4. Sistema salva em `user.preferences.activeThemeId`
5. Página recarrega e tema é aplicado

#### Fluxo no Jogo:

1. `GameAccessContext` carrega ao iniciar o app
2. Busca `user.preferences` via `GET /api/user/preferences`
3. Valida se `activeThemeId` está em `premiumFeatures`
4. Se não possui, usa tema `DEFAULT`
5. Disponibiliza via `useGameAccess()` hook

## 🔧 Estrutura Técnica

### Arquivos Principais

**Tipos:**

- `app/lib/types/game-theme.ts` - Interfaces simplificadas

**Constantes:**

- `app/constants/game-themes.ts` - Definição dos 6 temas de cores

**API:**

- `app/api/user/preferences/route.ts` - GET/PATCH preferências
- `app/api/seeds/seed-themes/route.ts` - Seed dos pacotes
- `app/api/premium-features/route.ts` - Lista features do banco

**Contexto:**

- `app/contexts/GameAccessContext.tsx` - Provider principal
- `app/hooks/use-game-access.ts` - Hook de acesso

**UI:**

- `app/(pages)/(main)/settings/page.tsx` - Página de configurações
- `app/(pages)/(main)/store/components/ColorThemesTab.tsx` - Tab da loja

### Mapeamento de IDs

**Banco de Dados → Temas:**

```typescript
premiumFeatures: ['COLOR_NEON'] → theme.id: 'NEON'
premiumFeatures: ['COLOR_CYBER'] → theme.id: 'CYBER'
premiumFeatures: ['COLOR_SUNSET'] → theme.id: 'SUNSET'
premiumFeatures: ['COLOR_OCEAN'] → theme.id: 'OCEAN'
premiumFeatures: ['COLOR_ROYAL'] → theme.id: 'ROYAL'
```

**Tema DEFAULT é sempre disponível (não requer compra)**

## 🎮 Usando no Código

```typescript
import { useGameAccess } from '@/hooks/use-game-access';

function MyComponent() {
  const { theme, hasThemeAccess } = useGameAccess();

  // Acessar cores das 3 formas
  const circleColor = theme.colors.circle; // '#ef4444' (default) ou cor do tema ativo
  const triangleColor = theme.colors.triangle; // '#3b82f6' (default)
  const hexagonColor = theme.colors.hexagon; // '#10b981' (default)

  // Verificar acesso
  if (hasThemeAccess('NEON')) {
    // Usuário possui tema Neon
  }
}
```

## 🎨 Temas Disponíveis

### DEFAULT (Gratuito)

- Círculo: `#ef4444` (vermelho)
- Triângulo: `#3b82f6` (azul)
- Hexágono: `#10b981` (verde)

### NEON (5k pontos - Rare)

- Círculo: `#ff006e` (rosa neon)
- Triângulo: `#00f5ff` (ciano neon)
- Hexágono: `#39ff14` (verde neon)

### CYBER (7.5k pontos - Epic)

- Círculo: `#06b6d4` (ciano)
- Triângulo: `#8b5cf6` (roxo)
- Hexágono: `#f59e0b` (laranja)

### SUNSET (5k pontos - Rare)

- Círculo: `#f97316` (laranja)
- Triângulo: `#fbbf24` (amarelo)
- Hexágono: `#fb923c` (laranja claro)

### OCEAN (7.5k pontos - Epic)

- Círculo: `#0891b2` (azul escuro)
- Triângulo: `#06b6d4` (ciano)
- Hexágono: `#22d3ee` (ciano claro)

### ROYAL (10k pontos - Legendary)

- Círculo: `#eab308` (dourado)
- Triângulo: `#fbbf24` (amarelo)
- Hexágono: `#fde047` (amarelo claro)

## 🔄 Integração com GameCanvas

Para aplicar as cores no jogo, atualize `draw-circle.ts`:

```typescript
import { useGameAccess } from '@/hooks/use-game-access';

// No componente GameCanvas
const { theme } = useGameAccess();

// Mapear shape (0, 1, 2) para cores
const shape = groupNumber % 3;
const shapeColors = [
  theme.colors.circle,
  theme.colors.triangle,
  theme.colors.hexagon,
];
const color = shapeColors[shape];

// Usar 'color' em vez de point.color hardcoded
```

## ✅ Checklist de Verificação

- [ ] Executou `POST /api/seeds/seed-themes`
- [ ] Temas aparecem na aba "Colors" da `/store`
- [ ] Consegue comprar um tema (deduz pontos)
- [ ] Tema comprado aparece desbloqueado em `/settings`
- [ ] Consegue selecionar o tema em `/settings`
- [ ] Página recarrega e tema permanece ativo
- [ ] `useGameAccess()` retorna o tema correto

## 🐛 Troubleshooting

**Temas não aparecem na loja:**

- Verifique se executou o seed
- Confirme que `/api/premium-features` retorna os COLOR\_\* items

**Não consegue comprar:**

- Verifique se tem pontos suficientes
- Confirme que `StoreService.purchasePremiumFeature` aceita COLOR\_\* IDs

**Tema não salva:**

- Verifique se `/api/user/preferences` está funcionando
- Confirme que `user.preferences.activeThemeId` está sendo salvo no MongoDB

**Tema não carrega no jogo:**

- Verifique se `GameAccessContext` está no layout
- Confirme que `useGameAccess()` está sendo chamado
- Verifique se o tema está em `premiumFeatures` do usuário

## 📝 Notas Importantes

1. O sistema usa `COLOR_*` (uppercase) no banco de dados
2. Os temas usam IDs simples (`NEON`, `CYBER`) no código
3. O mapeamento é feito no `GameAccessContext`
4. Tema DEFAULT nunca requer compra
5. Se usuário não possui tema selecionado, usa DEFAULT automaticamente
