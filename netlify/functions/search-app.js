// Netlify Function: busca um app/site pelo nome usando a Tavily Search API
// e devolve um resultado resumido (nome, descrição, link, ícone) para
// preencher automaticamente a ficha no Fichário de Apps.

exports.handler = async (event) => {
  const query = (event.queryStringParameters && event.queryStringParameters.q || "").trim();

  if (!query) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: "Parâmetro 'q' (nome do app/site) é obrigatório." }),
    };
  }

  const apiKey = process.env.TAVILY_API_KEY;
  if (!apiKey) {
    return {
      statusCode: 501,
      body: JSON.stringify({
        error: "Busca automática não configurada. Adicione a variável de ambiente TAVILY_API_KEY nas configurações do site no Netlify.",
      }),
    };
  }

  try {
    const res = await fetch("https://api.tavily.com/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        api_key: apiKey,
        query,
        search_depth: "basic",
        max_results: 5,
      }),
    });

    if (!res.ok) {
      return {
        statusCode: 502,
        body: JSON.stringify({ error: `Falha ao consultar a API de busca (status ${res.status}).` }),
      };
    }

    const data = await res.json();
    const results = (data.results || []).slice(0, 5).map((r) => {
      let hostname = "";
      try {
        hostname = new URL(r.url).hostname;
      } catch {}
      return {
        name: r.title,
        description: (r.content || "").slice(0, 200),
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
