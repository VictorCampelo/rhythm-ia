# Economy Settings Discovery

## Fontes atuais de configuracao

- `app/lib/constants/economy.ts`
  - divisor de pontos por score de partida
  - bonus por rank
  - royalty do criador
  - preco default de musica exclusiva
  - custos dos itens da loja
- `app/lib/constants/daily-challenges.ts`
  - targets e rewards por template de desafio diario
- `app/lib/services/engagement-service.ts`
  - recompensa base de login diario
  - multiplicador de streak e limite maximo
- `achievements` collection
  - recompensas de conquistas ja semeadas no banco

## Chaves de negocio propostas

- pontos por conquista: `achievement.id`
- custos de loja: `store_item.id`
- reward de desafio diario: `${challengeType}_${target}`

## Artefato de bootstrap

O bootstrap inicial da nova colecao `economySettings` eh montado em
`app/lib/economy/defaults.ts`, unificando os valores hardcoded atuais em
documentos de `points`.
