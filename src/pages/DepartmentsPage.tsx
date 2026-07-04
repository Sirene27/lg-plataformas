import React, { useState, useMemo } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import { useData } from '@/contexts/DataContext';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Plus, Pencil, ChevronDown, ChevronRight, Users, KeyRound, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const DepartmentsPage: React.FC = () => {
  const { departments, subdepartments, users, accesses, addDepartment, updateDepartment, deleteDepartment, addSubdepartment, updateSubdepartment, deleteSubdepartment } = useData();
  const { isAdmin, isLeader, currentUser } = useAuth();
  const { toast } = useToast();
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [deptDialog, setDeptDialog] = useState(false);
  const [subDialog, setSubDialog] = useState(false);
  const [editingDept, setEditingDept] = useState<string | null>(null);
  const [editingSub, setEditingSub] = useState<string | null>(null);
  const [parentDeptId, setParentDeptId] = useState('');
  const [form, setForm] = useState({ name: '', description: '', active: true });

  const toggle = (id: string) => setExpanded(prev => ({ ...prev, [id]: !prev[id] }));

  const openCreateDept = () => { setEditingDept(null); setForm({ name: '', description: '', active: true }); setDeptDialog(true); };
  const openEditDept = (d: typeof departments[0]) => { setEditingDept(d.id); setForm({ name: d.name, description: d.description, active: d.active }); setDeptDialog(true); };
  const openCreateSub = (deptId: string) => { setEditingSub(null); setParentDeptId(deptId); setForm({ name: '', description: '', active: true }); setSubDialog(true); };
  const openEditSub = (s: typeof subdepartments[0]) => { setEditingSub(s.id); setParentDeptId(s.departmentId); setForm({ name: s.name, description: s.description, active: s.active }); setSubDialog(true); };

  const saveDept = () => {
    if (!form.name.trim()) { toast({ title: 'Error', description: 'El nombre es requerido', variant: 'destructive' }); return; }
    if (editingDept) updateDepartment(editingDept, form);
    else addDepartment(form);
    toast({ title: 'Éxito', description: editingDept ? 'Departamento actualizado' : 'Departamento creado' });
    setDeptDialog(false);
  };

  const saveSub = () => {
    if (!form.name.trim()) { toast({ title: 'Error', description: 'El nombre es requerido', variant: 'destructive' }); return; }
    if (editingSub) updateSubdepartment(editingSub, form);
    else addSubdepartment({ ...form, departmentId: parentDeptId });
    toast({ title: 'Éxito', description: editingSub ? 'Subdepartamento actualizado' : 'Subdepartamento creado' });
    setSubDialog(false);
  };

  const visibleDepartments = useMemo(() => {
    if (isAdmin) return departments;
    if (isLeader && currentUser) return departments.filter(d => currentUser.departmentIds.includes(d.id));
    return [];
  }, [departments, isAdmin, isLeader, currentUser]);

  return (
    <AppLayout title={isLeader ? 'Mis Subdepartamentos' : 'Departamentos'} actions={isAdmin ? <Button onClick={openCreateDept}><Plus className="w-4 h-4 mr-2" /> Crear Departamento</Button> : undefined}>
      <div className="space-y-4">
        {visibleDepartments.map(dept => {
          const subs = subdepartments.filter(s => s.departmentId === dept.id);
          const userCount = users.filter(u => u.departmentIds.includes(dept.id)).length;
          const accessCount = accesses.filter(a => a.departmentIds.includes(dept.id)).length;
          const isOpen = expanded[dept.id] ?? isLeader;

          return (
            <div key={dept.id} className="bg-card rounded-xl border shadow-sm overflow-hidden">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 px-4 md:px-5 py-4 cursor-pointer hover:bg-muted/30" onClick={() => toggle(dept.id)}>
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  {isOpen ? <ChevronDown className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" /> : <ChevronRight className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />}
                  <div className="min-w-0 flex-1">
                    <h3 className="text-base font-semibold text-foreground">{dept.name}</h3>
                    <p className="text-xs text-muted-foreground">{dept.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 md:gap-4 flex-wrap pl-8 md:pl-0">
                  <span className="flex items-center gap-1 text-xs text-muted-foreground"><Users className="w-3.5 h-3.5" /> {userCount}</span>
                  <span className="flex items-center gap-1 text-xs text-muted-foreground"><KeyRound className="w-3.5 h-3.5" /> {accessCount}</span>
                  <span className={dept.active ? 'badge-active' : 'badge-inactive'}>{dept.active ? 'Activo' : 'Inactivo'}</span>
                  {isAdmin && <Button variant="ghost" size="sm" onClick={e => { e.stopPropagation(); openEditDept(dept); }}><Pencil className="w-4 h-4" /></Button>}
                  {isAdmin && <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={e => { e.stopPropagation(); if (confirm('¿Eliminar este departamento y sus subdepartamentos?')) deleteDepartment(dept.id); }}><Trash2 className="w-4 h-4" /></Button>}
                </div>
              </div>

              {isOpen && (
                <div className="border-t px-4 md:px-5 py-4 bg-muted/20">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-sm font-medium text-foreground">Subdepartamentos ({subs.length})</p>
                    <Button variant="outline" size="sm" onClick={() => openCreateSub(dept.id)}><Plus className="w-3.5 h-3.5 mr-1" /> Agregar</Button>
                  </div>
                  {subs.length === 0 ? (
                    <p className="text-sm text-muted-foreground">Sin subdepartamentos</p>
                  ) : (
                    <div className="space-y-2">
                      {subs.map(s => {
                        const subUsers = users.filter(u => u.subdepartmentIds.includes(s.id)).length;
                        const subAccesses = accesses.filter(a => a.subdepartmentIds.includes(s.id)).length;
                        return (
                          <div key={s.id} className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 bg-card rounded-lg border px-4 py-3">
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-medium text-foreground">{s.name}</p>
                              <p className="text-xs text-muted-foreground">{s.description}</p>
                            </div>
                            <div className="flex items-center gap-3 flex-wrap">
                              <span className="text-xs text-muted-foreground"><Users className="w-3 h-3 inline mr-1" />{subUsers}</span>
                              <span className="text-xs text-muted-foreground"><KeyRound className="w-3 h-3 inline mr-1" />{subAccesses}</span>
                              <span className={s.active ? 'badge-active' : 'badge-inactive'}>{s.active ? 'Activo' : 'Inactivo'}</span>
                              <Button variant="ghost" size="sm" onClick={() => openEditSub(s)}><Pencil className="w-3.5 h-3.5" /></Button>
                              <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => { if (confirm('¿Eliminar este subdepartamento?')) deleteSubdepartment(s.id); }}><Trash2 className="w-3.5 h-3.5" /></Button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Dept Dialog */}
      <Dialog open={deptDialog} onOpenChange={setDeptDialog}>
        <DialogContent><DialogHeader><DialogTitle>{editingDept ? 'Editar' : 'Crear'} Departamento</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1"><Label>Nombre</Label><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
            <div className="space-y-1"><Label>Descripción</Label><Input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} /></div>
            <div className="flex items-center gap-2"><Label>Estado</Label><button onClick={() => setForm(f => ({ ...f, active: !f.active }))} className={form.active ? 'badge-active' : 'badge-inactive'}>{form.active ? 'Activo' : 'Inactivo'}</button></div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setDeptDialog(false)}>Cancelar</Button><Button onClick={saveDept}>Guardar</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Sub Dialog */}
      <Dialog open={subDialog} onOpenChange={setSubDialog}>
        <DialogContent><DialogHeader><DialogTitle>{editingSub ? 'Editar' : 'Crear'} Subdepartamento</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1"><Label>Nombre</Label><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
            <div className="space-y-1"><Label>Descripción</Label><Input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} /></div>
            <div className="flex items-center gap-2"><Label>Estado</Label><button onClick={() => setForm(f => ({ ...f, active: !f.active }))} className={form.active ? 'badge-active' : 'badge-inactive'}>{form.active ? 'Activo' : 'Inactivo'}</button></div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setSubDialog(false)}>Cancelar</Button><Button onClick={saveSub}>Guardar</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
};

export default DepartmentsPage;
