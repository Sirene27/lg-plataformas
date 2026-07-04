import React, { useState, useEffect, useCallback } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import { useAuth } from '@/contexts/AuthContext';
import { Plus, ExternalLink, Trash2, Pencil, Link as LinkIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { MOCK_MODE } from '@/config/mockMode';

interface PersonalLink {
  id: string;
  name: string;
  url: string;
}

const storageKey = (userId: string) => `mock-personal-links-${userId}`;

const PersonalLinksPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { toast } = useToast();
  const [links, setLinks] = useState<PersonalLink[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<PersonalLink | null>(null);
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [search, setSearch] = useState('');

  const loadMock = useCallback(() => {
    if (!currentUser) return;
    try {
      const raw = localStorage.getItem(storageKey(currentUser.id));
      setLinks(raw ? (JSON.parse(raw) as PersonalLink[]) : []);
    } catch {
      setLinks([]);
    }
  }, [currentUser]);

  const load = useCallback(async () => {
    if (!currentUser) return;
    if (MOCK_MODE) {
      loadMock();
      return;
    }
    const { supabase } = await import('@/integrations/supabase/client');
    const { data } = await supabase
      .from('personal_links')
      .select('*')
      .eq('user_id', currentUser.id)
      .order('name');
    setLinks((data || []) as PersonalLink[]);
  }, [currentUser, loadMock]);

  useEffect(() => {
    load();
  }, [load]);

  const persistMock = (next: PersonalLink[]) => {
    if (!currentUser) return;
    localStorage.setItem(storageKey(currentUser.id), JSON.stringify(next));
    setLinks(next);
  };

  const openNew = () => {
    setEditing(null);
    setName('');
    setUrl('');
    setOpen(true);
  };
  const openEdit = (l: PersonalLink) => {
    setEditing(l);
    setName(l.name);
    setUrl(l.url);
    setOpen(true);
  };

  const save = async () => {
    if (!name.trim() || !url.trim()) {
      toast({ title: 'Error', description: 'Completa nombre y enlace', variant: 'destructive' });
      return;
    }
    let normalizedUrl = url.trim();
    if (!/^https?:\/\//i.test(normalizedUrl)) normalizedUrl = 'https://' + normalizedUrl;

    if (MOCK_MODE) {
      if (editing) {
        persistMock(
          links.map(l =>
            l.id === editing.id ? { ...l, name: name.trim(), url: normalizedUrl } : l
          )
        );
        toast({ title: 'Enlace actualizado' });
      } else {
        persistMock([
          ...links,
          { id: `pl-${Date.now()}`, name: name.trim(), url: normalizedUrl },
        ]);
        toast({ title: 'Enlace agregado' });
      }
      setOpen(false);
      return;
    }

    const { supabase } = await import('@/integrations/supabase/client');
    if (editing) {
      await supabase
        .from('personal_links')
        .update({ name: name.trim(), url: normalizedUrl, updated_at: new Date().toISOString() })
        .eq('id', editing.id);
      toast({ title: 'Enlace actualizado' });
    } else {
      await supabase.from('personal_links').insert({
        user_id: currentUser!.id,
        name: name.trim(),
        url: normalizedUrl,
      });
      toast({ title: 'Enlace agregado' });
    }
    setOpen(false);
    load();
  };

  const remove = async (id: string) => {
    if (!confirm('¿Eliminar este enlace?')) return;
    if (MOCK_MODE) {
      persistMock(links.filter(l => l.id !== id));
      return;
    }
    const { supabase } = await import('@/integrations/supabase/client');
    await supabase.from('personal_links').delete().eq('id', id);
    load();
  };

  const filtered = links.filter(
    l =>
      !search ||
      l.name.toLowerCase().includes(search.toLowerCase()) ||
      l.url.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AppLayout
      title="Mis Links Personales"
      onSearch={setSearch}
      searchPlaceholder="Buscar enlace..."
      actions={
        <Button onClick={openNew} className="btn-gradient">
          <Plus className="w-4 h-4 mr-1" /> Agregar
        </Button>
      }
    >
      {filtered.length === 0 ? (
        <div className="bg-card rounded-xl border p-12 text-center">
          <LinkIcon className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
          <p className="text-foreground font-medium">No tienes enlaces guardados</p>
          <p className="text-sm text-muted-foreground mt-1">
            Agrega los sitios que sueles usar para acceder rápido.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(l => (
            <div
              key={l.id}
              className="bg-card rounded-xl border shadow-sm p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-semibold text-foreground truncate">{l.name}</h3>
                  <p className="text-xs text-muted-foreground truncate">{l.url}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <a href={l.url} target="_blank" rel="noopener noreferrer" className="flex-1">
                  <Button variant="secondary" size="sm" className="w-full">
                    <ExternalLink className="w-3.5 h-3.5 mr-1" />
                    Abrir
                  </Button>
                </a>
                <Button variant="ghost" size="icon" onClick={() => openEdit(l)}>
                  <Pencil className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => remove(l.id)}>
                  <Trash2 className="w-4 h-4 text-destructive" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? 'Editar enlace' : 'Nuevo enlace'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Nombre</Label>
              <Input
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Ej. Notion, Trello, Banco..."
              />
            </div>
            <div className="space-y-2">
              <Label>Enlace</Label>
              <Input value={url} onChange={e => setUrl(e.target.value)} placeholder="https://..." />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={save} className="btn-gradient">
              {editing ? 'Guardar' : 'Agregar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
};

export default PersonalLinksPage;
