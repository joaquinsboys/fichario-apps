# Como ativar a busca automática por nome

O botão "Buscar" ao lado do campo de nome já está pronto no app, mas ele
depende de uma peça que só funciona se você seguir estes passos — sem
eles, o app continua funcionando normalmente (cadastro manual, tags,
ícone automático por link), só a busca por nome fica desativada com um
aviso claro.

## Por que isso é necessário

Buscar informações na web exige consultar um serviço de busca de
verdade, e isso precisa de uma chave de API que **não pode** ficar
exposta no código que roda no navegador. Por isso a busca passa por uma
"function" (um mini-servidor) que fica no próprio Netlify, escondendo
essa chave.

## Passo 1 — Criar a conta na API de busca

Este projeto já vem configurado para a **Brave Search API**, que tem
plano gratuito:

1. Acesse https://brave.com/search/api/
2. Crie uma conta e gere uma API key
3. Copie a chave gerada

## Passo 2 — Mudar a forma de publicar

Importante: **o deploy manual (arrastar a pasta em app.netlify.com) não
executa functions.** Para ativar a busca, publique de uma destas formas:

- **Opção simples:** instale o Netlify CLI (`npm install -g netlify-cli`)
  e rode `netlify deploy --prod` dentro da pasta do projeto
- **Opção recomendada a longo prazo:** suba esta pasta para um
  repositório no GitHub e conecte esse repositório ao Netlify
  (Site settings > Build & deploy) — assim toda atualização futura é
  publicada automaticamente

## Passo 3 — Configurar a chave no Netlify

1. No painel do site no Netlify, vá em **Site configuration > Environment variables**
2. Adicione uma variável: `BRAVE_API_KEY` = (a chave que você copiou)
3. Publique novamente o site

Pronto — o botão "Buscar" passa a trazer sugestões reais (nome,
descrição, link, ícone) para preencher a ficha automaticamente.
