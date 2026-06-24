const BASE_URL = ''

function getToken(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('token')
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken()
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })

  if (res.status === 401) {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    throw new Error('Unauthorized')
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.error || err.msg || `HTTP ${res.status}`)
  }

  return res.json()
}

export const api = {
  auth: {
    login: (email: string, password: string) =>
      request<{ access_token: string; user: import('@/types').User }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }),
  },

  users: {
    list: () => request<import('@/types').User[]>('/api/users'),
    get: (id: string) => request<import('@/types').User>(`/api/users/${id}`),
    create: (data: { email: string; password: string; role: string; fullname: string }) =>
      request<import('@/types').User>('/api/users', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: Partial<{ fullname: string; role: string; password: string }>) =>
      request<import('@/types').User>(`/api/users/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: string) => request<{ message: string }>(`/api/users/${id}`, { method: 'DELETE' }),
  },

  clients: {
    list: () => request<import('@/types').Client[]>('/api/clients'),
    get: (id: string) => request<import('@/types').Client>(`/api/clients/${id}`),
    create: (data: { national_id: string; fullname: string; income?: number; phone?: string }) =>
      request<import('@/types').Client>('/api/clients', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: Partial<{ fullname: string; income: number; phone: string }>) =>
      request<import('@/types').Client>(`/api/clients/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: string) => request<{ message: string }>(`/api/clients/${id}`, { method: 'DELETE' }),
  },

  loans: {
    list: () => request<import('@/types').LoanApplication[]>('/api/loan-applications'),
    get: (id: string) => request<import('@/types').LoanApplication>(`/api/loan-applications/${id}`),
    create: (data: { client_id: string; requested_amount: number }) =>
      request<import('@/types').LoanApplication>('/api/loan-applications', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: Partial<{ status: string; requested_amount: number }>) =>
      request<import('@/types').LoanApplication>(`/api/loan-applications/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: string) => request<{ message: string }>(`/api/loan-applications/${id}`, { method: 'DELETE' }),
  },

  predict: (data: import('@/types').PredictRequest) =>
    request<import('@/types').ScoreResult>('/api/predict', { method: 'POST', body: JSON.stringify(data) }),

  scoreHistory: {
    list: () => request<import('@/types').ScoreHistory[]>('/api/score-history'),
    get: (id: string) => request<import('@/types').ScoreHistory>(`/api/score-history/${id}`),
    delete: (id: string) => request<{ message: string }>(`/api/score-history/${id}`, { method: 'DELETE' }),
  },

  notifications: {
    list: () => request<import('@/types').Notification[]>('/api/notifications'),
    get: (id: string) => request<import('@/types').Notification>(`/api/notifications/${id}`),
    create: (data: {
      application_id?: string
      channel: string
      recipient: string
      subject?: string
      message_body: string
    }) => request<import('@/types').Notification>('/api/notifications', { method: 'POST', body: JSON.stringify(data) }),
    delete: (id: string) => request<{ message: string }>(`/api/notifications/${id}`, { method: 'DELETE' }),
  },

  auditLogs: {
    list: () => request<import('@/types').AuditLog[]>('/api/audit-logs'),
  },
}
