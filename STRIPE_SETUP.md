# Configuração do Stripe para Subscriptions

## Passo 1: Criar Produtos no Stripe Dashboard

1. Acesse: https://dashboard.stripe.com/products
2. Clique em **"+ Add Product"**

### Criar 4 produtos:

#### 1. Premium Monthly

- **Name**: Premium Monthly
- **Description**: Premium subscription - Monthly billing
- **Pricing**:
  - Price: R$ 49.90 (4990 centavos)
  - Billing period: Monthly
  - Currency: BRL
- Após criar, copie o **Price ID** (começa com `price_`)

#### 2. Premium Yearly

- **Name**: Premium Yearly
- **Description**: Premium subscription - Yearly billing
- **Pricing**:
  - Price: R$ 239.20 (23920 centavos)
  - Billing period: Yearly
  - Currency: BRL
- Após criar, copie o **Price ID**

#### 3. Premium Plus Monthly

- **Name**: Premium Plus Monthly
- **Description**: Premium Plus subscription - Monthly billing
- **Pricing**:
  - Price: R$ 49.90 (4990 centavos)
  - Billing period: Monthly
  - Currency: BRL
- Após criar, copie o **Price ID**

#### 4. Premium Plus Yearly

- **Name**: Premium Plus Yearly
- **Description**: Premium Plus subscription - Yearly billing
- **Pricing**:
  - Price: R$ 399.20 (39920 centavos)
  - Billing period: Yearly
  - Currency: BRL
- Após criar, copie o **Price ID**

## Passo 2: Configurar Variáveis de Ambiente

Adicione os Price IDs no seu arquivo `.env`:

```env
# Stripe Price IDs
STRIPE_PRICE_PREMIUM_MONTHLY=price_xxxxxxxxxx
STRIPE_PRICE_PREMIUM_YEARLY=price_xxxxxxxxxx
STRIPE_PRICE_PREMIUM_PLUS_MONTHLY=price_xxxxxxxxxx
STRIPE_PRICE_PREMIUM_PLUS_YEARLY=price_xxxxxxxxxx
```

## Passo 3: Re-seed os Planos de Subscription

Após configurar as variáveis de ambiente:

1. Reinicie o servidor de desenvolvimento
2. Faça login como admin
3. Acesse: `POST /api/seeds/seed-subscription-plans`

Isso atualizará os planos no banco de dados com os Price IDs corretos.

## Passo 4: Testar

1. Acesse a página de subscription
2. Clique em "Assinar Agora"
3. O Stripe Checkout deve abrir normalmente

## Troubleshooting

### Erro: "Valid Stripe Price ID is required"

- Verifique se as variáveis de ambiente estão configuradas
- Verifique se você executou o re-seed dos planos
- Confirme que os Price IDs no banco de dados não são placeholders

### Stripe não abre

- Verifique o console do navegador para erros
- Confirme que `STRIPE_SECRET_KEY` e `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` estão configurados
- Teste os Price IDs diretamente no Stripe Dashboard

## Modo de Teste vs Produção

- **Test Mode**: Use Price IDs que começam com `price_test_`
- **Live Mode**: Use Price IDs que começam com `price_live_`

Certifique-se de que suas chaves de API correspondem ao modo correto.
