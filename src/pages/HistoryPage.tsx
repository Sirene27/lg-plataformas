import React from 'react';
import AppLayout from '@/components/layout/AppLayout';
import { useData } from '@/contexts/DataContext';
import { Plus, Pencil, Trash2, Clock } from 'lucide-react';

const actionIcons = { create: Plus, edit: Pencil, delete: Trash2 };
const actionLabels = { create: 'Creación', edit: 'Edición', delete: 'Eliminación' };
const actionColors = { create: 'bg-success', edit: 'bg-warning', delete: 'bg-destructive' };

const HistoryPage: React.FC = () => {
  const { history } = useData();

  return (
    <AppLayout title="Historial de Cambios">
      <div className="bg-card rounded-xl border shadow-sm overflow-hidden">
        <div className="px-4 sm:px-5 py-4 border-b flex items-center gap-2">
          <Clock className="w-4 h-4 text-muted-foreground shrink-0" />
          <h3 className="text-sm font-semibold text-foreground">Registro de Actividad</h3>
        </div>
        <div className="divide-y">
          {history.map(h => {
            const Icon = actionIcons[h.action];
            return (
              <div
                key={h.id}
                className="flex flex-col sm:flex-row sm:items-start gap-3 sm:gap-4 px-4 sm:px-5 py-4 hover:bg-muted/20"
              >
                <div
                  className={`w-9 h-9 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center shrink-0 ${actionColors[h.action]}/15`}
                >
                  <Icon
                    className="w-4 h-4"
                    style={{
                      color: `var(--${h.action === 'create' ? 'success' : h.action === 'edit' ? 'warning' : 'destructive'})`,
                    }}
                  />
                </div>
                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                      {actionLabels[h.action]}
                    </span>
                    <span className="text-xs text-muted-foreground capitalize">{h.entityType}</span>
                  </div>
                  <p className="text-sm text-foreground">
                    <span className="font-medium">{h.entityName}</span> — {h.details}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Por {h.performedBy} · {new Date(h.timestamp).toLocaleString('es-CO')}
                  </p>
                </div>
              </div>
            );
          })}
          {history.length === 0 && (
            <p className="text-center py-8 text-muted-foreground">Sin actividad registrada</p>
          )}
        </div>
      </div>
    </AppLayout>
  );
};

export default HistoryPage;
