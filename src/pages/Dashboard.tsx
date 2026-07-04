import React from 'react';
import AppLayout from '@/components/layout/AppLayout';
import { useData } from '@/contexts/DataContext';
import { Users, Building2, KeyRound, FolderTree, Activity, Clock } from 'lucide-react';

const Dashboard: React.FC = () => {
  const { users, departments, subdepartments, accesses, history } = useData();
  const activeAccesses = accesses.filter(a => a.active).length;
  const inactiveAccesses = accesses.filter(a => !a.active).length;
  const recentAccesses = [...accesses].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);

  const stats = [
    { label: 'Total Usuarios', value: users.length, icon: Users, color: 'hsl(var(--primary))' },
    { label: 'Departamentos', value: departments.length, icon: Building2, color: 'hsl(var(--info))' },
    { label: 'Subdepartamentos', value: subdepartments.length, icon: FolderTree, color: 'hsl(var(--warning))' },
    { label: 'Accesos Registrados', value: accesses.length, icon: KeyRound, color: 'hsl(var(--success))' },
    { label: 'Accesos Activos', value: activeAccesses, icon: Activity, color: 'hsl(var(--success))' },
    { label: 'Accesos Inactivos', value: inactiveAccesses, icon: Activity, color: 'hsl(var(--destructive))' },
  ];

  return (
    <AppLayout title="Dashboard">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
        {stats.map(s => (
          <div key={s.label} className="stat-card flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${s.color}15` }}>
              <s.icon className="w-6 h-6" style={{ color: s.color }} />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">{s.label}</p>
              <p className="text-2xl font-bold text-foreground">{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-card rounded-xl border shadow-sm p-5">
          <h3 className="text-base font-semibold text-foreground mb-4 flex items-center gap-2">
            <Clock className="w-4 h-4 text-muted-foreground" /> Accesos Recientes
          </h3>
          <div className="space-y-3">
            {recentAccesses.map(a => (
              <div key={a.id} className="flex items-center justify-between py-2 border-b last:border-0">
                <div>
                  <p className="text-sm font-medium text-foreground">{a.platformName}</p>
                  <p className="text-xs text-muted-foreground">{a.category}</p>
                </div>
                <span className={a.active ? 'badge-active' : 'badge-inactive'}>
                  {a.active ? 'Activo' : 'Inactivo'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-card rounded-xl border shadow-sm p-5">
          <h3 className="text-base font-semibold text-foreground mb-4 flex items-center gap-2">
            <Activity className="w-4 h-4 text-muted-foreground" /> Actividad Reciente
          </h3>
          <div className="space-y-3">
            {history.slice(0, 5).map(h => (
              <div key={h.id} className="flex items-start gap-3 py-2 border-b last:border-0">
                <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${h.action === 'create' ? 'bg-success' : h.action === 'edit' ? 'bg-warning' : 'bg-destructive'}`} />
                <div>
                  <p className="text-sm text-foreground">
                    <span className="font-medium">{h.performedBy}</span> — {h.details}
                  </p>
                  <p className="text-xs text-muted-foreground">{new Date(h.timestamp).toLocaleDateString('es-CO')}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default Dashboard;
