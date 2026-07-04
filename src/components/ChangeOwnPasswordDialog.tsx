import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useData } from '@/contexts/DataContext';
import { useToast } from '@/hooks/use-toast';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const ChangeOwnPasswordDialog: React.FC<Props> = ({ open, onOpenChange }) => {
  const { currentUser } = useAuth();
  const { updateUser } = useData();
  const { toast } = useToast();
  const [pwd, setPwd] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!currentUser) return;
    if (pwd.length < 6) { toast({ title: 'Error', description: 'La contraseña debe tener al menos 6 caracteres', variant: 'destructive' }); return; }
    if (pwd !== confirm) { toast({ title: 'Error', description: 'Las contraseñas no coinciden', variant: 'destructive' }); return; }
    setSaving(true);
    await updateUser(currentUser.id, { password: pwd });
    setSaving(false);
    toast({ title: 'Éxito', description: 'Contraseña actualizada' });
    setPwd(''); setConfirm(''); setShow(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader><DialogTitle>Cambiar mi contraseña</DialogTitle></DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-1">
            <Label>Nueva contraseña</Label>
            <div className="relative">
              <Input type={show ? 'text' : 'password'} value={pwd} onChange={e => setPwd(e.target.value)} className="pr-10" autoComplete="new-password" />
              <button type="button" onClick={() => setShow(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <div className="space-y-1">
            <Label>Confirmar contraseña</Label>
            <Input type={show ? 'text' : 'password'} value={confirm} onChange={e => setConfirm(e.target.value)} autoComplete="new-password" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button onClick={handleSave} disabled={saving}>Guardar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ChangeOwnPasswordDialog;
