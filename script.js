/**
 * Dashboard de Clima e Previsão do Tempo
 * Consome a API da OpenWeatherMap usando JavaScript puro (Fetch API).
 *
 * SEGURANÇA DA CHAVE:
 * - Não deixe uma chave real fixa ("hardcoded") neste arquivo ao publicar no GitHub.
 * - Durante testes locais, você pode colar temporariamente sua chave na constante
 *   abaixo (e não commitar essa alteração) OU preencher a chave na tela, que é
 *   armazenada apenas no localStorage do seu navegador.
 */
const OPENWEATHER_API_KEY = ""; // Ex.: "" (vazio por padrão; obtenha grátis em openweathermap.org)

const STORAGE_KEY_NAME = "owm_local_api_key";
const STORAGE_LAST_CITY = "owm_last_searched_city";

const ENDPOINTS = {
  current: "https://api.openweathermap.org/data/2.5/weather",
  forecast: "https://api.openweathermap.org/data/2.5/forecast",
};

// Elementos do DOM
const elements = {
  searchForm: document.getElementById("search-form"),
  cityInput: document.getElementById("city-input"),
  searchBtn: document.getElementById("search-btn"),
  refreshBtn: document.getElementById("refresh-btn"),

  keyBanner: document.getElementById("key-setup-banner"),
  apiKeyInput: document.getElementById("api-key-input"),
  saveKeyBtn: document.getElementById("save-key-btn"),
  clearKeyBtn: document.getElementById("clear-key-btn"),

  loadingState: document.getElementById("loading-state"),
  errorState: document.getElementById("error-state"),
  errorTitle: document.getElementById("error-title"),
  errorMessage: document.getElementById("error-message"),

  weatherContent: document.getElementById("weather-content"),
  updatedAt: document.getElementById("updated-at"),
  cityName: document.getElementById("city-name"),
  weatherDescription: document.getElementById("weather-description"),
  weatherIcon: document.getElementById("weather-icon"),
  currentTemp: document.getElementById("current-temp"),
  feelsLike: document.getElementById("feels-like"),
  humidity: document.getElementById("humidity"),
  windSpeed: document.getElementById("wind-speed"),
  forecastList: document.getElementById("forecast-list"),
};

let currentCity = "";

/**
 * Retorna a chave ativa: prioriza a constante do código (se preenchida)
 * e, caso esteja vazia, busca a chave salva localmente no localStorage.
 */
function getApiKey() {
  const fromConstant = OPENWEATHER_API_KEY.trim();
  if (fromConstant) {
    return fromConstant;
  }
  const fromStorage = localStorage.getItem(STORAGE_KEY_NAME);
  return fromStorage ? fromStorage.trim() : "";
}

/**
 * Exibe ou oculta o banner de configuração da chave conforme disponibilidade.
 */
function updateKeyBannerVisibility() {
  const hasKey = Boolean(getApiKey());
  elements.keyBanner.classList.toggle("hidden", hasKey);
}

/**
 * Alterna entre os estados visuais da interface: 'loading', 'error', 'content' ou 'idle'.
 */
function setViewState(state) {
  elements.loadingState.classList.toggle("hidden", state !== "loading");
  elements.errorState.classList.toggle("hidden", state !== "error");
  elements.weatherContent.classList.toggle("hidden", state !== "content");

  const isLoading = state === "loading";
  elements.searchBtn.disabled = isLoading;
  elements.refreshBtn.disabled = isLoading || !currentCity;
}

/**
 * Exibe uma mensagem de erro clara e amigável na tela.
 */
function showError(title, message) {
  elements.errorTitle.textContent = title;
  elements.errorMessage.textContent = message;
  setViewState("error");
}

/**
 * Traduz códigos HTTP e erros de rede para mensagens amigáveis em português.
 */
