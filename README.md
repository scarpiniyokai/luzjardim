# Luz de Jardim

Loja estática para o Painel de Natal LED para Jardim, com HTML, CSS e JavaScript. A página inicial fica em `index.html` e pode ser servida pela Vercel sem instalação ou etapa de build.

## Conectar o checkout

Em [ofertas.js](ofertas.js), preencha as três URLs HTTPS geradas pela plataforma.

| Chave | Kit | Valor no Pix |
| --- | --- | --- |
| `1` | 1 painel | R$ 39,90 |
| `2` | 2 painéis | R$ 69,90 |
| `3` | 3 painéis | R$ 99,90 |

Configure o preço de cada kit e habilite Pix e boleto nos respectivos checkouts. Os valores promocionais da vitrine são para Pix. A vitrine simula as tarifas fixas depois da validação do formato do CEP. O cliente confirma a modalidade no checkout. As UTMs, o `fbclid` e o `gclid` da página são repassados quando não existem no link configurado. Enquanto um link estiver vazio, o carrinho mantém a finalização indisponível para aquele kit.

A roleta abre na primeira rolagem para baixo e aplica SEDEX grátis no resumo de qualquer kit após o giro. Em `checkoutSedexGratis`, preencha a URL de cada kit com SEDEX a R$ 0,00. Use a mesma URL de `checkout` quando ela já oferecer esse frete. A finalização com o prêmio fica disponível assim que o link correspondente estiver configurado. Use `/?previa-roleta=1` para testar o resgate sem abrir o checkout com SEDEX grátis.

Os três banners de checkout em JPG ficam em `banners/`, no formato 1200 × 600 px.

## Visualizar localmente

Execute `python -m http.server 8000` neste diretório e abra `http://localhost:8000`.
