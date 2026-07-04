import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { User } from '@/types';
import { supabase } from '@/integrations/supabase/client';
import { MOCK_MODE } from '@/config/mockMode';
import { APP_BRAND } from '@/config/brand';
import {
  DEFAULT_ADMIN_EMAIL,
  getTenantByAdminEmail,
  TenantBranding,
} from '@/data/mockTenants';

interface AuthContextType {
  currentUser: User | null;
  adminEmail: string | null;
  branding: TenantBranding;
  isAdmin: boolean;
  isLeader: boolean;
  requestLoginCode: (
    adminEmail: string,
    email: string,
    password: string
  ) => Promise<{ ok: boolean; userId?: string; error?: string }>;
  verifyLoginCode: (userId: string, code: string) => Promise<{ ok: boolean; error?: string }>;
  mockLogin: (adminEmail: string, email: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
}

const defaultBranding: TenantBranding = {
  companyName: APP_BRAND.name,
  tagline: '',
  shortName: APP_BRAND.shortName,
};

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const branding = useMemo(() => {
    if (!adminEmail) return defaultBranding;
    return getTenantByAdminEmail(adminEmail).branding;
  }, [adminEmail]);

  const resolveMockUser = useCallback((tenantAdminEmail: string, email: string): User => {
    const tenant = getTenantByAdminEmail(tenantAdminEmail);
    const normalized = email.toLowerCase().trim();
    const existing = tenant.users.find(u => u.email.toLowerCase() === normalized);
    if (existing) return { ...existing };

    const displayName = normalized.split('@')[0].replace(/[._]/g, ' ');
    return {
      id: `guest-${Date.now()}`,
      name: displayName.charAt(0).toUpperCase() + displayName.slice(1),
      email: normalized,
      role: 'admin',
      departmentIds: [],
      subdepartmentIds: [],
      active: true,
      createdAt: new Date().toISOString().slice(0, 10),
    };
  }, []);

  const mockLogin = useCallback(async (tenantAdminEmail: string, email: string) => {
    const admin = tenantAdminEmail.trim() || DEFAULT_ADMIN_EMAIL;
    const user = resolveMockUser(admin, email);
    setAdminEmail(admin);
    setCurrentUser(user);
    return { ok: true };
  }, [resolveMockUser]);

  const requestLoginCode = useCallback(async (tenantAdminEmail: string, email: string, password: string) => {
    if (MOCK_MODE) {
      const admin = tenantAdminEmail.trim() || DEFAULT_ADMIN_EMAIL;
      const user = resolveMockUser(admin, email);
      setAdminEmail(admin);
      return { ok: true, userId: user.id };
    }

    const { data, error } = await supabase.functions.invoke('send-login-code', {
      body: { email, password },
    });
    if (error || !data?.success) {
      return { ok: false, error: (data as { error?: string })?.error || error?.message || 'Credenciales inválidas' };
    }
    return { ok: true, userId: data.userId };
  }, [resolveMockUser]);

  const verifyLoginCode = useCallback(async (userId: string, code: string) => {
    if (MOCK_MODE) {
      if (code.trim() === '000000' || code.trim().length === 6) {
        const tenant = adminEmail ? getTenantByAdminEmail(adminEmail) : getTenantByAdminEmail(DEFAULT_ADMIN_EMAIL);
        const user =
          tenant.users.find(u => u.id === userId) ||
          tenant.users.find(u => u.role === 'admin') ||
          resolveMockUser(adminEmail || DEFAULT_ADMIN_EMAIL, 'demo@demo.com');
        setCurrentUser({ ...user, id: userId });
        return { ok: true };
      }
      return { ok: false, error: 'Código inválido' };
    }

    const { data, error } = await supabase.functions.invoke('verify-login-code', {
      body: { userId, code },
    });
    if (error || !data?.success) {
      return { ok: false, error: (data as { error?: string })?.error || 'Código inválido' };
    }

    const { data: userRow } = await supabase
      .from('app_users')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (!userRow) return { ok: false, error: 'Usuario no encontrado' };

    const [{ data: deps }, { data: subs }] = await Promise.all([
      supabase.from('user_departments').select('department_id').eq('user_id', userRow.id),
      supabase.from('user_subdepartments').select('subdepartment_id').eq('user_id', userRow.id),
    ]);

    setCurrentUser({
      id: userRow.id,
      name: userRow.name,
      email: userRow.email,
      role: userRow.role as User['role'],
      active: userRow.active,
      createdAt: userRow.created_at,
      departmentIds: (deps || []).map(d => d.department_id),
      subdepartmentIds: (subs || []).map(s => s.subdepartment_id),
    });
    return { ok: true };
  }, [adminEmail, resolveMockUser]);

  const logout = useCallback(() => {
    setCurrentUser(null);
    setAdminEmail(null);
  }, []);

  const isAdmin = currentUser?.role === 'admin';
  const isLeader = currentUser?.role === 'leader';

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        adminEmail,
        branding,
        isAdmin,
        isLeader,
        requestLoginCode,
        verifyLoginCode,
        mockLogin,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
};
