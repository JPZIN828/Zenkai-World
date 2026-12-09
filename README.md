# Anime Fighters Simulator 3D — PWA

Versão instalável do jogo para Android (Google Chrome) e Windows (Google Chrome e Microsoft Edge).
Funciona sem internet depois da primeira abertura e se atualiza sozinho quando você publica uma versão nova.

## Estrutura

```
index.html              página do jogo
manifest.webmanifest    dados de instalação (nome, ícones, cores, capturas)
service-worker.js       cache offline e atualização de versões
css/style.css           visual do jogo e dos avisos de atualização
css/fonts.css           fontes locais
js/game.js              o jogo (igual à versão atual)
js/pwa.js               registro do service worker, aviso de atualização e botão de instalar
vendor/three.min.js     motor 3D (three.js r128), incluído para funcionar offline
fonts/                  fontes Dela Gothic One e Nunito
icons/                  ícones 192x192 e 512x512 (normal e "maskable" para Android), favicon e ícone Apple
screenshots/            capturas usadas na tela de instalação do Chrome/Edge
_headers                cabeçalhos de cache para Netlify e Cloudflare Pages
.htaccess               cabeçalhos de cache para servidores Apache
```

## Como hospedar

Envie a pasta inteira para qualquer hospedagem com HTTPS. Opções gratuitas:

- **GitHub Pages:** crie um repositório, envie os arquivos e ative Pages em Settings > Pages.
- **Netlify** ou **Cloudflare Pages:** arraste a pasta para o painel. O arquivo `_headers` já é aplicado.
- **Vercel:** crie um projeto estático com esta pasta.

O jogo funciona na raiz do domínio ou numa subpasta (por exemplo `usuario.github.io/anime-fighters/`).

## Como instalar

- **Android (Chrome):** abra o site, toque em **📲 Instalar jogo** na tela inicial do jogo, ou no menu ⋮ > **Instalar app**.
- **Windows (Chrome ou Edge):** abra o site e clique no ícone de instalar na barra de endereço, ou em **📲 Instalar jogo**.

## Como publicar uma atualização

1. Altere os arquivos do jogo.
2. Abra `service-worker.js` e aumente o valor de `VERSION` (por exemplo de `1.0.0` para `1.0.1`).
3. Envie os arquivos para a hospedagem.

Os jogadores recebem a nova versão assim:

- O jogo verifica atualizações ao abrir, ao voltar para a janela, ao reconectar à internet e a cada 30 minutos.
- Quando encontra uma versão nova, baixa todos os arquivos em segundo plano e mostra o aviso "Nova versão baixada" com o botão **Reiniciar agora**.
- Ao reiniciar, o progresso é salvo, a versão nova entra em uso e o cache da versão antiga é apagado.

Se você esquecer de mudar `VERSION`, os jogadores continuam na versão antiga.

## Progresso dos jogadores

O progresso fica salvo no navegador de cada aparelho (localStorage), separado do cache. Atualizações não apagam o progresso, e o jogo pede ao navegador para não apagar esses dados quando faltar espaço.

O progresso não é compartilhado entre aparelhos nem com a versão do jogo dentro do Claude.

## O que depende do Claude

Três recursos usam serviços que só existem quando o jogo é aberto dentro do Claude:

- servidores multijogador com ID e senha;
- ranking global;
- botão "Instalar como app" do Claude para computador.

Fora do Claude, eles mostram que estão indisponíveis e o resto do jogo funciona normalmente. Para tê-los no site próprio, é preciso ligar o jogo a um serviço online próprio (por exemplo Firebase ou Supabase).

## Testar no computador

O service worker só funciona em HTTPS ou em `localhost`. Para testar localmente:

```
python -m http.server 8080
```

Depois abra `http://localhost:8080`.

Créditos: three.js (licença MIT, em `vendor/three-LICENSE.txt`); fontes Dela Gothic One e Nunito (SIL Open Font License).
