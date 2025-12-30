# 🎯 Sistema de Anúncios - Implementação Completa

## 📋 Visão Geral

Este documento descreve a implementação completa do sistema de anúncios no Rhyffy, incluindo anúncios de página inteira antes de iniciar músicas e em pontos estratégicos da aplicação.

## 🚀 Funcionalidades Implementadas

### ✅ **Anúncios de Página Inteira**

- **Página de Jogo**: Anúncio antes de iniciar cada música
- **Página de Músicas**: Anúncio ao selecionar música/dificuldade
- **Página Principal**: Anúncio ao clicar "Começar a Jogar"

### ✅ **Sistema Inteligente de Frequência**

- Controle de intervalo mínimo entre anúncios
- Limite máximo de anúncios por sessão
- Timer de espera antes de permitir pular
- Persistência de dados no localStorage

### ✅ **Integração com Google AdSense**

- Meta tag configurada no layout principal
- Script de AdSense carregado automaticamente
- Slots de anúncio configuráveis

## 🏗️ Arquitetura do Sistema

### **Componentes Principais**

#### 1. **FullPageAd** (`app/components/ads/FullPageAd.tsx`)

```tsx
interface FullPageAdProps {
  onAdComplete: () => void;
  onAdSkip?: () => void;
  showSkipAfter?: number;
}
```

**Características:**

- Anúncio de página inteira responsivo
- Timer de contagem regressiva
- Botão de pular (após tempo mínimo)
- Botão de continuar
- Container para Google AdSense

#### 2. **useAds Hook** (`app/hooks/useAds.ts`)

```tsx
interface UseAdsOptions {
  minInterval?: number; // segundos entre anúncios
  maxAdsPerSession?: number;
}
```

**Funcionalidades:**

- Controle de frequência de anúncios
- Gerenciamento de sessão
- Persistência no localStorage
- Habilitação/desabilitação dinâmica

### **Configuração** (`app/config/ads.ts`)

```tsx
export const AD_CONFIG = {
  publisherId: 'ca-pub-2896676192948976',
  slots: {
    game: 'YOUR_GAME_AD_SLOT',
    songs: 'YOUR_SONGS_AD_SLOT',
    home: 'YOUR_HOME_AD_SLOT',
  },
  timing: {
    game: { minInterval: 180, maxAdsPerSession: 5 },
    songs: { minInterval: 300, maxAdsPerSession: 3 },
    home: { minInterval: 600, maxAdsPerSession: 1 },
  },
};
```

## 🔧 Como Configurar

### **1. Configurar Slots do Google AdSense**

Substitua os placeholders no arquivo `app/config/ads.ts`:

```tsx
slots: {
  game: 'ca-pub-2896676192948976:YOUR_ACTUAL_SLOT_ID',
  songs: 'ca-pub-2896676192948976:YOUR_ACTUAL_SLOT_ID',
  home: 'ca-pub-2896676192948976:YOUR_ACTUAL_SLOT_ID',
}
```

### **2. Ajustar Configurações de Tempo**

```tsx
timing: {
  game: {
    minInterval: 180, // 3 minutos entre anúncios
    maxAdsPerSession: 5, // máximo 5 anúncios por sessão
    showSkipAfter: 5, // permitir pular após 5 segundos
  }
}
```

### **3. Personalizar Aparência**

```tsx
display: {
  skipButton: true, // mostrar botão de pular
  countdownTimer: true, // mostrar timer
  continueButton: true, // mostrar botão continuar
  adNotice: true, // mostrar aviso de anúncio
}
```

## 📱 Pontos de Integração

### **1. Página de Jogo** (`/game`)

- **Localização**: Entre loading e countdown
- **Frequência**: A cada nova música
- **Configuração**: `AD_CONFIG.timing.game`

### **2. Página de Músicas** (`/songs`)

- **Localização**: Antes de navegar para o jogo
- **Frequência**: A cada seleção de música
- **Configuração**: `AD_CONFIG.timing.songs`

### **3. Página Principal** (`/`)

- **Localização**: Antes de navegar para `/songs`
- **Frequência**: A cada visita
- **Configuração**: `AD_CONFIG.timing.home`

## 🌍 Internacionalização

O sistema de anúncios está completamente internacionalizado com suporte para:

- 🇺🇸 **Inglês** (`messages/en/ads.json`)
- 🇧🇷 **Português** (`messages/pt/ads.json`)
- 🇪🇸 **Espanhol** (`messages/es/ads.json`)
- 🇯🇵 **Japonês** (`messages/ja/ads.json`)
- 🇨🇳 **Chinês** (`messages/zh/ads.json`)

### **Chaves de Tradução Disponíveis:**

```json
{
  "skip": "Pular",
  "waiting": "Aguarde",
  "continueToGame": "Continuar para o Jogo",
  "adNotice": "Anúncio - Apoie nosso jogo assistindo este anúncio"
}
```

## 📊 Monitoramento e Analytics

### **Eventos Rastreados:**

- `ad_shown`: Anúncio exibido
- `ad_skipped`: Anúncio pulado
- `ad_completed`: Anúncio visualizado completamente
- `ad_frequency_limit`: Limite de frequência atingido

### **Dados Persistidos:**

- `lastAdTime`: Timestamp do último anúncio
- `adsShownThisSession`: Contador de anúncios na sessão

## 🚨 Solução de Problemas

### **Anúncio não aparece:**

1. Verificar se `shouldShowAd()` retorna `true`
2. Confirmar se não atingiu limite de sessão
3. Verificar intervalo mínimo entre anúncios

### **Erro de carregamento do AdSense:**

1. Verificar se o script está carregado
2. Confirmar se o slot ID está correto
3. Verificar se a conta AdSense está ativa

### **Anúncio não é responsivo:**

1. Verificar configurações em `AD_CONFIG.responsive`
2. Testar em diferentes tamanhos de tela
3. Verificar CSS do componente `FullPageAd`

## 🔒 Considerações de Privacidade

- **LocalStorage**: Apenas dados de frequência de anúncios
- **Cookies**: Não são utilizados pelo sistema
- **Rastreamento**: Apenas eventos básicos de anúncio
- **GDPR**: Sistema preparado para conformidade

## 📈 Otimizações Recomendadas

### **Performance:**

- Lazy loading de componentes de anúncio
- Debounce em mudanças de estado
- Memoização de configurações

### **UX:**

- Animações suaves de transição
- Feedback visual durante carregamento
- Fallback para quando anúncios falham

### **Monetização:**

- A/B testing de posicionamento
- Otimização de frequência por usuário
- Segmentação por comportamento

## 🎯 Próximos Passos

1. **Configurar slots reais do AdSense**
2. **Implementar analytics de anúncios**
3. **Adicionar testes automatizados**
4. **Otimizar frequência baseada em dados**
5. **Implementar fallbacks para falhas**

---

**Nota**: Este sistema foi projetado para ser não-intrusivo e respeitar a experiência do usuário, exibindo anúncios apenas nos momentos apropriados e permitindo controle sobre a frequência.
