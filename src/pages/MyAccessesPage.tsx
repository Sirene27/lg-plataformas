import React, { useState } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import { useData } from '@/contexts/DataContext';
import { Eye, EyeOff, Copy, ExternalLink } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const MyAccessesPage: React.FC = () => {
  const { getVisibleAccesses, departments, subdepartments } = useData();
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const [visiblePwds, setVisiblePwds] = useState<Record<string, boolean>>({});

  const accesses = getVisibleAccesses();
  const filtered = accesses.filter(a => {
    if (!search) return true;
    const q = search.toLowerCase();
    return a.platformName.toLowerCase().includes(q) || a.username.toLowerCase().includes(q) || a.departmentIds.some(dId => departments.find(d => d.id === dId)?.name.toLowerCase().includes(q));
  });

  const copy = (text: string, label: string) => { navigator.clipboard.writeText(text); toast({ title: 'Copiado', description: `${label} copiado al portapapeles` }); };

  return (
    <AppLayout title="Mis Accesos" onSearch={setSearch} searchPlaceholder="Buscar acceso...">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map(a => (
          <div key={a.id} className="bg-card rounded-xl border shadow-sm p-5 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="text-base font-semibold text-foreground">{a.platformName}</h3>
                <p className="text-xs text-muted-foreground">{a.category}</p>
              </div>
              <span className="badge-active">Activo</span>
            </div>

            <div className="space-y-3">
              {a.url && (
                <div className="flex items-center gap-2">
                  <ExternalLink className="w-4 h-4 text-muted-foreground shrink-0" />
                  <a href={a.url} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline truncate">{a.url}</a>
                  <button onClick={() => copy(a.url, 'Link')} className="text-muted-foreground hover:text-foreground shrink-0"><Copy className="w-3.5 h-3.5" /></button>
                </div>
              )}

              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground w-16 shrink-0">Usuario</span>
                <span className="text-sm text-foreground flex-1 truncate">{a.username}</span>
                <button onClick={() => copy(a.username, 'Correo')} className="text-muted-foreground hover:text-foreground shrink-0"><Copy className="w-3.5 h-3.5" /></button>
              </div>

              {a.authMethod === 'google' ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground w-16 shrink-0">Google</span>
                  <span className="text-sm text-foreground flex-1 truncate">{a.googleAccount}</span>
                  {a.googleAccount && <button onClick={() => copy(a.googleAccount, 'Cuenta Google')} className="text-muted-foreground hover:text-foreground shrink-0"><Copy className="w-3.5 h-3.5" /></button>}
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground w-16 shrink-0">Clave</span>
                  <span className="text-sm font-mono text-foreground flex-1 truncate">{visiblePwds[a.id] ? a.password : '••••••••'}</span>
                  <button onClick={() => setVisiblePwds(p => ({ ...p, [a.id]: !p[a.id] }))} className="text-muted-foreground hover:text-foreground shrink-0">{visiblePwds[a.id] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}</button>
                  <button onClick={() => copy(a.password, 'Contraseña')} className="text-muted-foreground hover:text-foreground shrink-0"><Copy className="w-3.5 h-3.5" /></button>
                </div>
              )}

              <div className="pt-2 border-t">
                <p className="text-xs text-muted-foreground">
                  {a.departmentIds.map(dId => departments.find(d => d.id === dId)?.name).filter(Boolean).join(', ')}
                  {a.subdepartmentIds.length > 0 && ` > ${a.subdepartmentIds.map(sId => subdepartments.find(s => s.id === sId)?.name).filter(Boolean).join(', ')}`}
                </p>
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && <div className="col-span-full text-center py-12 text-muted-foreground">No tienes accesos asignados</div>}
      </div>
    </AppLayout>
  );
};

export default MyAccessesPage;
