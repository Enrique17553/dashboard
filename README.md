# Dashboard de Clima e Previsão do Tempo

Um dashboard de clima e previsão do tempo responsivo e leve, desenvolvido com **HTML5, CSS3 e JavaScript puro**, consumindo dados em tempo real da API da **OpenWeatherMap**.

## O que o projeto faz

- Permite buscar o clima de qualquer cidade pelo nome e atualizar os dados com um clique.
- Exibe **temperatura atual**, **sensação térmica**, **umidade**, **velocidade do vento** (convertida para `km/h`) e **condição do tempo** com ícone oficial da OpenWeatherMap.
- Apresenta uma **previsão resumida para os próximos dias** (temperaturas máxima e mínima, data e condição), agrupando os intervalos da previsão de 3 em 3 horas.
- Mostra **estado de carregamento (`loading`)** durante as requisições e **mensagens de erro amigáveis** para:
  - Chave de API ausente ou inválida (`401`)
  - Cidade não encontrada (`404`)
  - Limite de requisições excedido (`429`)
  - Falhas de rede ou indisponibilidade do servidor

## Tecnologias utilizadas

- **HTML5**: marcação semântica e acessível (`<main>`, `<form>`, `<article>`, `aria-live`).
- **CSS3**: layout responsivo com CSS Grid/Flexbox, variáveis CSS (`:root`) e animação de carregamento.
- **JavaScript (ES6+)**: `fetch`, `Promise.all`, manipulação de DOM e `localStorage` para persistir a última cidade consultada e (opcionalmente) a chave de teste local.
- **OpenWeatherMap API**: endpoints `/data/2.5/weather` e `/data/2.5/forecast`.

## Como obter uma chave gratuita na OpenWeatherMap

1. Acesse [openweathermap.org](https://openweathermap.org/) e clique em **Sign In** / **Create an account** para criar uma conta gratuita.
2. Confirme seu e-mail de cadastro.
3. Faça login e vá até a aba **API keys** no menu do seu perfil.
4. Copie a chave gerada (ou crie uma nova chave com nome descritivo, como `dashboard-clima`).
5. **Atenção:** Chaves recém-criadas podem levar de alguns minutos até algumas horas para ficarem ativas na OpenWeatherMap.

## Segurança da chave de API

- Este projeto **não** traz uma chave real embutida no código por padrão.
- **Nunca faça commit de chaves secretas ou arquivos `.env` reais no GitHub.**
- Em aplicações puramente frontend (HTML/CSS/JS estático), qualquer chave enviada no código do navegador fica visível para quem inspeciona a página. Para estudos e projetos pessoais:
  - Use a caixa de configuração na própria interface (que salva apenas no `localStorage` do seu navegador), ou
  - Cole sua chave temporariamente na constante `OPENWEATHER_API_KEY` em `script.js` apenas na sua máquina, removendo antes de publicar.

## Como rodar o projeto localmente

1. Baixe ou clone este repositório:
   ```bash
   git clone https://github.com/seu-usuario/dashboard-clima.git
   cd dashboard-clima
   ```
2. Copie o arquivo de exemplo caso queira consultar as instruções:
   ```bash
   cp .env.example .env
   ```
3. Abra o arquivo `index.html` diretamente no navegador **ou** rode um servidor local simples (recomendado):
   - Com **VS Code**: instale a extensão *Live Server* e clique em **Go Live**.
   - Com **Python**:
     ```bash
     python -m http.server 5500
     ```
     Depois acesse `http://localhost:5500` no navegador.
4. Informe sua chave da OpenWeatherMap quando solicitado e pesquise uma cidade.

## Como publicar no GitHub Pages

1. Crie um repositório público no GitHub e envie os arquivos do projeto (`index.html`, `style.css`, `script.js`, `.env.example`, `.gitignore`, `README.md`) — certificando-se de que **nenhuma chave real** esteja no código.
2. No repositório do GitHub, clique em **Settings** (Configurações).
3. No menu lateral esquerdo, acesse **Pages**.
4. Em **Build and deployment > Source**, selecione **Deploy from a branch**.
5. Escolha a branch **`main`** (ou `master`) e a pasta **`/ (root)`**, depois clique em **Save**.
6. Aguarde alguns instantes até o GitHub gerar o link do site (`https://<seu-usuario>.github.io/<nome-do-repositorio>/`).
