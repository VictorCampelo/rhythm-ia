# 🌍 Sistema de Internacionalização (i18n)

Este projeto está configurado com **next-intl** para suportar múltiplos idiomas.

## 🚀 Idiomas Suportados

- 🇧🇷 **Português (pt)** - Idioma padrão
- 🇺🇸 **English (en)**
- 🇪🇸 **Español (es)**
- 🇯🇵 **日本語 (ja)**
- 🇨🇳 **中文 (zh)**

## 📁 Estrutura de Arquivos

```
messages/
├── pt.json          # Português (padrão)
├── en.json          # Inglês
├── es.json          # Espanhol
├── ja.json          # Japonês
└── zh.json          # Chinês
```

## 🔧 Configuração

### 1. **Arquivos de Configuração**

- `i18n.ts` - Configuração principal do next-intl
- `middleware.ts` - Middleware para roteamento de idiomas
- `next.config.mjs` - Configuração do Next.js com plugin next-intl

### 2. **Estrutura de Traduções**

```json
{
  "common": {
    "loading": "Carregando...",
    "error": "Erro"
  },
  "songs": {
    "page": {
      "title": "Músicas",
      "loading": "Carregando..."
    },
    "tabs": {
      "library": {
        "label": "Biblioteca"
      }
    }
  }
}
```

## 💻 Como Usar

### 1. **Hook useTranslations**

```tsx
import { useTranslations } from 'next-intl';

function MyComponent() {
  const t = useTranslations('songs');

  return (
    <div>
      <h1>{t('page.title')}</h1>
      <p>{t('page.loading')}</p>
    </div>
  );
}
```

### 2. **Hook useLocale**

```tsx
import { useLocale } from 'next-intl';

function MyComponent() {
  const locale = useLocale();

  return (
    <div>
      <p>Idioma atual: {locale}</p>
    </div>
  );
}
```

### 3. **Componente LanguageSelector**

```tsx
import { LanguageSelector } from '@/components/LanguageSelector';

function Header() {
  return (
    <header>
      <LanguageSelector />
    </header>
  );
}
```

## 🌐 URLs e Roteamento

### **Estrutura de URLs**

- `/pt/songs` - Português
- `/en/songs` - Inglês
- `/es/songs` - Espanhol
- `/ja/songs` - Japonês
- `/zh/songs` - Chinês

### **Detecção Automática**

- O middleware detecta automaticamente o idioma preferido do usuário
- Redireciona para o idioma padrão (pt) se nenhum for especificado
- URLs sem prefixo de idioma são tratadas como português

## 📝 Adicionando Novas Traduções

### 1. **Adicionar chave ao arquivo de idioma**

```json
// messages/pt.json
{
  "songs": {
    "newFeature": {
      "title": "Nova Funcionalidade",
      "description": "Descrição da nova funcionalidade"
    }
  }
}
```

### 2. **Traduzir para outros idiomas**

```json
// messages/en.json
{
  "songs": {
    "newFeature": {
      "title": "New Feature",
      "description": "Description of the new feature"
    }
  }
}
```

### 3. **Usar no componente**

```tsx
const t = useTranslations('songs');

return (
  <div>
    <h2>{t('newFeature.title')}</h2>
    <p>{t('newFeature.description')}</p>
  </div>
);
```

## 🎯 Boas Práticas

### 1. **Organização das Chaves**

- Use estrutura hierárquica: `section.subsection.element`
- Agrupe por funcionalidade ou página
- Mantenha consistência entre idiomas

### 2. **Nomenclatura**

- Use nomes descritivos e consistentes
- Evite abreviações
- Use camelCase para chaves

### 3. **Contexto**

- Inclua contexto suficiente para tradutores
- Use comentários quando necessário
- Mantenha chaves organizadas logicamente

## 🔍 Debugging

### 1. **Verificar idioma atual**

```tsx
const locale = useLocale();
console.log('Idioma atual:', locale);
```

### 2. **Verificar traduções carregadas**

```tsx
const t = useTranslations('songs');
console.log('Traduções disponíveis:', t.raw('page'));
```

### 3. **Fallback para chaves ausentes**

```tsx
// Se a chave não existir, retorna a chave como fallback
const title = t('page.title') || 'Título Padrão';
```

## 🚀 Próximos Passos

### 1. **Traduzir outras páginas**

- Implementar traduções página por página
- Começar pelas páginas principais
- Adicionar traduções para componentes compartilhados

### 2. **Melhorar UX**

- Adicionar indicador de idioma no header
- Implementar persistência de preferência de idioma
- Adicionar animações de transição

### 3. **Testes**

- Testar todos os idiomas
- Verificar responsividade
- Validar acessibilidade

## 📚 Recursos Úteis

- [Documentação next-intl](https://next-intl-docs.vercel.app/)
- [Guia de internacionalização Next.js](https://nextjs.org/docs/app/building-your-application/routing/internationalization)
- [ICU Message Format](https://formatjs.io/docs/intl-messageformat/)
- [Emojis de bandeiras](https://emojipedia.org/flags/)

---

**Nota**: Este sistema está configurado para funcionar com Next.js 13+ e App Router. Para migrações de versões anteriores, consulte a documentação oficial.
