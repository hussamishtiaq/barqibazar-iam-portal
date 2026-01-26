// Mock data for UI demonstration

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

export interface Role {
  id: string;
  code: string;
  name: string;
}

export interface UserDetails {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  role: string;
  scopeType: string;
  scopeId: string | null;
}

export const mockUsers: User[] = [
  {
    id: '1a2b3c4d-5e6f-7a8b-9c0d-1e2f3a4b5c6d',
    email: 'john.doe@company.com',
    phone: '+1234567890',
    fullName: 'John Doe',
    isActive: true,
    createdAt: '2024-01-15T10:30:00Z',
    role: 'SUPER_ADMIN',
    scopeType: 'GLOBAL',
  },
  {
    id: '2b3c4d5e-6f7a-8b9c-0d1e-2f3a4b5c6d7e',
    email: 'jane.smith@company.com',
    phone: '+1987654321',
    fullName: 'Jane Smith',
    isActive: true,
    createdAt: '2024-02-20T14:45:00Z',
    role: 'MANAGER',
    scopeType: 'CITY',
  },
  {
    id: '3c4d5e6f-7a8b-9c0d-1e2f-3a4b5c6d7e8f',
    email: 'bob.wilson@company.com',
    phone: null,
    fullName: 'Bob Wilson',
    isActive: false,
    createdAt: '2024-03-10T09:15:00Z',
    role: 'STORE_MANAGER',
    scopeType: 'STORE',
  },
  {
    id: '4d5e6f7a-8b9c-0d1e-2f3a-4b5c6d7e8f9a',
    email: 'alice.johnson@company.com',
    phone: '+1122334455',
    fullName: 'Alice Johnson',
    isActive: true,
    createdAt: '2024-03-25T16:20:00Z',
    role: 'FRANCHISE_OWNER',
    scopeType: 'FRANCHISE',
  },
  {
    id: '5e6f7a8b-9c0d-1e2f-3a4b-5c6d7e8f9a0b',
    email: 'charlie.brown@company.com',
    phone: '+1555666777',
    fullName: 'Charlie Brown',
    isActive: true,
    createdAt: '2024-04-05T11:00:00Z',
    role: null,
    scopeType: null,
  },
  {
    id: '6f7a8b9c-0d1e-2f3a-4b5c-6d7e8f9a0b1c',
    email: 'diana.prince@company.com',
    phone: '+1888999000',
    fullName: 'Diana Prince',
    isActive: true,
    createdAt: '2024-04-12T08:30:00Z',
    role: 'STAFF',
    scopeType: 'STORE',
  },
  {
    id: '7a8b9c0d-1e2f-3a4b-5c6d-7e8f9a0b1c2d',
    email: 'edward.stark@company.com',
    phone: null,
    fullName: 'Edward Stark',
    isActive: false,
    createdAt: '2024-04-18T13:45:00Z',
    role: 'MANAGER',
    scopeType: 'CITY',
  },
  {
    id: '8b9c0d1e-2f3a-4b5c-6d7e-8f9a0b1c2d3e',
    email: 'fiona.green@company.com',
    phone: '+1444555666',
    fullName: 'Fiona Green',
    isActive: true,
    createdAt: '2024-04-22T10:10:00Z',
    role: 'STORE_MANAGER',
    scopeType: 'STORE',
  },
];

export const mockRoles: Role[] = [
  { id: 'r1', code: 'SUPER_ADMIN', name: 'Super Admin' },
  { id: 'r2', code: 'MANAGER', name: 'Manager' },
  { id: 'r3', code: 'STORE_MANAGER', name: 'Store Manager' },
  { id: 'r4', code: 'FRANCHISE_OWNER', name: 'Franchise Owner' },
  { id: 'r5', code: 'STAFF', name: 'Staff' },
];

export const mockCurrentUser: UserDetails = {
  id: '1a2b3c4d-5e6f-7a8b-9c0d-1e2f3a4b5c6d',
  email: 'admin@company.com',
  fullName: 'Admin User',
  phone: '+1234567890',
  role: 'SUPER_ADMIN',
  scopeType: 'GLOBAL',
  scopeId: null,
};
