const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
export const AUTH_STATE_CHANGED_EVENT = 'auth-state-changed';

export class UnauthorizedError extends Error {
  constructor(message = 'Unauthorized') {
    super(message);
    this.name = 'UnauthorizedError';
  }
}

export function clearStoredAuth() {
  if (typeof window === 'undefined') return;

  localStorage.removeItem('authToken');
  localStorage.removeItem('user');
  window.dispatchEvent(new Event(AUTH_STATE_CHANGED_EVENT));
}

interface PaginatedResponse<T> {
  items: T[];
  meta: { total: number; page: number; limit: number; pages: number };
}

class APIClient {
  private getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('authToken');
  }

  // kept for compatibility
  setToken(_token: string) {}

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE}${endpoint}`;
    const token = this.getToken();
    const headers = new Headers(options.headers);

    if (!headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }

    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    const response = await fetch(url, { ...options, headers });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));

      if (response.status === 401) {
        clearStoredAuth();
        throw new UnauthorizedError(error.message || 'Unauthorized');
      }

      throw new Error(error.message || `API Error: ${response.status}`);
    }

    const json = await response.json();
    return (json.data !== undefined ? json.data : json) as T;
  }

  // Auth
  async login(email: string, password: string) {
    return this.request<{ accessToken: string; user: any }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  // Users
  async getUsers(page = 1, limit = 20, search = '') {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...(search && { search }),
    });
    return this.request<PaginatedResponse<any>>(`/users?${params}`, { method: 'GET' });
  }

  async getUser(id: string) {
    return this.request<any>(`/users/${id}`, { method: 'GET' });
  }

  async createUser(data: { name: string; email: string; password: string; role?: string }) {
    return this.request<any>('/users', { method: 'POST', body: JSON.stringify(data) });
  }

  async updateUser(id: string, data: any) {
    return this.request<any>(`/users/${id}`, { method: 'PATCH', body: JSON.stringify(data) });
  }

  async deleteUser(id: string) {
    return this.request<any>(`/users/${id}`, { method: 'DELETE' });
  }

  // Clients
  async getClients(page = 1, limit = 20, search = '') {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...(search && { search }),
    });
    return this.request<PaginatedResponse<any>>(`/clients?${params}`, { method: 'GET' });
  }

  async getClient(id: string) {
    return this.request<any>(`/clients/${id}`, { method: 'GET' });
  }

  async createClient(data: { name: string; accountManagerId: string; contacts?: any[] }) {
    return this.request<any>('/clients', { method: 'POST', body: JSON.stringify(data) });
  }

  async updateClient(id: string, data: any) {
    return this.request<any>(`/clients/${id}`, { method: 'PATCH', body: JSON.stringify(data) });
  }

  async deleteClient(id: string) {
    return this.request<any>(`/clients/${id}`, { method: 'DELETE' });
  }

  // Contacts
  async getContacts(clientId: string) {
    return this.request<any[]>(`/clients/${clientId}/contacts`, { method: 'GET' });
  }

  async getContact(id: string) {
    return this.request<any>(`/contacts/${id}`, { method: 'GET' });
  }

  async createContact(data: {
    clientId: string;
    name: string;
    title?: string;
    email: string;
    phone?: string;
    birthday?: string;
  }) {
    return this.request<any>('/contacts', { method: 'POST', body: JSON.stringify(data) });
  }

  async updateContact(id: string, data: any) {
    return this.request<any>(`/contacts/${id}`, { method: 'PATCH', body: JSON.stringify(data) });
  }

  async deleteContact(id: string) {
    return this.request<any>(`/contacts/${id}`, { method: 'DELETE' });
  }

  // Activity Logs
  async getActivityLogs(page = 1, limit = 20, search = '') {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...(search && { search }),
    });
    return this.request<PaginatedResponse<any>>(`/activity-logs?${params}`, { method: 'GET' });
  }
}

export const apiClient = new APIClient();
