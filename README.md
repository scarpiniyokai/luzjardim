# Luz de Jardim

Loja estática para o Painel de Natal LED para Jardim, com HTML, CSS e JavaScript. A página inicial fica em `index.html` e pode ser servida pela Vercel sem instalação ou etapa de build.

## Conectar o checkout

Em [ofertas.js](ofertas.js), preencha as três URLs HTTPS geradas pela plataforma.

| Chave | Kit | Valor no Pix |
| --- | --- | --- |
| `1` | 1 painel | R$ 39,90 |
| `2` | 2 painéis | R$ 69,90 |
| `3` | 3 painéis | R$ 99,90 |

Configure na plataforma o preço e a quantidade de cada link, habilite somente o Pix e configure PAC grátis em 4 a 7 dias úteis e SEDEX por R$ 22,90 em 3 a 5 dias úteis. A vitrine simula as tarifas fixas depois da validação do formato do CEP. O cliente confirma a modalidade no checkout. O botão Comprar agora abre o checkout do kit escolhido. Adicionar ao carrinho abre o resumo, com a opção de ajustar o kit antes de pagar. As UTMs, o `fbclid` e o `gclid` da página são repassados quando não existem no link configurado. Enquanto um link estiver vazio, o carrinho exibe o resumo e mantém a finalização indisponível para aquele kit.

O campo `atendimento` do mesmo arquivo permite informar o e-mail público da loja. Antes de abrir as vendas, inclua os dados da empresa e as condições de entrega, proteção e garantia informados pelo vendedor nas páginas da operação.

## Visualizar localmente

Execute `python -m http.server 8000` neste diretório e abra `http://localhost:8000`.
