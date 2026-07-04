import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { User, Department, Subdepartment, AccessEntry, HistoryEntry } from '@/types';
import { useAuth } from './AuthContext';
import { MOCK_MODE } from '@/config/mockMode';
import { cloneTenantData, DEFAULT_ADMIN_EMAIL, getTenantByAdminEmail } from '@/data/mockTenants';
import { supabase } from '@/integrations/supabase/client';

interface DataContextType {
  users: User[];
  departments: Department[];
  subdepartments: Subdepartment[];
  accesses: AccessEntry[];
  history: HistoryEntry[];
  loading: boolean;
  mockPasswords: Record<string, string>;
  addUser: (user: Omit<User, 'id' | 'createdAt'> & { password: string }) => Promise<void>;
  updateUser: (id: string, data: Partial<User> & { password?: string }) => Promise<void>;
  deleteUser: (id: string) => Promise<void>;
  addDepartment: (dept: Omit<Department, 'id' | 'createdAt'>) => void;
  updateDepartment: (id: string, data: Partial<Department>) => void;
  deleteDepartment: (id: string) => void;
  addSubdepartment: (sub: Omit<Subdepartment, 'id' | 'createdAt'>) => void;
  updateSubdepartment: (id: string, data: Partial<Subdepartment>) => void;
  deleteSubdepartment: (id: string) => void;
  addAccess: (access: Omit<AccessEntry, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateAccess: (id: string, data: Partial<AccessEntry>) => void;
  deleteAccess: (id: string) => void;
  getVisibleAccesses: () => AccessEntry[];
}

const DataContext = createContext<DataContextType | null>(null);

let idCounter = 100;
const genId = (prefix: string) => `${prefix}${++idCounter}`;

const mapDepartment = (row: {
  id: string;
  name: string;
  description?: string | null;
  active: boolean;
  created_at: string;
}): Department => ({
  id: row.id,
  name: row.name,
  description: row.description || '',
  active: row.active,
  createdAt: row.created_at,
});

const mapSubdepartment = (row: {
  id: string;
  department_id: string;
  name: string;
  description?: string | null;
  active: boolean;
  created_at: string;
}): Subdepartment => ({
  id: row.id,
  departmentId: row.department_id,
  name: row.name,
  description: row.description || '',
  active: row.active,
  createdAt: row.created_at,
});

const mapAccess = (
  row: {
    id: string;
    platform_name: string;
    category?: string | null;
    url?: string | null;
    username?: string | null;
    password?: string | null;
    auth_method: string;
    google_account?: string | null;
    notes?: string | null;
    active: boolean;
    created_at: string;
    updated_at: string;
  },
  deptIds: string[],
  subIds: string[]
): AccessEntry => ({
  id: row.id,
  platformName: row.platform_name,
  category: row.category || '',
  url: row.url || '',
  username: row.username || '',
  password: row.password || '',
  authMethod: row.auth_method as 'password' | 'google',
  googleAccount: row.google_account || '',
  notes: row.notes || '',
  departmentIds: deptIds,
  subdepartmentIds: subIds,
  active: row.active,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, isAdmin, isLeader, adminEmail } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [subdepartments, setSubdepartments] = useState<Subdepartment[]>([]);
  const [accesses, setAccesses] = useState<AccessEntry[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [mockPasswords, setMockPasswords] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  const loadMockTenant = useCallback((email: string) => {
    const tenant = getTenantByAdminEmail(email);
    const data = cloneTenantData(tenant);
    setUsers(data.users);
    setDepartments(data.departments);
    setSubdepartments(data.subdepartments);
    setAccesses(data.accesses);
    setHistory(data.history);
    setMockPasswords(data.passwords);
    setLoading(false);
  }, []);

  const refreshUsers = useCallback(async () => {
    if (MOCK_MODE) return;
    const [{ data: userRows }, { data: udRows }, { data: usdRows }] = await Promise.all([
      supabase.from('app_users').select('*').order('name'),
      supabase.from('user_departments').select('*'),
      supabase.from('user_subdepartments').select('*'),
    ]);
    if (userRows) {
      const deptMap: Record<string, string[]> = {};
      for (const r of udRows || []) {
        if (!deptMap[r.user_id]) deptMap[r.user_id] = [];
        deptMap[r.user_id].push(r.department_id);
      }
      const subMap: Record<string, string[]> = {};
      for (const r of usdRows || []) {
        if (!subMap[r.user_id]) subMap[r.user_id] = [];
        subMap[r.user_id].push(r.subdepartment_id);
      }
      setUsers(
        userRows.map(u => ({
          id: u.id,
          name: u.name,
          email: u.email,
          role: u.role as User['role'],
          active: u.active,
          createdAt: u.created_at,
          departmentIds: deptMap[u.id] || [],
          subdepartmentIds: subMap[u.id] || [],
        }))
      );
    }
  }, []);

  useEffect(() => {
    if (MOCK_MODE) {
      loadMockTenant(adminEmail || DEFAULT_ADMIN_EMAIL);
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      const [deptRes, subRes, accRes, adRes, asRes] = await Promise.all([
        supabase.from('departments').select('*'),
        supabase.from('subdepartments').select('*'),
        supabase.from('accesses').select('*'),
        supabase.from('access_departments').select('*'),
        supabase.from('access_subdepartments').select('*'),
      ]);
      if (deptRes.data) setDepartments(deptRes.data.map(mapDepartment));
      if (subRes.data) setSubdepartments(subRes.data.map(mapSubdepartment));
      if (accRes.data && adRes.data) {
        const deptMap: Record<string, string[]> = {};
        for (const ad of adRes.data) {
          if (!deptMap[ad.access_id]) deptMap[ad.access_id] = [];
          deptMap[ad.access_id].push(ad.department_id);
        }
        const subMap: Record<string, string[]> = {};
        for (const as of asRes.data || []) {
          if (!subMap[as.access_id]) subMap[as.access_id] = [];
          subMap[as.access_id].push(as.subdepartment_id);
        }
        setAccesses(
          accRes.data.map(row => mapAccess(row, deptMap[row.id] || [], subMap[row.id] || []))
        );
      }
      await refreshUsers();
      setLoading(false);
    };
    fetchData();
  }, [adminEmail, loadMockTenant, refreshUsers]);

  const addHistory = useCallback(
    (
      action: HistoryEntry['action'],
      entityType: HistoryEntry['entityType'],
      entityName: string,
      details: string
    ) => {
      setHistory(prev => [
        {
          id: genId('h'),
          action,
          entityType,
          entityName,
          performedBy: currentUser?.name || 'Sistema',
          details,
          timestamp: new Date().toISOString(),
        },
        ...prev,
      ]);
    },
    [currentUser]
  );

  const addUser = useCallback(
    async (user: Omit<User, 'id' | 'createdAt'> & { password: string }) => {
      if (MOCK_MODE) {
        const id = genId('u');
        const email = user.email.toLowerCase().trim();
        setUsers(prev => [
          ...prev,
          {
            id,
            name: user.name,
            email,
            role: user.role,
            active: user.active,
            departmentIds: user.departmentIds,
            subdepartmentIds: user.subdepartmentIds,
            createdAt: new Date().toISOString().slice(0, 10),
          },
        ]);
        setMockPasswords(prev => ({ ...prev, [email]: user.password }));
        addHistory('create', 'user', user.name, `Usuario creado con rol ${user.role}`);
        return;
      }

      const { data, error } = await supabase
        .from('app_users')
        .insert({
          name: user.name,
          email: user.email.toLowerCase().trim(),
          password: user.password,
          role: user.role,
          active: user.active,
        })
        .select()
        .single();
      if (error || !data) return;
      if (user.departmentIds.length > 0) {
        await supabase
          .from('user_departments')
          .insert(user.departmentIds.map(d => ({ user_id: data.id, department_id: d })));
      }
      if (user.subdepartmentIds.length > 0) {
        await supabase
          .from('user_subdepartments')
          .insert(user.subdepartmentIds.map(s => ({ user_id: data.id, subdepartment_id: s })));
      }
      await refreshUsers();
      addHistory('create', 'user', user.name, `Usuario creado con rol ${user.role}`);
    },
    [addHistory, refreshUsers]
  );

  const updateUser = useCallback(
    async (id: string, data: Partial<User> & { password?: string }) => {
      if (MOCK_MODE) {
        const existingUser = users.find(u => u.id === id);
        const nextEmail = data.email?.toLowerCase().trim();
        setUsers(prev =>
          prev.map(u =>
            u.id === id
              ? {
                  ...u,
                  ...data,
                  email: nextEmail ?? u.email,
                }
              : u
          )
        );
        if (data.password && (nextEmail || existingUser?.email)) {
          const key = (nextEmail || existingUser!.email).toLowerCase();
          setMockPasswords(prev => ({ ...prev, [key]: data.password! }));
        }
        addHistory('edit', 'user', existingUser?.name || id, 'Usuario actualizado');
        return;
      }

      const existingUser = users.find(u => u.id === id);
      const update: Record<string, unknown> = {};
      if (data.name !== undefined) update.name = data.name;
      if (data.email !== undefined) update.email = data.email.toLowerCase().trim();
      if (data.role !== undefined) update.role = data.role;
      if (data.active !== undefined) update.active = data.active;
      if (data.password) update.password = data.password;
      if (Object.keys(update).length > 0) {
        await supabase.from('app_users').update(update).eq('id', id);
      }
      if (data.departmentIds !== undefined) {
        await supabase.from('user_departments').delete().eq('user_id', id);
        if (data.departmentIds.length > 0) {
          await supabase
            .from('user_departments')
            .insert(data.departmentIds.map(d => ({ user_id: id, department_id: d })));
        }
      }
      if (data.subdepartmentIds !== undefined) {
        await supabase.from('user_subdepartments').delete().eq('user_id', id);
        if (data.subdepartmentIds.length > 0) {
          await supabase
            .from('user_subdepartments')
            .insert(data.subdepartmentIds.map(s => ({ user_id: id, subdepartment_id: s })));
        }
      }
      await refreshUsers();
      addHistory('edit', 'user', existingUser?.name || id, 'Usuario actualizado');
    },
    [users, addHistory, refreshUsers]
  );

  const deleteUser = useCallback(
    async (id: string) => {
      if (MOCK_MODE) {
        const user = users.find(u => u.id === id);
        setUsers(prev => prev.filter(u => u.id !== id));
        addHistory('delete', 'user', user?.name || id, 'Usuario eliminado');
        return;
      }
      const user = users.find(u => u.id === id);
      await supabase.from('app_users').delete().eq('id', id);
      await refreshUsers();
      addHistory('delete', 'user', user?.name || id, 'Usuario eliminado');
    },
    [users, addHistory, refreshUsers]
  );

  const addDepartment = useCallback(
    async (dept: Omit<Department, 'id' | 'createdAt'>) => {
      if (MOCK_MODE) {
        const id = genId('d');
        setDepartments(prev => [
          ...prev,
          { ...dept, id, createdAt: new Date().toISOString().slice(0, 10) },
        ]);
        addHistory('create', 'department', dept.name, 'Departamento creado');
        return;
      }
      const { data, error } = await supabase
        .from('departments')
        .insert({ name: dept.name, description: dept.description, active: dept.active })
        .select()
        .single();
      if (data && !error) {
        setDepartments(prev => [...prev, mapDepartment(data)]);
        addHistory('create', 'department', dept.name, 'Departamento creado');
      }
    },
    [addHistory]
  );

  const updateDepartment = useCallback(
    async (id: string, data: Partial<Department>) => {
      if (MOCK_MODE) {
        setDepartments(prev => prev.map(d => (d.id === id ? { ...d, ...data } : d)));
        addHistory('edit', 'department', data.name || id, 'Departamento actualizado');
        return;
      }
      const update: Record<string, unknown> = {};
      if (data.name !== undefined) update.name = data.name;
      if (data.description !== undefined) update.description = data.description;
      if (data.active !== undefined) update.active = data.active;
      const { error } = await supabase.from('departments').update(update).eq('id', id);
      if (!error) {
        setDepartments(prev => prev.map(d => (d.id === id ? { ...d, ...data } : d)));
        addHistory('edit', 'department', data.name || id, 'Departamento actualizado');
      }
    },
    [addHistory]
  );

  const deleteDepartment = useCallback(
    async (id: string) => {
      if (MOCK_MODE) {
        const dept = departments.find(d => d.id === id);
        setDepartments(prev => prev.filter(d => d.id !== id));
        setSubdepartments(prev => prev.filter(s => s.departmentId !== id));
        addHistory('delete', 'department', dept?.name || id, 'Departamento eliminado');
        return;
      }
      const dept = departments.find(d => d.id === id);
      const { error } = await supabase.from('departments').delete().eq('id', id);
      if (!error) {
        setDepartments(prev => prev.filter(d => d.id !== id));
        await supabase.from('subdepartments').delete().eq('department_id', id);
        setSubdepartments(prev => prev.filter(s => s.departmentId !== id));
        addHistory('delete', 'department', dept?.name || id, 'Departamento eliminado');
      }
    },
    [departments, addHistory]
  );

  const addSubdepartment = useCallback(
    async (sub: Omit<Subdepartment, 'id' | 'createdAt'>) => {
      if (MOCK_MODE) {
        const id = genId('sd');
        setSubdepartments(prev => [
          ...prev,
          { ...sub, id, createdAt: new Date().toISOString().slice(0, 10) },
        ]);
        addHistory('create', 'subdepartment', sub.name, 'Subdepartamento creado');
        return;
      }
      const { data, error } = await supabase
        .from('subdepartments')
        .insert({
          department_id: sub.departmentId,
          name: sub.name,
          description: sub.description,
          active: sub.active,
        })
        .select()
        .single();
      if (data && !error) {
        setSubdepartments(prev => [...prev, mapSubdepartment(data)]);
        addHistory('create', 'subdepartment', sub.name, 'Subdepartamento creado');
      }
    },
    [addHistory]
  );

  const updateSubdepartment = useCallback(
    async (id: string, data: Partial<Subdepartment>) => {
      if (MOCK_MODE) {
        setSubdepartments(prev => prev.map(s => (s.id === id ? { ...s, ...data } : s)));
        addHistory('edit', 'subdepartment', data.name || id, 'Subdepartamento actualizado');
        return;
      }
      const update: Record<string, unknown> = {};
      if (data.name !== undefined) update.name = data.name;
      if (data.description !== undefined) update.description = data.description;
      if (data.active !== undefined) update.active = data.active;
      if (data.departmentId !== undefined) update.department_id = data.departmentId;
      const { error } = await supabase.from('subdepartments').update(update).eq('id', id);
      if (!error) {
        setSubdepartments(prev => prev.map(s => (s.id === id ? { ...s, ...data } : s)));
        addHistory('edit', 'subdepartment', data.name || id, 'Subdepartamento actualizado');
      }
    },
    [addHistory]
  );

  const deleteSubdepartment = useCallback(
    async (id: string) => {
      if (MOCK_MODE) {
        const sub = subdepartments.find(s => s.id === id);
        setSubdepartments(prev => prev.filter(s => s.id !== id));
        addHistory('delete', 'subdepartment', sub?.name || id, 'Subdepartamento eliminado');
        return;
      }
      const sub = subdepartments.find(s => s.id === id);
      const { error } = await supabase.from('subdepartments').delete().eq('id', id);
      if (!error) {
        setSubdepartments(prev => prev.filter(s => s.id !== id));
        addHistory('delete', 'subdepartment', sub?.name || id, 'Subdepartamento eliminado');
      }
    },
    [subdepartments, addHistory]
  );

  const addAccess = useCallback(
    async (access: Omit<AccessEntry, 'id' | 'createdAt' | 'updatedAt'>) => {
      if (MOCK_MODE) {
        const id = genId('a');
        const date = new Date().toISOString().slice(0, 10);
        setAccesses(prev => [
          ...prev,
          {
            ...access,
            id,
            createdAt: date,
            updatedAt: date,
          },
        ]);
        addHistory('create', 'access', access.platformName, 'Acceso creado');
        return;
      }
      const { data, error } = await supabase
        .from('accesses')
        .insert({
          platform_name: access.platformName,
          category: access.category,
          url: access.url,
          username: access.username,
          password: access.password,
          auth_method: access.authMethod,
          google_account: access.googleAccount,
          notes: access.notes,
          active: access.active,
        })
        .select()
        .single();
      if (data && !error) {
        if (access.departmentIds.length > 0) {
          await supabase
            .from('access_departments')
            .insert(access.departmentIds.map(dId => ({ access_id: data.id, department_id: dId })));
        }
        if (access.subdepartmentIds.length > 0) {
          await supabase
            .from('access_subdepartments')
            .insert(
              access.subdepartmentIds.map(sId => ({ access_id: data.id, subdepartment_id: sId }))
            );
        }
        setAccesses(prev => [
          ...prev,
          mapAccess(data, access.departmentIds, access.subdepartmentIds),
        ]);
        addHistory('create', 'access', access.platformName, 'Acceso creado');
      }
    },
    [addHistory]
  );

  const updateAccess = useCallback(
    async (id: string, data: Partial<AccessEntry>) => {
      if (MOCK_MODE) {
        setAccesses(prev =>
          prev.map(a =>
            a.id === id ? { ...a, ...data, updatedAt: new Date().toISOString() } : a
          )
        );
        const access = accesses.find(a => a.id === id);
        addHistory('edit', 'access', access?.platformName || id, 'Acceso actualizado');
        return;
      }
      const update: Record<string, unknown> = {};
      if (data.platformName !== undefined) update.platform_name = data.platformName;
      if (data.category !== undefined) update.category = data.category;
      if (data.url !== undefined) update.url = data.url;
      if (data.username !== undefined) update.username = data.username;
      if (data.password !== undefined) update.password = data.password;
      if (data.authMethod !== undefined) update.auth_method = data.authMethod;
      if (data.googleAccount !== undefined) update.google_account = data.googleAccount;
      if (data.notes !== undefined) update.notes = data.notes;
      if (data.active !== undefined) update.active = data.active;

      const { error } = await supabase.from('accesses').update(update).eq('id', id);
      if (!error) {
        if (data.departmentIds !== undefined) {
          await supabase.from('access_departments').delete().eq('access_id', id);
          if (data.departmentIds.length > 0) {
            await supabase
              .from('access_departments')
              .insert(data.departmentIds.map(dId => ({ access_id: id, department_id: dId })));
          }
        }
        if (data.subdepartmentIds !== undefined) {
          await supabase.from('access_subdepartments').delete().eq('access_id', id);
          if (data.subdepartmentIds.length > 0) {
            await supabase
              .from('access_subdepartments')
              .insert(
                data.subdepartmentIds.map(sId => ({ access_id: id, subdepartment_id: sId }))
              );
          }
        }
        setAccesses(prev =>
          prev.map(a =>
            a.id === id ? { ...a, ...data, updatedAt: new Date().toISOString() } : a
          )
        );
        const access = accesses.find(a => a.id === id);
        addHistory('edit', 'access', access?.platformName || id, 'Acceso actualizado');
      }
    },
    [accesses, addHistory]
  );

  const deleteAccess = useCallback(
    async (id: string) => {
      if (MOCK_MODE) {
        const access = accesses.find(a => a.id === id);
        setAccesses(prev => prev.filter(a => a.id !== id));
        addHistory('delete', 'access', access?.platformName || id, 'Acceso eliminado');
        return;
      }
      const access = accesses.find(a => a.id === id);
      const { error } = await supabase.from('accesses').delete().eq('id', id);
      if (!error) {
        setAccesses(prev => prev.filter(a => a.id !== id));
        addHistory('delete', 'access', access?.platformName || id, 'Acceso eliminado');
      }
    },
    [accesses, addHistory]
  );

  const getVisibleAccesses = useCallback(() => {
    if (!currentUser) return [];
    if (isAdmin) return accesses;
    if (isLeader) {
      return accesses.filter(a => {
        if (!a.active) return false;
        return a.departmentIds.some(dId => currentUser.departmentIds.includes(dId));
      });
    }
    return accesses.filter(a => {
      if (!a.active) return false;
      if (a.subdepartmentIds.length > 0) {
        return a.subdepartmentIds.some(sId => currentUser.subdepartmentIds.includes(sId));
      }
      return a.departmentIds.some(dId => currentUser.departmentIds.includes(dId));
    });
  }, [currentUser, isAdmin, isLeader, accesses]);

  return (
    <DataContext.Provider
      value={{
        users,
        departments,
        subdepartments,
        accesses,
        history,
        loading,
        mockPasswords,
        addUser,
        updateUser,
        deleteUser,
        addDepartment,
        updateDepartment,
        deleteDepartment,
        addSubdepartment,
        updateSubdepartment,
        deleteSubdepartment,
        addAccess,
        updateAccess,
        deleteAccess,
        getVisibleAccesses,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be inside DataProvider');
  return ctx;
};
