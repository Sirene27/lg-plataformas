import React, { useState, useMemo } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import { useData } from '@/contexts/DataContext';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Plus, Pencil, Trash2, Eye, EyeOff, Copy, ExternalLink, Download } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { AccessEntry } from '@/types';
import * as XLSX from 'xlsx';

const exportToExcel = (accesses: AccessEntry[], departments: any[], subdepartments: any[]) => {
  const data = accesses.map(a => ({
    Plataforma: a.platformName,
    Categoría: a.category,
    URL: a.url,
    'Correo / Usuario': a.username,
    Método: a.authMethod === 'google' ? 'google' : 'password',
    Contraseña: a.password,
    'Cuenta Google': a.googleAccount || '',
    Notas: a.notes,
    Departamentos: a.departmentIds.map(dId => departments.find((d: any) => d.id === dId)?.name).filter(Boolean).join(', '),
    Subdepartamentos: a.subdepartmentIds.map(sId => subdepartments.find((s: any) => s.id === sId)?.name).filter(Boolean).join(', '),
    Estado: a.active ? 'Activo' : 'Inactivo',
  }));
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Accesos');
  XLSX.writeFile(wb, 'accesos.xlsx');
};

const AccessesPage: React.FC = () => {
  const { accesses, departments, subdepartments, addAccess, updateAccess, deleteAccess } = useData();
  const { toast } = useToast();
  const { currentUser, isAdmin, isLeader } = useAuth();

  const leaderDeptIds = currentUser?.departmentIds || [];
  const visibleAccesses = useMemo(() => {
    if (isAdmin) return accesses;
    if (isLeader) return accesses.filter(a => a.departmentIds.some(dId => leaderDeptIds.includes(dId)));
    return [];
  }, [accesses, isAdmin, isLeader, leaderDeptIds]);

  const visibleDepartments = useMemo(() => {
    if (isAdmin) return departments;
    if (isLeader) return departments.filter(d => leaderDeptIds.includes(d.id));
    return [];
  }, [departments, isAdmin, isLeader, leaderDeptIds]);

  const [search, setSearch] = useState('');
  const [filterDept, setFilterDept] = useState('all');
  const [filterSub, setFilterSub] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editing, setEditing] = useState<AccessEntry | null>(null);
  const [visiblePwds, setVisiblePwds] = useState<Record<string, boolean>>({});

  const emptyForm = { platformName: '', category: '', url: '', username: '', password: '', authMethod: 'password' as 'password' | 'google', googleAccount: '', notes: '', departmentIds: isLeader && leaderDeptIds.length === 1 ? [...leaderDeptIds] : [] as string[], subdepartmentIds: [] as string[], active: true };
  const [form, setForm] = useState(emptyForm);

  const openCreate = () => { setEditing(null); setForm(emptyForm); setDialogOpen(true); };
  const openEdit = (a: AccessEntry) => { setEditing(a); setForm({ platformName: a.platformName, category: a.category, url: a.url, username: a.username, password: a.password, authMethod: a.authMethod || 'password', googleAccount: a.googleAccount || '', notes: a.notes, departmentIds: [...a.departmentIds], subdepartmentIds: [...a.subdepartmentIds], active: a.active }); setDialogOpen(true); };

  const handleSave = () => {
    if (!form.platformName.trim() || form.departmentIds.length === 0) { toast({ title: 'Error', description: 'Nombre y al menos un departamento son requeridos', variant: 'destructive' }); return; }
    if (isLeader && !form.departmentIds.every(dId => leaderDeptIds.includes(dId))) { toast({ title: 'Error', description: 'Solo puedes crear accesos en tus departamentos', variant: 'destructive' }); return; }
    const data = { ...form };
    if (editing) { updateAccess(editing.id, data); toast({ title: 'Éxito', description: 'Acceso actualizado' }); }
    else { addAccess(data); toast({ title: 'Éxito', description: 'Acceso creado' }); }
    setDialogOpen(false);
  };

  const confirmDelete = () => { if (deleteId) { deleteAccess(deleteId); toast({ title: 'Eliminado', description: 'Acceso eliminado correctamente' }); setDeleteId(null); } };

  const copy = (text: string, label: string) => { navigator.clipboard.writeText(text); toast({ title: 'Copiado', description: `${label} copiado al portapapeles` }); };

  const toggleFormDept = (deptId: string) => {
    setForm(prev => ({
      ...prev,
      departmentIds: prev.departmentIds.includes(deptId) ? prev.departmentIds.filter(d => d !== deptId) : [...prev.departmentIds, deptId],
      subdepartmentIds: [],
    }));
  };

  const toggleFormSub = (sId: string) => {
    setForm(prev => ({
      ...prev,
      subdepartmentIds: prev.subdepartmentIds.includes(sId) ? prev.subdepartmentIds.filter(s => s !== sId) : [...prev.subdepartmentIds, sId],
    }));
  };

  const filtered = visibleAccesses.filter(a => {
    if (search && !a.platformName.toLowerCase().includes(search.toLowerCase()) && !a.username.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterDept !== 'all' && !a.departmentIds.includes(filterDept)) return false;
    if (filterSub !== 'all' && !a.subdepartmentIds.includes(filterSub)) return false;
    if (filterStatus !== 'all' && (filterStatus === 'active' ? !a.active : a.active)) return false;
    return true;
  });

  const availableSubs = subdepartments.filter(s => filterDept === 'all' || s.departmentId === filterDept);
  const formSubs = subdepartments.filter(s => form.departmentIds.includes(s.departmentId));

  const getDeptNames = (ids: string[]) => ids.map(id => departments.find(d => d.id === id)?.name).filter(Boolean).join(', ') || '—';

  return (
    <AppLayout title={isLeader ? 'Gestionar Accesos de mi Departamento' : 'Gestión de Accesos'} onSearch={setSearch} searchPlaceholder="Buscar plataforma o correo..." actions={<div className="page-actions"><Button variant="outline" size="sm" className="w-full sm:w-auto" onClick={() => exportToExcel(visibleAccesses, visibleDepartments, subdepartments)}><Download className="w-4 h-4 sm:mr-2" /><span className="hidden sm:inline">Exportar</span></Button><Button size="sm" className="w-full sm:w-auto btn-gradient" onClick={openCreate}><Plus className="w-4 h-4 sm:mr-2" /><span className="hidden sm:inline">Nuevo</span></Button></div>}>
      <div className="filter-bar">
        <Select value={filterDept} onValueChange={v => { setFilterDept(v); setFilterSub('all'); }}>
          <SelectTrigger className="w-full sm:w-48" data-filter-select><SelectValue placeholder="Departamento" /></SelectTrigger>
          <SelectContent><SelectItem value="all">Todos</SelectItem>{visibleDepartments.map(d => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={filterSub} onValueChange={setFilterSub}>
          <SelectTrigger className="w-full sm:w-48" data-filter-select><SelectValue placeholder="Subdepartamento" /></SelectTrigger>
          <SelectContent><SelectItem value="all">Todos</SelectItem>{availableSubs.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-full sm:w-40" data-filter-select><SelectValue placeholder="Estado" /></SelectTrigger>
          <SelectContent><SelectItem value="all">Todos</SelectItem><SelectItem value="active">Activos</SelectItem><SelectItem value="inactive">Inactivos</SelectItem></SelectContent>
        </Select>
      </div>

      {/* Mobile cards */}
      <div className="lg:hidden space-y-3">
        {filtered.map(a => (
          <div key={a.id} className="bg-card border border-border rounded-lg p-4 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <p className="font-medium truncate">{a.platformName}</p>
                <p className="text-xs text-muted-foreground">{a.category}</p>
              </div>
              <div className="flex gap-1 shrink-0">
                <Button variant="ghost" size="sm" onClick={() => openEdit(a)}><Pencil className="w-4 h-4" /></Button>
                <Button variant="ghost" size="sm" onClick={() => setDeleteId(a.id)} className="text-destructive hover:text-destructive"><Trash2 className="w-4 h-4" /></Button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className={a.active ? 'badge-active' : 'badge-inactive'}>{a.active ? 'Activo' : 'Inactivo'}</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-muted">{a.authMethod === 'google' ? 'Cuenta Google' : 'Contraseña'}</span>
              {a.url && <a href={a.url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline inline-flex items-center gap-1 text-xs"><ExternalLink className="w-3 h-3" /> Abrir</a>}
            </div>
            <div className="text-xs space-y-1.5 pt-2 border-t border-border">
              <div className="flex items-center gap-1 flex-wrap">
                <span className="text-muted-foreground">Usuario:</span>
                <span className="break-all">{a.username}</span>
                <button onClick={() => copy(a.username, 'Correo')} className="text-muted-foreground hover:text-foreground"><Copy className="w-3 h-3" /></button>
              </div>
              {a.authMethod === 'google' ? (
                <div className="flex items-center gap-1 flex-wrap">
                  <span className="text-muted-foreground">Cuenta:</span>
                  <span className="break-all">{a.googleAccount}</span>
                  {a.googleAccount && <button onClick={() => copy(a.googleAccount, 'Cuenta Google')} className="text-muted-foreground hover:text-foreground"><Copy className="w-3 h-3" /></button>}
                </div>
              ) : (
                <div className="flex items-center gap-1 flex-wrap">
                  <span className="text-muted-foreground">Contraseña:</span>
                  <span className="font-mono break-all">{visiblePwds[a.id] ? a.password : '••••••••'}</span>
                  <button onClick={() => setVisiblePwds(p => ({ ...p, [a.id]: !p[a.id] }))} className="text-muted-foreground hover:text-foreground">{visiblePwds[a.id] ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}</button>
                  <button onClick={() => copy(a.password, 'Contraseña')} className="text-muted-foreground hover:text-foreground"><Copy className="w-3 h-3" /></button>
                </div>
              )}
              <div><span className="text-muted-foreground">Departamentos:</span> {getDeptNames(a.departmentIds)}</div>
              {a.subdepartmentIds.length > 0 && <div><span className="text-muted-foreground">Subdepartamentos:</span> {a.subdepartmentIds.map(sId => subdepartments.find(s => s.id === sId)?.name).filter(Boolean).join(', ')}</div>}
            </div>
          </div>
        ))}
        {filtered.length === 0 && <div className="text-center py-8 text-muted-foreground">No se encontraron accesos</div>}
      </div>

      <div className="data-table overflow-x-auto hidden lg:block">
        <table className="w-full">
          <thead><tr><th>Plataforma</th><th>Link</th><th>Correo / Usuario</th><th>Método</th><th>Contraseña / Cuenta</th><th>Departamentos</th><th>Estado</th><th>Acciones</th></tr></thead>
          <tbody>
            {filtered.map(a => (
              <tr key={a.id} className="hover:bg-muted/30">
                <td>
                  <p className="font-medium">{a.platformName}</p>
                  <p className="text-xs text-muted-foreground">{a.category}</p>
                </td>
                <td>{a.url ? <a href={a.url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline inline-flex items-center gap-1 text-xs"><ExternalLink className="w-3 h-3" /> Abrir</a> : '—'}</td>
                <td>
                  <div className="flex items-center gap-1">
                    <span className="text-sm">{a.username}</span>
                    <button onClick={() => copy(a.username, 'Correo')} className="text-muted-foreground hover:text-foreground"><Copy className="w-3.5 h-3.5" /></button>
                  </div>
                </td>
                <td>
                  <span className="text-xs font-medium">{a.authMethod === 'google' ? 'Cuenta Google' : 'Contraseña'}</span>
                </td>
                <td>
                  {a.authMethod === 'google' ? (
                    <div className="flex items-center gap-1">
                      <span className="text-sm">{a.googleAccount}</span>
                      {a.googleAccount && <button onClick={() => copy(a.googleAccount, 'Cuenta Google')} className="text-muted-foreground hover:text-foreground"><Copy className="w-3.5 h-3.5" /></button>}
                    </div>
                  ) : (
                    <div className="flex items-center gap-1">
                      <span className="text-sm font-mono">{visiblePwds[a.id] ? a.password : '••••••••'}</span>
                      <button onClick={() => setVisiblePwds(p => ({ ...p, [a.id]: !p[a.id] }))} className="text-muted-foreground hover:text-foreground">{visiblePwds[a.id] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}</button>
                      <button onClick={() => copy(a.password, 'Contraseña')} className="text-muted-foreground hover:text-foreground"><Copy className="w-3.5 h-3.5" /></button>
                    </div>
                  )}
                </td>
                <td>
                  <p className="text-sm">{getDeptNames(a.departmentIds)}</p>
                  {a.subdepartmentIds.length > 0 && <p className="text-xs text-muted-foreground">{a.subdepartmentIds.map(sId => subdepartments.find(s => s.id === sId)?.name).filter(Boolean).join(', ')}</p>}
                </td>
                <td><span className={a.active ? 'badge-active' : 'badge-inactive'}>{a.active ? 'Activo' : 'Inactivo'}</span></td>
                <td>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="sm" onClick={() => openEdit(a)}><Pencil className="w-4 h-4" /></Button>
                    <Button variant="ghost" size="sm" onClick={() => setDeleteId(a.id)} className="text-destructive hover:text-destructive"><Trash2 className="w-4 h-4" /></Button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && <tr><td colSpan={8} className="text-center py-8 text-muted-foreground">No se encontraron accesos</td></tr>}
          </tbody>
        </table>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing ? 'Editar Acceso' : 'Nuevo Acceso'}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1"><Label>Plataforma</Label><Input value={form.platformName} onChange={e => setForm(f => ({ ...f, platformName: e.target.value }))} /></div>
              <div className="space-y-1"><Label>Categoría</Label><Input value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} placeholder="Ej: Cloud, Redes Sociales" /></div>
            </div>
            <div className="space-y-1"><Label>URL</Label><Input value={form.url} onChange={e => setForm(f => ({ ...f, url: e.target.value }))} placeholder="https://..." /></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1"><Label>Correo / Usuario</Label><Input value={form.username} onChange={e => setForm(f => ({ ...f, username: e.target.value }))} /></div>
              <div className="space-y-1">
                <Label>Método de acceso</Label>
                <Select value={form.authMethod} onValueChange={v => setForm(f => ({ ...f, authMethod: v as 'password' | 'google' }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="password">Contraseña</SelectItem>
                    <SelectItem value="google">Cuenta de Google</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            {form.authMethod === 'password' ? (
              <div className="space-y-1"><Label>Contraseña</Label><Input value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} /></div>
            ) : (
              <div className="space-y-1"><Label>Cuenta de Google</Label><Input value={form.googleAccount} onChange={e => setForm(f => ({ ...f, googleAccount: e.target.value }))} placeholder="correo@gmail.com" /></div>
            )}
            <div className="space-y-1">
              <Label>Departamentos</Label>
              <div className="flex flex-wrap gap-2">
                {visibleDepartments.filter(d => d.active).map(d => (
                  <button key={d.id} onClick={() => toggleFormDept(d.id)} className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${form.departmentIds.includes(d.id) ? 'bg-primary text-primary-foreground border-primary' : 'bg-muted text-muted-foreground border-border'}`}>{d.name}</button>
                ))}
              </div>
            </div>
            <div className="space-y-1">
              <Label>Subdepartamentos (opcional)</Label>
              <div className="flex flex-wrap gap-2">
                {formSubs.filter(s => s.active).map(s => (
                  <button key={s.id} onClick={() => toggleFormSub(s.id)} className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${form.subdepartmentIds.includes(s.id) ? 'bg-primary text-primary-foreground border-primary' : 'bg-muted text-muted-foreground border-border'}`}>{s.name}</button>
                ))}
                {formSubs.length === 0 && <span className="text-xs text-muted-foreground">Selecciona un departamento primero</span>}
              </div>
            </div>
            <div className="space-y-1"><Label>Notas</Label><Textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} rows={2} /></div>
            <div className="flex items-center gap-2"><Label>Estado</Label><button onClick={() => setForm(f => ({ ...f, active: !f.active }))} className={form.active ? 'badge-active' : 'badge-inactive'}>{form.active ? 'Activo' : 'Inactivo'}</button></div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setDialogOpen(false)}>Cancelar</Button><Button onClick={handleSave}>Guardar</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>¿Eliminar este acceso?</AlertDialogTitle><AlertDialogDescription>Esta acción no se puede deshacer. El registro será eliminado permanentemente.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground">Eliminar</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppLayout>
  );
};

export default AccessesPage;
