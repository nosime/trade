// API client for frontend
const API_URL = process.env.NEXT_PUBLIC_WORKER_URL || 'http://localhost:8787';

async function fetchAPI(endpoint: string, options?: RequestInit) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || 'API request failed');
  }

  return response.json();
}

// Backtest API
export const backtestAPI = {
  run: async (params: {
    symbol: string;
    timeframe: string;
    startDate: string;
    endDate: string;
    rsiLength?: number;
    wmaLength?: number;
    emaLength?: number;
    atrLength?: number;
    leverage?: number;
    atrMultiplier?: number;
    riskRewardRatio?: number;
  }) => {
    return fetchAPI('/api/backtest/run', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  },

  getStatus: async (id: string) => {
    return fetchAPI(`/api/backtest/status/${id}`);
  },

  getResults: async (id: string) => {
    return fetchAPI(`/api/backtest/results/${id}`);
  },
};

// Signals API
export const signalsAPI = {
  list: async (params?: {
    symbol?: string;
    timeframe?: string;
    direction?: string;
    limit?: number;
    offset?: number;
  }) => {
    const query = new URLSearchParams();
    if (params?.symbol) query.append('symbol', params.symbol);
    if (params?.timeframe) query.append('timeframe', params.timeframe);
    if (params?.direction) query.append('direction', params.direction);
    if (params?.limit) query.append('limit', params.limit.toString());
    if (params?.offset) query.append('offset', params.offset.toString());

    return fetchAPI(`/api/signals?${query.toString()}`);
  },

  getById: async (id: number) => {
    return fetchAPI(`/api/signals/${id}`);
  },

  notify: async (signalId: number, telegramChatId: string) => {
    return fetchAPI('/api/signals/notify', {
      method: 'POST',
      body: JSON.stringify({ signalId, telegramChatId }),
    });
  },

  delete: async (id: number) => {
    return fetchAPI(`/api/signals/${id}`, {
      method: 'DELETE',
    });
  },
};

// Candles API
export const candlesAPI = {
  list: async (params: {
    symbol: string;
    timeframe: string;
    startTime?: string;
    endTime?: string;
    limit?: number;
  }) => {
    const query = new URLSearchParams();
    query.append('symbol', params.symbol);
    query.append('timeframe', params.timeframe);
    if (params.startTime) query.append('startTime', params.startTime);
    if (params.endTime) query.append('endTime', params.endTime);
    if (params.limit) query.append('limit', params.limit.toString());

    return fetchAPI(`/api/candles?${query.toString()}`);
  },

  refresh: async (symbol: string, timeframe: string, limit?: number) => {
    return fetchAPI('/api/candles/refresh', {
      method: 'POST',
      body: JSON.stringify({ symbol, timeframe, limit }),
    });
  },
};

// Configs API
export const configsAPI = {
  list: async () => {
    return fetchAPI('/api/configs');
  },

  getById: async (id: string) => {
    return fetchAPI(`/api/configs/${id}`);
  },

  create: async (config: any) => {
    return fetchAPI('/api/configs', {
      method: 'POST',
      body: JSON.stringify(config),
    });
  },

  update: async (id: string, config: any) => {
    return fetchAPI(`/api/configs/${id}`, {
      method: 'PUT',
      body: JSON.stringify(config),
    });
  },

  delete: async (id: string) => {
    return fetchAPI(`/api/configs/${id}`, {
      method: 'DELETE',
    });
  },
};
