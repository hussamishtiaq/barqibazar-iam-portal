export interface User {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  isActive: boolean;
  createdAt: string;
  role: string | null;
  scopeType: string | null;
}

export interface Role {
  id: string;
  code: string;
  name: string;
}
 