function handleApiError(status, apiMessage = "") {
  if (status === 401) {
    updateKeyBannerVisibility();
    showError(
      "Chave de API inválida ou não autorizada (401)",
      "Verifique se a chave da OpenWeatherMap foi digitada corretamente e se já está ativa (novas chaves podem levar alguns minutos para ativar)."
    );
    return;
  }

  if (status === 404) {
    showError(
      "Cidade não encontrada (404)",
      "Não encontramos nenhuma cidade com esse nome. Tente digitar o nome da cidade e, se necessário, o país (ex.: 'Curitiba, BR' ou 'Porto, PT')."
    );
    return;
  }

  if (status === 429) {
    showError(
      "Limite de requisições atingido (429)",
      "Muitas consultas foram feitas em pouco tempo. Aguarde alguns instantes e tente novamente."
    );
    return;
  }

  if (status >= 500) {
    showError(
      "Serviço temporariamente indisponível",
      "Os servidores da OpenWeatherMap apresentaram instabilidade. Tente novamente em alguns minutos."
    );
    return;
  }

  showError(
    "Não foi possível obter os dados",
    apiMessage || "Ocorreu um erro inesperado ao consultar a previsão do tempo."
  );
}

/**
 * Monta a URL oficial de ícones da OpenWeatherMap.
 */
