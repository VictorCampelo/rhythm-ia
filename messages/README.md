# 🌍 Estrutura de Traduções

Esta pasta contém todas as traduções do projeto organizadas por idioma e página.

## 📁 Estrutura de Pastas

```
messages/
├── pt/                 # Português (Brasil)
│   ├── common.json     # Traduções comuns
│   └── songs.json      # Página de músicas
├── en/                 # English
│   ├── common.json
│   └── songs.json
├── es/                 # Español
│   ├── common.json
│   └── songs.json
├── ja/                 # 日本語 (Japonês)
│   ├── common.json
│   └── songs.json
├── zh/                 # 中文 (Chinês)
│   ├── common.json
│   └── songs.json
└── README.md          # Este arquivo
```

## 🎯 Organização por Páginas

Cada arquivo JSON representa uma seção ou página específica:

- **`common.json`** - Elementos compartilhados (botões, labels, etc.)
- **`songs.json`** - Página de músicas e seus componentes
- **`game.json`** - Página do jogo (futuro)
- **`profile.json`** - Página de perfil (futuro)
- **`leaderboards.json`** - Rankings (futuro)

## 🔧 Como Usar

### Adicionando uma Nova Página

1. **Crie o arquivo JSON** para cada idioma:
   ```bash
   touch messages/pt/nova-pagina.json
   touch messages/en/nova-pagina.json
   touch messages/es/nova-pagina.json
   touch messages/ja/nova-pagina.json
   touch messages/zh/nova-pagina.json
   ```

2. **Estruture as traduções**:
   ```json
   {
     "title": "Título da Página",
     "sections": {
       "header": {
         "title": "Cabeçalho",
         "subtitle": "Subtítulo"
       },
       "content": {
         "button": "Botão",
         "description": "Descrição"
       }
     }
   }
   ```

3. **Atualize o IntlProvider** para carregar o novo arquivo:
   ```typescript
   const [common, songs, novaPagina] = await Promise.all([
     import(`../../messages/${newLocale}/common.json`),
     import(`../../messages/${newLocale}/songs.json`),
     import(`../../messages/${newLocale}/nova-pagina.json`)
   ]);

   const combinedMessages = {
     common: common.default,
     songs: songs.default,
     novaPagina: novaPagina.default
   };
   ```

### Usando nas Páginas

```typescript
// No componente
const { t } = useIntl();

// Uso básico
t('title', 'nova-pagina')  // "Título da Página"

// Uso aninhado
t('sections.header.title', 'nova-pagina')  // "Cabeçalho"
```

## 🌍 Idiomas Suportados

| Código | Idioma | Status |
|--------|--------|--------|
| `pt` | Português (Brasil) | ✅ Completo |
| `en` | English | ✅ Completo |
| `es` | Español | ✅ Completo |
| `ja` | 日本語 | ✅ Completo |
| `zh` | 中文 | ✅ Completo |

## 📋 Checklist para Novas Traduções

Ao adicionar uma nova página ou funcionalidade:

- [ ] Criar arquivo JSON para todos os idiomas
- [ ] Estruturar as chaves de forma hierárquica
- [ ] Testar com todos os idiomas
- [ ] Atualizar o IntlProvider se necessário
- [ ] Documentar estrutura complexa

## 🎨 Boas Práticas

### Nomenclatura de Chaves
- Use camelCase: `loginButton`, `searchPlaceholder`
- Seja descritivo: `stats.totalPlays` em vez de `stats.total`
- Agrupe logicamente: `tabs.library.filters.allGenres`

### Organização
- Mantenha estrutura consistente entre idiomas
- Use hierarquia clara: página → seção → elemento
- Evite chaves muito profundas (máximo 3-4 níveis)

### Tradução
- Adapte para cultura local, não apenas literal
- Mantenha consistência de tom
- Considere diferenças de tamanho de texto
- Use pluralização quando necessário

## 🚀 Comandos Úteis

```bash
# Verificar estrutura
find messages -name "*.json" | sort

# Validar JSON
for file in messages/*/*.json; do
  echo "Validando $file"
  jq . "$file" > /dev/null && echo "✅ Válido" || echo "❌ Inválido"
done

# Contar chaves por idioma
for lang in pt en es ja zh; do
  echo "$lang: $(jq -r 'paths | length' messages/$lang/*.json | wc -l) chaves"
done
```

## 📝 Exemplo Completo

### Estrutura de arquivo:
```json
{
  "page": {
    "title": "Página Exemplo",
    "loading": "Carregando..."
  },
  "actions": {
    "save": "Salvar",
    "cancel": "Cancelar"
  },
  "messages": {
    "success": "Operação realizada com sucesso!",
    "error": "Erro ao realizar operação"
  }
}
```

### Uso no componente:
```typescript
function ExamplePage() {
  const { t } = useIntl();
  
  return (
    <div>
      <h1>{t('page.title', 'example')}</h1>
      <button>{t('actions.save', 'example')}</button>
      <p>{t('messages.success', 'example')}</p>
    </div>
  );
}
```

---

Essa estrutura modular permite:
- ✅ **Escalabilidade** - Fácil adicionar novas páginas
- ✅ **Manutenibilidade** - Arquivos menores e organizados  
- ✅ **Performance** - Carregamento otimizado
- ✅ **Colaboração** - Tradutores focam em áreas específicas
