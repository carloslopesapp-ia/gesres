# Gesres · App de restaurante de sushi

Backoffice + app PWA para um restaurante de sushi, alojado na **Cloudflare**:

| Peça | Serviço Cloudflare |
| --- | --- |
| App e backoffice (Next.js) | Workers (via OpenNext) |
| Base de dados | D1 (`gesres-db`) |
| Imagens | R2 (`gesres-imagens`) |

## O que já existe (passo 1)

Backoffice em `/admin`:

- Pratos, bebidas e sobremesas (título, imagem, descrição, preço, tags de restrições)
- Tags de restrições alimentares (ícone + cor)
- Criação de ementas a partir dos itens
- Promoções (preço normal/promo, datas, só para registados)
- Novidades
- Dados do restaurante (contactos, horário, mapa)
- Regras do cartão de pontos (configuráveis)

Na primeira visita a `/admin/login` cria-se a conta de administrador.

## Desenvolvimento local

```bash
npm install
npm run db:migrate:local   # cria a base de dados local com dados de demo
npm run preview            # app em http://localhost:8787 com D1 e R2 locais
```

## Primeiro deploy na Cloudflare

```bash
npx wrangler login
npx wrangler d1 create gesres-db          # copiar o database_id para wrangler.jsonc
npx wrangler r2 bucket create gesres-imagens
npm run db:migrate:remote
npm run deploy
```

Deploys seguintes: `npm run deploy` (e `npm run db:migrate:remote` se houver migrações novas em `migrations/`).