function getIconUrl(iconCode) {
  return `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
}

/**
 * Busca clima atual (/weather) e previsão (/forecast) em paralelo.
 */
async function fetchWeatherByCity(city) {
  const apiKey = getApiKey();

  if (!apiKey) {
    updateKeyBannerVisibility();
    showError(
      "Chave de API ausente",
      "Configure sua chave gratuita da OpenWeatherMap para consultar o clima. Veja o banner acima ou consulte o README.md."
    );
    return;
  }

  const trimmedCity = city.trim();
  if (!trimmedCity) {
    showError(
      "Nome da cidade em branco",
      "Digite o nome de uma cidade no campo de busca antes de pesquisar."
    );
    return;
  }

  setViewState("loading");

  const encodedCity = encodeURIComponent(trimmedCity);
  const queryParams = `q=${encodedCity}&appid=${encodeURIComponent(apiKey)}&units=metric&lang=pt_br`;

  try {
    const [currentRes, forecastRes] = await Promise.all([
      fetch(`${ENDPOINTS.current}?${queryParams}`),
      fetch(`${ENDPOINTS.forecast}?${queryParams}`),
    ]);

    // Verifica erro na resposta de clima atual
    if (!currentRes.ok) {
      let errBody = {};
      try {
        errBody = await currentRes.json();
      } catch (_) {
        // Ignora falha ao parsear JSON de erro
      }
      handleApiError(currentRes.status, errBody.message);
      return;
    }

    // Verifica erro na resposta de previsão
    if (!forecastRes.ok) {
      let errBody = {};
      try {
        errBody = await forecastRes.json();
      } catch (_) {
        // Ignora falha ao parsear JSON de erro
      }
      handleApiError(forecastRes.status, errBody.message);
      return;
    }

    const currentData = await currentRes.json();
    const forecastData = await forecastRes.json();

    currentCity = currentData.name;
    localStorage.setItem(STORAGE_LAST_CITY, currentCity);

    renderCurrentWeather(currentData);
    renderDailyForecast(forecastData.list || []);
    setViewState("content");
  } catch (error) {
    // Falha de rede, sem internet, bloqueio CORS ou erro inesperado
    if (!navigator.onLine) {
      showError(
        "Sem conexão com a internet",
        "Verifique sua conexão de rede e tente novamente."
      );
    } else {
      showError(
        "Falha de rede ou conexão",
        "Não foi possível se conectar ao serviço de clima. Verifique sua internet ou tente novamente mais tarde."
      );
    }
  }
}

/**
 * Renderiza os dados do clima atual na tela.
 */
function renderCurrentWeather(data) {
  const weatherInfo = data.weather && data.weather[0] ? data.weather[0] : {};
  const country = data.sys && data.sys.country ? `, ${data.sys.country}` : "";

  elements.cityName.textContent = `${data.name}${country}`;
  elements.weatherDescription.textContent = weatherInfo.description || "Condição indisponível";

  // Vento vem em m/s na unidade 'metric'; convertemos para km/h (x 3.6)
  const windKmh = Math.round((data.wind?.speed || 0) * 3.6);

  elements.currentTemp.textContent = `${Math.round(data.main.temp)}°C`;
  elements.feelsLike.textContent = `${Math.round(data.main.feels_like)}°C`;
  elements.humidity.textContent = `${data.main.humidity}%`;
  elements.windSpeed.textContent = `${windKmh} km/h`;

  if (weatherInfo.icon) {
    elements.weatherIcon.src = getIconUrl(weatherInfo.icon);
    elements.weatherIcon.alt = weatherInfo.description || "Ícone do tempo";
  }

  const now = new Date();
  elements.updatedAt.textContent = `Atualizado às ${now.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  })}`;
}

/**
 * Agrupa a previsão de 3 em 3 horas em um resumo diário (até 5 dias).
 */
function summarizeForecastByDay(forecastList) {
  const daysMap = new Map();

  for (const item of forecastList) {
    if (!item.dt_txt) continue;
    const datePart = item.dt_txt.split(" ")[0]; // YYYY-MM-DD

    if (!daysMap.has(datePart)) {
      daysMap.set(datePart, {
        dateKey: datePart,
        minTemp: item.main.temp_min,
        maxTemp: item.main.temp_max,
        samples: [],
      });
    }

    const dayEntry = daysMap.get(datePart);
    dayEntry.minTemp = Math.min(dayEntry.minTemp, item.main.temp_min);
    dayEntry.maxTemp = Math.max(dayEntry.maxTemp, item.main.temp_max);
    dayEntry.samples.push(item);
  }

  return Array.from(daysMap.values()).slice(0, 5);
}

/**
 * Renderiza os cartões da previsão resumida para os próximos dias.
 */
function renderDailyForecast(forecastList) {
  elements.forecastList.innerHTML = "";
  const dailySummaries = summarizeForecastByDay(forecastList);

  if (dailySummaries.length === 0) {
    elements.forecastList.innerHTML = "<p>Previsão diária indisponível no momento.</p>";
    return;
  }

  for (const day of dailySummaries) {
    // Escolhe preferencialmente a amostra do meio-dia (12:00:00) para ícone/descrição
    const middaySample =
      day.samples.find((s) => s.dt_txt.includes("12:00:00")) ||
      day.samples[Math.floor(day.samples.length / 2)];

    const weatherInfo = middaySample?.weather?.[0] || {};
    // Cria data local evitando deslocamento de fuso em YYYY-MM-DD
    const [year, month, dayNum] = day.dateKey.split("-").map(Number);
    const dateObj = new Date(year, month - 1, dayNum);

    const weekdayLabel = dateObj.toLocaleDateString("pt-BR", { weekday: "short" });
    const dateLabel = dateObj.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
    });

    const card = document.createElement("article");
    card.className = "forecast-card";
    card.innerHTML = `
      <span class="forecast-day">${weekdayLabel}</span>
      <span class="forecast-date">${dateLabel}</span>
      ${
        weatherInfo.icon
          ? `<img src="${getIconUrl(weatherInfo.icon)}" alt="${weatherInfo.description || ""}" class="forecast-icon" />`
          : ""
      }
      <span class="forecast-desc">${weatherInfo.description || "--"}</span>
      <span class="forecast-temps">${Math.round(day.maxTemp)}° / ${Math.round(day.minTemp)}°</span>
    `;

    elements.forecastList.appendChild(card);
  }
}

// Eventos de busca e atualização
elements.searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  fetchWeatherByCity(elements.cityInput.value);
});

elements.refreshBtn.addEventListener("click", () => {
  if (currentCity) {
    fetchWeatherByCity(currentCity);
  }
});

// Eventos de gerenciamento local da chave
elements.saveKeyBtn.addEventListener("click", () => {
  const keyValue = elements.apiKeyInput.value.trim();
  if (!keyValue) {
    showError(
      "Chave vazia",
      "Cole uma chave válida da OpenWeatherMap antes de clicar em Salvar chave."
    );
    return;
  }
  localStorage.setItem(STORAGE_KEY_NAME, keyValue);
  elements.apiKeyInput.value = "";
  updateKeyBannerVisibility();

  const cityToFetch = elements.cityInput.value.trim() || currentCity || "São Paulo";
  fetchWeatherByCity(cityToFetch);
});

elements.clearKeyBtn.addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY_NAME);
  elements.apiKeyInput.value = "";
  updateKeyBannerVisibility();
});

// Inicialização da aplicação
function init() {
  updateKeyBannerVisibility();

  const lastCity = localStorage.getItem(STORAGE_LAST_CITY);
  if (lastCity) {
    elements.cityInput.value = lastCity;
  }

  if (getApiKey()) {
    fetchWeatherByCity(lastCity || "São Paulo");
  } else {
    elements.errorState.classList.add("hidden");
    elements.weatherContent.classList.add("hidden");
    elements.loadingState.classList.add("hidden");
  }
}

init();
