// Netlify Function: busca um app/site pelo nome usando a Brave Search API
// e devolve um resultado resumido (nome, descrição, link, ícone) para
// preencher automaticamente a ficha no Fichário de Apps.
//
// Configuração necessária (ver README-BUSCA-AUTOMATICA.md):
// 1. Criar uma conta em https://brave.com/search/api/ e gerar uma API key
// 2. No painel do Netlify: Site settings > Environment variables
//    adicionar BRAVE_API_KEY com o valor da sua chave
// 3. Publicar o site conectando um repositório Git (deploy manual por
//    arrastar pasta NÃO executa functions)

exports.handler = async (event) => {
  const query = (event.queryStringParameters && event.queryStringParameters.q || "").trim();

  if (!query) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: "Parâmetro 'q' (nome do app/site) é obrigatório." }),
    };
  }

  const apiKey = process.env.BRAVE_API_KEY;
  if (!apiKey) {
    return {
      statusCode: 501,
      body: JSON.stringify({
        error: "Busca automática não configurada. Adicione a variável de ambiente BRAVE_API_KEY nas configurações do site no Netlify. Veja README-BUSCA-AUTOMATICA.md.",
      }),
    };
  }

  try {
    const res = await fetch(
      `https://api.search.brave.com/res/v1/web/search?q=${encodeURIComponent(query)}&count=5`,
      {
        headers: {
          Accept: "application/json",
          "X-Subscription-Token": apiKey,
        },
      }
    );

    if (!res.ok) {
      return {
        statusCode: 502,
        body: JSON.stringify({ error: `Falha ao consultar a API de busca (status ${res.status}).` }),
      };
    }

    const data = await res.json();
    const results = (data.web && data.web.results ? data.web.results : []).slice(0, 5).map((r) => {
      let hostname = "";
      try {
        hostname = new URL(r.url).hostname;
      } catch {}
      return {
        name: r.title,
        description: (r.description || "").replace(/<[^>]+>/g, ""),
        link: r.url,
        icon: hostname ? `https://www.google.com/s2/favicons?sz=64&domain=${hostname}` : null,
      };
    });

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ results }),
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Erro inesperado ao buscar. Tente novamente." }),
    };
  }
};
