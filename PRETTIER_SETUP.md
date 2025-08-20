# Prettier Setup

Este projeto está configurado com o Prettier para formatação automática de código.

## 📦 Dependências Instaladas

- `prettier`: Formatador de código principal
- `eslint-config-prettier`: Configuração ESLint para evitar conflitos com Prettier
- `eslint-plugin-prettier`: Plugin ESLint para integrar Prettier

## ⚙️ Arquivos de Configuração

### `.prettierrc`

Configurações principais do Prettier:

- Aspas simples (`'`)
- Ponto e vírgula obrigatório
- Largura máxima de 80 caracteres
- Indentação de 2 espaços
- Vírgula final em ES5

### `.prettierignore`

Arquivos e diretórios ignorados pelo Prettier:

- `node_modules/`
- `.next/`
- Arquivos de build
- Arquivos de mídia (áudio, vídeo, imagens)
- Arquivos de configuração do sistema

### `.eslintrc.json`

Configuração ESLint integrada com Prettier para evitar conflitos.

### `.editorconfig`

Configurações de editor para consistência entre diferentes IDEs.

## 🚀 Scripts Disponíveis

### Formatar todo o código

```bash
npm run format
```

### Verificar formatação (sem alterar arquivos)

```bash
npm run format:check
```

### Formatar e ignorar arquivos desconhecidos

```bash
npm run format:fix
```

## 🔧 Integração com Editores

### VS Code

1. Instale a extensão "Prettier - Code formatter"
2. Configure o VS Code para usar o Prettier como formatador padrão:
   ```json
   {
     "editor.defaultFormatter": "esbenp.prettier-vscode",
     "editor.formatOnSave": true
   }
   ```

### WebStorm/IntelliJ

1. Vá em `Settings/Preferences` > `Languages & Frameworks` > `JavaScript` > `Prettier`
2. Configure o caminho para o Prettier instalado no projeto
3. Marque "On code reformat" e "On save"

### Vim/Neovim

1. Instale o plugin `prettier/vim-prettier`
2. Configure para formatar automaticamente

## 📋 Regras de Formatação

### JavaScript/TypeScript

- Aspas simples para strings
- Ponto e vírgula obrigatório
- Vírgula final em objetos e arrays
- Parênteses em arrow functions quando necessário

### JSX/TSX

- Aspas simples para atributos
- Quebra de linha em elementos longos
- Espaçamento consistente

### CSS/SCSS

- Indentação de 2 espaços
- Quebra de linha após ponto e vírgula
- Espaçamento consistente

## 🚨 Resolução de Conflitos

### ESLint vs Prettier

O projeto está configurado para evitar conflitos entre ESLint e Prettier:

- `eslint-config-prettier` desabilita regras ESLint que conflitam
- `eslint-plugin-prettier` executa Prettier como regra ESLint

### Git Hooks (Opcional)

Para formatação automática antes do commit, você pode instalar `husky` e `lint-staged`:

```bash
npm install --save-dev husky lint-staged
```

## 📝 Exemplo de Uso

### Antes da Formatação

```typescript
const user = { name: 'John', age: 30, email: 'john@example.com' };
function greetUser(user) {
  return `Hello ${user.name}!`;
}
```

### Após a Formatação

```typescript
const user = { name: 'John', age: 30, email: 'john@example.com' };

function greetUser(user) {
  return `Hello ${user.name}!`;
}
```

## 🔍 Verificação de Status

Para verificar se todos os arquivos estão formatados:

```bash
npm run format:check
```

Para formatar todos os arquivos:

```bash
npm run format
```

## 📚 Recursos Adicionais

- [Documentação oficial do Prettier](https://prettier.io/)
- [Configurações recomendadas](https://prettier.io/docs/en/configuration.html)
- [Integração com ESLint](https://prettier.io/docs/en/eslint.html)
- [EditorConfig](https://editorconfig.org/)
