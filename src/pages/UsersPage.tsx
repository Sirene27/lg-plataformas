import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import { Download, Eye, EyeOff, RefreshCw, Trash2 } from 'lucide-react';
import AppLayout from '@/components/layout/AppLayout';
import { useData } from '@/contexts/DataContext';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Plus, Pencil } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { User, UserRole } from '@/types';
import { MOCK_MODE } from '@/config/mockMode';

const UsersPage: React.FC = () => {
  const { users, departments, subdepartments, addUser, updateUser, deleteUser, mockPasswords } = useData();
  const { isAdmin, isLeader, currentUser } = useAuth();
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [filterRole, setFilterRole] = useState<string>('all');
  const [filterDept, setFilterDept] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);

  const [form, setForm] = useState({ name: '', email: '', role: 'user' as UserRole, departmentIds: [] as string[], subdepartmentIds: [] as string[], active: true, password: '' });

  const leaderDeptIds = currentUser?.departmentIds || [];

  const openCreate = () => { setEditing(null); setForm({ name: '', email: '', role: 'user', departmentIds: [], subdepartmentIds: [], active: true, password: '' }); setShowPassword(false); setDialogOpen(true); };
  const openEdit = (u: User) => { setEditing(u); setForm({ name: u.name, email: u.email, role: u.role, departmentIds: u.departmentIds, subdepartmentIds: u.subdepartmentIds, active: u.active, password: '' }); setShowPassword(false); setDialogOpen(true); };

  const handleSave = async () => {
    if (isLeader && editing) {
      await updateUser(editing.id, { subdepartmentIds: form.subdepartmentIds, ...(form.password.trim() ? { password: form.password } : {}) });
      toast({ title: 'Éxito', description: 'Usuario actualizado' });
      setDialogOpen(false);
      return;
    }

    if (!form.name.trim() || !form.email.trim()) { toast({ title: 'Error', description: 'Nombre y correo son requeridos', variant: 'destructive' }); return; }
    if (!editing && !form.password.trim()) { toast({ title: 'Error', description: 'La contraseña es requerida para nuevos usuarios', variant: 'destructive' }); return; }

    if (editing) {
      await updateUser(editing.id, { name: form.name, email: form.email, role: form.role, departmentIds: form.departmentIds, subdepartmentIds: form.subdepartmentIds, active: form.active, ...(form.password.trim() ? { password: form.password } : {}) });
      toast({ title: 'Éxito', description: 'Usuario actualizado' });
    } else {
      await addUser({ name: form.name, email: form.email, role: form.role, departmentIds: form.departmentIds, subdepartmentIds: form.subdepartmentIds, active: form.active, password: form.password });
      toast({ title: 'Éxito', description: 'Usuario creado' });
    }
    setDialogOpen(false);
  };

  // Leaders only see users that share at least one of their departments
  const visibleUsers = isLeader
    ? users.filter(u => u.role !== 'admin' && u.id !== currentUser?.id && u.departmentIds.some(d => leaderDeptIds.includes(d)))
    : users;

  const filtered = visibleUsers.filter(u => {
    if (search && !u.name.toLowerCase().includes(search.toLowerCase()) && !u.email.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterRole !== 'all' && u.role !== filterRole) return false;
    if (filterDept !== 'all' && !u.departmentIds.includes(filterDept)) return false;
    if (filterStatus !== 'all' && (filterStatus === 'active' ? !u.active : u.active)) return false;
    return true;
  });

  const getDeptNames = (ids: string[]) => ids.map(id => departments.find(d => d.id === id)?.name).filter(Boolean).join(', ') || '—';
  const getSubdeptNames = (ids: string[]) => ids.map(id => subdepartments.find(s => s.id === id)?.name).filter(Boolean).join(', ') || '—';

  const toggleDept = (deptId: string) => {
    setForm(prev => ({ ...prev, departmentIds: prev.departmentIds.includes(deptId) ? prev.departmentIds.filter(d => d !== deptId) : [...prev.departmentIds, deptId] }));
  };
  const toggleSubdept = (sdId: string) => {
    setForm(prev => ({ ...prev, subdepartmentIds: prev.subdepartmentIds.includes(sdId) ? prev.subdepartmentIds.filter(s => s !== sdId) : [...prev.subdepartmentIds, sdId] }));
  };

  // For leaders, only show subdepartments from their own departments
  const availableSubdepts = isLeader
    ? subdepartments.filter(s => s.active && leaderDeptIds.includes(s.departmentId))
    : subdepartments.filter(s => s.active && form.departmentIds.includes(s.departmentId));

  const pageTitle = isLeader ? 'Mi Equipo' : 'Gestión de Usuarios';

  const handleExport = async () => {
    const passwordMap: Record<string, string> = {};
    if (MOCK_MODE) {
      Object.assign(passwordMap, mockPasswords);
    } else {
      const { supabase } = await import('@/integrations/supabase/client');
      const { data: rows } = await supabase.from('app_users').select('email,password');
      for (const r of rows || []) passwordMap[r.email.toLowerCase().trim()] = r.password || '';
    }
    const data = visibleUsers.map(u => ({
      Nombre: u.name,
      Correo: u.email,
      Contraseña: passwordMap[u.email.toLowerCase().trim()] || '',
      Rol: u.role === 'admin' ? 'Admin' : u.role === 'leader' ? 'Líder' : 'Usuario',
      Departamentos: getDeptNames(u.departmentIds),
      Subdepartamentos: getSubdeptNames(u.subdepartmentIds),
      Estado: u.active ? 'Activo' : 'Inactivo',
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Usuarios');
    XLSX.writeFile(wb, 'usuarios.xlsx');
  };

  return (
    <AppLayout title={pageTitle} onSearch={setSearch} searchPlaceholder="Buscar usuarios..." actions={isAdmin ? <div className="page-actions"><Button variant="outline" size="sm" className="w-full sm:w-auto" onClick={handleExport}><Download className="w-4 h-4 sm:mr-2" /><span className="hidden sm:inline">Exportar</span></Button><Button size="sm" className="w-full sm:w-auto btn-gradient" onClick={openCreate}><Plus className="w-4 h-4 sm:mr-2" /><span className="hidden sm:inline">Crear</span></Button></div> : undefined}>
      <div className="filter-bar">
        {isAdmin && (
          <Select value={filterRole} onValueChange={setFilterRole}>
            <SelectTrigger className="w-full sm:w-40" data-filter-select><SelectValue placeholder="Rol" /></SelectTrigger>
            <SelectContent><SelectItem value="all">Todos los roles</SelectItem><SelectItem value="admin">Admin</SelectItem><SelectItem value="leader">Líder</SelectItem><SelectItem value="user">Usuario</SelectItem></SelectContent>
          </Select>
        )}
        {isAdmin && (
          <Select value={filterDept} onValueChange={setFilterDept}>
            <SelectTrigger className="w-full sm:w-48" data-filter-select><SelectValue placeholder="Departamento" /></SelectTrigger>
            <SelectContent><SelectItem value="all">Todos</SelectItem>{departments.map(d => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}</SelectContent>
          </Select>
        )}
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-full sm:w-40" data-filter-select><SelectValue placeholder="Estado" /></SelectTrigger>
          <SelectContent><SelectItem value="all">Todos</SelectItem><SelectItem value="active">Activos</SelectItem><SelectItem value="inactive">Inactivos</SelectItem></SelectContent>
        </Select>
      </div>

      {/* Mobile cards */}
      <div className="lg:hidden space-y-3">
        {filtered.map(u => (
          <div key={u.id} className="bg-card border border-border rounded-lg p-4 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="font-medium truncate">{u.name}</div>
                <div className="text-sm text-muted-foreground break-all">{u.email}</div>
              </div>
              <div className="flex gap-1 shrink-0">
                <Button variant="ghost" size="sm" onClick={() => openEdit(u)}><Pencil className="w-4 h-4" /></Button>
                {isAdmin && (
                  <Button variant="ghost" size="sm" onClick={() => { if (confirm('¿Estás seguro de eliminar este usuario?')) deleteUser(u.id); }} className="text-destructive hover:text-destructive"><Trash2 className="w-4 h-4" /></Button>
                )}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className={u.role === 'admin' ? 'badge-admin' : 'badge-active'}>{u.role === 'admin' ? 'Admin' : u.role === 'leader' ? 'Líder' : 'Usuario'}</span>
              <span className={u.active ? 'badge-active' : 'badge-inactive'}>{u.active ? 'Activo' : 'Inactivo'}</span>
            </div>
            <div className="text-xs space-y-1 pt-1 border-t border-border">
              <div className="stack-row">
                <span className="stack-label">Departamento</span>
                <span className="stack-value">{getDeptNames(u.departmentIds)}</span>
              </div>
              <div className="stack-row">
                <span className="stack-label">Subdepartamento</span>
                <span className="stack-value">{getSubdeptNames(u.subdepartmentIds)}</span>
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && <div className="text-center py-8 text-muted-foreground">No se encontraron usuarios</div>}
      </div>

      {/* Escritorio — tabla */}
      <div className="data-table hidden lg:block overflow-x-auto">
        <table className="w-full">
          <thead><tr><th>Nombre</th><th>Correo</th><th>Rol</th><th>Departamento</th><th>Subdepartamento</th><th>Estado</th><th>Acciones</th></tr></thead>
          <tbody>
            {filtered.map(u => (
              <tr key={u.id} className="hover:bg-muted/30">
                <td className="font-medium">{u.name}</td>
                <td className="text-muted-foreground">{u.email}</td>
                <td><span className={u.role === 'admin' ? 'badge-admin' : u.role === 'leader' ? 'badge-active' : 'badge-active'}>{u.role === 'admin' ? 'Admin' : u.role === 'leader' ? 'Líder' : 'Usuario'}</span></td>
                <td className="text-sm">{getDeptNames(u.departmentIds)}</td>
                <td className="text-sm">{getSubdeptNames(u.subdepartmentIds)}</td>
                <td><span className={u.active ? 'badge-active' : 'badge-inactive'}>{u.active ? 'Activo' : 'Inactivo'}</span></td>
                <td className="flex gap-1">
                  <Button variant="ghost" size="sm" onClick={() => openEdit(u)}><Pencil className="w-4 h-4" /></Button>
                  {isAdmin && (
                    <Button variant="ghost" size="sm" onClick={() => { if (confirm('¿Estás seguro de eliminar este usuario?')) deleteUser(u.id); }} className="text-destructive hover:text-destructive"><Trash2 className="w-4 h-4" /></Button>
                  )}
                </td>
              </tr>
            ))}
            {filtered.length === 0 && <tr><td colSpan={7} className="text-center py-8 text-muted-foreground">No se encontraron usuarios</td></tr>}
          </tbody>
        </table>
      </div>


      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{isLeader ? 'Asignar Subdepartamentos' : (editing ? 'Editar Usuario' : 'Crear Usuario')}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            {isAdmin && (
              <>
                <div className="space-y-1"><Label>Nombre</Label><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} autoComplete="off" /></div>
                <div className="space-y-1"><Label>Correo</Label><Input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} autoComplete="off" /></div>
                <div className="space-y-1">
                  <Label>{editing ? 'Nueva Contraseña (dejar vacío para mantener)' : 'Contraseña'}</Label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Input type={showPassword ? 'text' : 'password'} value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder={editing ? '••••••••' : ''} className="pr-10" autoComplete="new-password" />
                      <button type="button" onClick={() => setShowPassword(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    <Button type="button" variant="outline" size="icon" onClick={() => {
                      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
                      let pwd = '';
                      for (let i = 0; i < 10; i++) pwd += chars.charAt(Math.floor(Math.random() * chars.length));
                      setForm(f => ({ ...f, password: pwd }));
                      setShowPassword(true);
                    }} title="Generar contraseña aleatoria">
                      <RefreshCw className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <div className="space-y-1">
                  <Label>Rol</Label>
                  <Select value={form.role} onValueChange={v => setForm(f => ({ ...f, role: v as UserRole }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value="admin">Administrador</SelectItem><SelectItem value="leader">Líder</SelectItem><SelectItem value="user">Usuario</SelectItem></SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label>Departamentos</Label>
                  <div className="flex flex-wrap gap-2">{departments.filter(d => d.active).map(d => (
                    <button key={d.id} onClick={() => toggleDept(d.id)} className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${form.departmentIds.includes(d.id) ? 'bg-primary text-primary-foreground border-primary' : 'bg-muted text-muted-foreground border-border'}`}>{d.name}</button>
                  ))}</div>
                </div>
              </>
            )}
            {isLeader && editing && (
              <>
                <div className="space-y-1">
                  <Label>Usuario</Label>
                  <p className="text-sm text-muted-foreground">{editing.name} ({editing.email})</p>
                </div>
                <div className="space-y-1">
                  <Label>Nueva Contraseña (dejar vacío para mantener)</Label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Input type={showPassword ? 'text' : 'password'} value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="••••••••" className="pr-10" autoComplete="new-password" />
                      <button type="button" onClick={() => setShowPassword(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    <Button type="button" variant="outline" size="icon" onClick={() => {
                      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
                      let pwd = '';
                      for (let i = 0; i < 10; i++) pwd += chars.charAt(Math.floor(Math.random() * chars.length));
                      setForm(f => ({ ...f, password: pwd }));
                      setShowPassword(true);
                    }} title="Generar contraseña aleatoria">
                      <RefreshCw className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </>
            )}
            <div className="space-y-1">
              <Label>Subdepartamentos</Label>
              <div className="flex flex-wrap gap-2">{availableSubdepts.map(s => (
                <button key={s.id} onClick={() => toggleSubdept(s.id)} className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${form.subdepartmentIds.includes(s.id) ? 'bg-primary text-primary-foreground border-primary' : 'bg-muted text-muted-foreground border-border'}`}>{s.name}</button>
              ))}</div>
              {availableSubdepts.length === 0 && <p className="text-xs text-muted-foreground">No hay subdepartamentos disponibles</p>}
            </div>
            {isAdmin && (
              <div className="flex items-center gap-2">
                <Label>Estado</Label>
                <button onClick={() => setForm(f => ({ ...f, active: !f.active }))} className={`px-3 py-1 rounded-full text-xs font-medium ${form.active ? 'badge-active' : 'badge-inactive'}`}>{form.active ? 'Activo' : 'Inactivo'}</button>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancelar</Button>
            <Button onClick={handleSave}>{isLeader ? 'Guardar' : (editing ? 'Guardar Cambios' : 'Crear')}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
};

export default UsersPage;
