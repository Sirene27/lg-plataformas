export type UserRole = 'admin' | 'leader' | 'user';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  departmentIds: string[];
  subdepartmentIds: string[];
  active: boolean;
  createdAt: string;
}

export interface Department {
  id: string;
  name: string;
  description: string;
  active: boolean;
  createdAt: string;
}

export interface Subdepartment {
  id: string;
  departmentId: string;
  name: string;
  description: string;
  active: boolean;
  createdAt: string;
}

export type AuthMethod = 'password' | 'google';

export interface AccessEntry {
  id: string;
  platformName: string;
  category: string;
  url: string;
  username: string;
  password: string;
  authMethod: AuthMethod;
  googleAccount: string;
  notes: string;
  departmentIds: string[];
  subdepartmentIds: string[];
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface HistoryEntry {
  id: string;
  action: 'create' | 'edit' | 'delete';
  entityType: 'access' | 'user' | 'department' | 'subdepartment' | 'permission';
  entityName: string;
  performedBy: string;
  details: string;
  timestamp: string;
}
