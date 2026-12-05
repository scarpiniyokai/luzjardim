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

A roleta fica disponível para os visitantes quando ao menos um link de `checkoutSedexGratis` estiver preenchido com um checkout que realmente ofereça SEDEX a R$ 0,00. O benefício só se aplica aos kits habilitados. Para testar a interface antes da ativação, abra `/?previa-roleta=1`. A prévia não encaminha uma entrega de SEDEX grátis a um checkout de frete comum.

Os três banners de checkout em JPG ficam em `banners/`, no formato 1200 × 600 px.

## Visualizar localmente

Execute `python -m http.server 8000` neste diretório e abra `http://localhost:8000`.
