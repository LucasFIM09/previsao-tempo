# previsao-tempo

Aplicativo de previsão do tempo feito com **HTML, CSS e JavaScript puro**, usando a API pública [Open-Meteo](https://open-meteo.com/) — sem chave de API, sem framework e sem build.

Busque qualquer cidade, veja as condições atuais e a previsão dos próximos 5 dias.

**Demo:** https://lucasfim09.github.io/previsao-tempo/

## Funcionalidades

- Busca por cidade com **sugestões em tempo real** (geocoding da Open-Meteo).
- Clima atual: temperatura, sensação térmica, umidade, vento e precipitação.
- Previsão de **5 dias** com máxima, mínima e probabilidade de chuva.
- Atalhos para cidades brasileiras.
- Tema do cartão muda entre **dia e noite** conforme o horário local do lugar buscado.
- Última cidade pesquisada fica salva no `localStorage`.
- Layout responsivo, estados de carregamento e mensagens de erro.

## Como rodar

Como o projeto é estático, basta abrir o `index.html` — mas servir por HTTP evita restrições de CORS do navegador em alguns cenários:

```bash
python -m http.server 8000
```

Depois acesse http://localhost:8000.

## APIs usadas

| API | Uso |
| --- | --- |
| `geocoding-api.open-meteo.com/v1/search` | Converte o nome da cidade em latitude/longitude |
| `api.open-meteo.com/v1/forecast` | Clima atual e previsão diária |

Nenhuma chave é necessária. A Open-Meteo é gratuita para uso não comercial e os dados são disponibilizados sob [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## Estrutura

```
index.html            layout, busca e cartões de clima
css/style.css         tema claro, cartão dia/noite e responsividade
js/weather-codes.js   tradução dos códigos WMO para descrição e ícone
js/app.js             busca, sugestões, fetch, renderização e localStorage
assets/               favicon
```

## Detalhes de implementação

- `fetch` com `AbortController` para cancelar sugestões antigas enquanto o usuário digita.
- Debounce de 320 ms na busca de sugestões.
- Renderização dos cartões via DOM (sem `innerHTML` com dados da API).
- Formatação de datas e números com `Intl` em pt-BR.
- Horário exibido no fuso local da cidade consultada (a API retorna `timezone=auto`).
- Respeito a `prefers-reduced-motion`.

## Deploy

Por ser 100% estático, pode ser publicado direto no **GitHub Pages** (Settings → Pages → branch `main` / root). Basta lembrar que o app depende de acesso à internet para consultar a Open-Meteo.
