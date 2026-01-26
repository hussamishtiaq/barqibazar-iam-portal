const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

interface ApiOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  requiresAuth?: boolean;
}

interface TokenResponse {
  access: string;
  refresh: string;
}

class ApiClient {
  private accessToken: string | null = null;
  private refreshToken: string | null = null;

  constructor() {
    this.accessToken = localStorage.getItem('access_token');
    this.refreshToken = localStorage.getItem('refresh_token');
  }

  setTokens(access: string, refresh: string) {
    this.accessToken = access;
    this.refreshToken = refresh;
    localStorage.setItem('access_token', access);
    localStorage.setItem('refresh_token', refresh);
  }

  clearTokens() {
    this.accessToken = null;
    this.refreshToken = null;
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  }

  getAccessToken() {
    return this.accessToken;
  }

  isAuthenticated() {
    return !!this.accessToken;
  }

  private async refreshAccessToken(): Promise<boolean> {
    if (!this.refreshToken) return false;

    try {
      const response = await fetch(`${API_BASE_URL}/users/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh: this.refreshToken }),
      });

      if (!response.ok) return false;

      const data: TokenResponse = await response.json();
      this.setTokens(data.access, data.refresh);
      return true;
    } catch {
      return false;
    }
  }

  async request<T>(endpoint: string, options: ApiOptions = {}): Promise<T> {
    const { method = 'GET', body, requiresAuth = true } = options;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (requiresAuth && this.accessToken) {
      headers['Authorization'] = `Bearer ${this.accessToken}`;
    }

    const config: RequestInit = {
      method,
      headers,
      credentials: 'include',
    };

    if (body) {
      config.body = JSON.stringify(body);
    }

    let response = await fetch(`${API_BASE_URL}${endpoint}`, config);

    // If 401 and we have a refresh token, try to refresh
    if (response.status === 401 && this.refreshToken) {
      const refreshed = await this.refreshAccessToken();
      if (refreshed) {
        headers['Authorization'] = `Bearer ${this.accessToken}`;
        response = await fetch(`${API_BASE_URL}${endpoint}`, {
          ...config,
          headers,
        });
      }
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Request failed' }));
      throw new Error(error.message || `HTTP ${response.status}`);
    }

    return response.json();
  }
}

export const api = new ApiClient();

// Auth
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  status: string;
  data: {
    access: string;
    refresh: string;
    email: string;
    role: string;
  };
}

export const authApi = {
  login: (data: LoginRequest) =>
    api.request<LoginResponse>('/users/login', {
      method: 'POST',
      body: data,
      requiresAuth: false,
    }),
  
  getMe: () => api.request<UserDetails>('/users/me'),
  
  logout: () => {
    api.clearTokens();
  },
};

// Users
export interface User {
  id: string;
  email: string;
  phone: string | null;
  fullName: string;
  isActive: boolean;
  createdAt: string;
  role: string | null;
  scopeType: string | null;
}

export interface UserDetails extends User {
  scopeId: string | null;
}

export interface PaginatedResponse<T> {
  items: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface CreateUserRequest {
  email: string;
  password: string;
  fullName: string;
  phone?: string;
}

export interface UserScope {
  id: string;
  userId: string;
  scopeType: 'GLOBAL' | 'CITY' | 'FRANCHISE' | 'STORE';
  scopeId: string | null;
  createdAt: string;
}

export const usersApi = {
  list: (page = 1, limit = 10) =>
    api.request<PaginatedResponse<User>>(`/users?page=${page}&limit=${limit}`),
  
  get: (userId: string) => api.request<UserDetails>(`/users/${userId}`),
  
  create: (data: CreateUserRequest) =>
    api.request<User>('/users', { method: 'POST', body: data }),
  
  updateStatus: (userId: string, isActive: boolean) =>
    api.request<User>(`/users/${userId}/status`, {
      method: 'PATCH',
      body: { isActive },
    }),
  
  assignRole: (userId: string, roleCode: string) =>
    api.request<unknown>(`/users/${userId}/role`, {
      method: 'POST',
      body: { roleCode },
    }),
  
  assignScope: (userId: string, scopeType: string, scopeId?: string | null) =>
    api.request<unknown>(`/users/${userId}/scope`, {
      method: 'POST',
      body: { scopeType, scopeId },
    }),
  
  getScope: (userId: string) =>
    api.request<UserScope>(`/users/${userId}/scope`),
  
  removeScope: (userId: string) =>
    api.request<{ message: string }>(`/users/${userId}/scope`, { method: 'DELETE' }),
};

// Roles
export interface Role {
  id: string;
  name: string;
  code?: string;
}

export const rolesApi = {
  list: (page = 1, limit = 10) =>
    api.request<PaginatedResponse<Role>>(`/roles?page=${page}&limit=${limit}`),
  
  create: (code: string, name: string) =>
    api.request<Role>('/roles', { method: 'POST', body: { code, name } }),
  
  delete: (roleId: string) =>
    api.request<Role>(`/roles/${roleId}`, { method: 'DELETE' }),
};
