import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Eye, EyeOff, Mail, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import BrandLogo from '@/components/BrandLogo';
import ThemeToggle from '@/components/ThemeToggle';
import { MOCK_MODE } from '@/config/mockMode';
import { DEFAULT_ADMIN_EMAIL } from '@/data/mockTenants';

const Login: React.FC = () => {
  const { requestLoginCode, verifyLoginCode, mockLogin } = useAuth();
  const { toast } = useToast();
  const [step, setStep] = useState<'credentials' | 'code'>('credentials');
  const [adminEmail, setAdminEmail] = useState(DEFAULT_ADMIN_EMAIL);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [userId, setUserId] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminEmail.trim()) {
      toast({ title: 'Error', description: 'Ingresa el correo del administrador', variant: 'destructive' });
      return;
    }
    if (!email.trim()) {
      toast({ title: 'Error', description: 'Ingresa tu correo electrónico', variant: 'destructive' });
      return;
    }

    if (MOCK_MODE) {
      setLoading(true);
      const res = await mockLogin(adminEmail, email);
      setLoading(false);
      if (!res.ok) {
        toast({ title: 'Error', description: res.error || 'No se pudo iniciar sesión', variant: 'destructive' });
      }
      return;
    }

    setLoading(true);
    const res = await requestLoginCode(adminEmail, email, password);
    setLoading(false);
    if (!res.ok) {
      toast({ title: 'Error', description: res.error || 'No se pudo iniciar sesión', variant: 'destructive' });
      return;
    }
    setUserId(res.userId!);
    setStep('code');
    toast({ title: 'Código enviado', description: 'Revisa tu correo. El código vence en 5 minutos.' });
  };

  const handleCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (code.trim().length !== 6) {
      toast({ title: 'Error', description: 'El código debe tener 6 dígitos', variant: 'destructive' });
      return;
    }
    setLoading(true);
    const res = await verifyLoginCode(userId, code.trim());
    setLoading(false);
    if (!res.ok) {
      toast({ title: 'Error', description: res.error || 'Código inválido', variant: 'destructive' });
    }
  };

  const resend = async () => {
    setLoading(true);
    const res = await requestLoginCode(adminEmail, email, password);
    setLoading(false);
    if (res.ok) {
      setUserId(res.userId!);
      toast({ title: 'Código reenviado', description: 'Revisa tu correo.' });
    } else {
      toast({ title: 'Error', description: res.error || 'No se pudo reenviar', variant: 'destructive' });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center login-bg px-4 py-8 relative">
      <div className="absolute top-4 right-4">
        <ThemeToggle variant="inline" />
      </div>
      <div className="w-full max-w-md">
        <div className="bg-card/95 backdrop-blur rounded-2xl shadow-xl border border-border/60 p-6 sm:p-8">
          <div className="flex flex-col items-center mb-8">
            <BrandLogo size="lg" />
          </div>

          {MOCK_MODE && (
            <div className="mb-5 rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-center text-xs text-muted-foreground">
              Modo demostración — datos ficticios, sin base de datos. Puedes ingresar con cualquier correo.
            </div>
          )}

          {step === 'credentials' ? (
            <form onSubmit={handleCredentials} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="adminEmail">Correo del administrador</Label>
                <Input
                  id="adminEmail"
                  type="email"
                  placeholder="lina@linaguarin.com"
                  value={adminEmail}
                  onChange={e => setAdminEmail(e.target.value)}
                  autoComplete="off"
                />
                <p className="text-xs text-muted-foreground">
                  Define qué empresa verás. Prueba también{' '}
                  <span className="text-primary">maria@novaconsultores.com</span>
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Correo electrónico</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="tu.correo@empresa.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </div>
              {!MOCK_MODE && (
                <div className="space-y-2">
                  <Label htmlFor="password">Contraseña</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPwd ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPwd(!showPwd)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              )}
              <Button type="submit" className="w-full btn-gradient" disabled={loading}>
                {loading ? 'Ingresando...' : MOCK_MODE ? 'Ingresar al demo' : 'Continuar'}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleCode} className="space-y-5">
              <div className="flex items-center gap-2 p-3 rounded-lg bg-secondary/50 text-sm">
                <Mail className="w-4 h-4 text-primary shrink-0" />
                <span className="text-foreground truncate">Código enviado a {email}</span>
              </div>
              <div className="space-y-2">
                <Label htmlFor="code">Código de verificación (6 dígitos)</Label>
                <Input
                  id="code"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="000000"
                  value={code}
                  onChange={e => setCode(e.target.value.replace(/\D/g, ''))}
                  className="text-center text-2xl tracking-[0.5em] font-semibold"
                  autoFocus
                />
                <p className="text-xs text-muted-foreground">El código expira en 5 minutos</p>
              </div>
              <Button type="submit" className="w-full btn-gradient" disabled={loading || code.length !== 6}>
                {loading ? 'Verificando...' : 'Verificar e ingresar'}
              </Button>
              <div className="flex items-center justify-between text-sm">
                <button
                  type="button"
                  onClick={() => {
                    setStep('credentials');
                    setCode('');
                  }}
                  className="text-muted-foreground hover:text-foreground flex items-center gap-1"
                >
                  <ArrowLeft className="w-3 h-3" /> Volver
                </button>
                <button
                  type="button"
                  onClick={resend}
                  disabled={loading}
                  className="text-primary hover:underline"
                >
                  Reenviar código
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;
