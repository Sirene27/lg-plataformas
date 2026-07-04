import React, { useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import ChangeOwnPasswordDialog from '@/components/ChangeOwnPasswordDialog';
import {
  LayoutDashboard,
  Users,
  Building2,
  KeyRound,
  History,
  LogOut,
  Lock,
  Link as LinkIcon,
} from 'lucide-react';
import { MOCK_MODE } from '@/config/mockMode';
import { APP_BRAND } from '@/config/brand';
import ThemeToggle from '@/components/ThemeToggle';

const adminLinks = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/users', label: 'Usuarios', icon: Users },
  { to: '/departments', label: 'Departamentos', icon: Building2 },
  { to: '/accesses', label: 'Accesos', icon: KeyRound },
  { to: '/personal-links', label: 'Mis Links', icon: LinkIcon },
  { to: '/history', label: 'Historial', icon: History },
];

const leaderLinks = [
  { to: '/my-accesses', label: 'Mis Accesos', icon: KeyRound },
  { to: '/accesses', label: 'Gestionar Accesos', icon: KeyRound },
  { to: '/departments', label: 'Subdepartamentos', icon: Building2 },
  { to: '/team', label: 'Mi Equipo', icon: Users },
  { to: '/personal-links', label: 'Mis Links', icon: LinkIcon },
];

const userLinks = [
  { to: '/my-accesses', label: 'Mis Accesos', icon: KeyRound },
  { to: '/personal-links', label: 'Mis Links', icon: LinkIcon },
];

interface Props {
  onNavigate?: () => void;
  headerAction?: React.ReactNode;
}

const AppSidebar: React.FC<Props> = ({ onNavigate, headerAction }) => {
  const { currentUser, isAdmin, isLeader, logout, adminEmail } = useAuth();
  const location = useLocation();
  const [pwdOpen, setPwdOpen] = useState(false);

  const links = isAdmin ? adminLinks : isLeader ? leaderLinks : userLinks;

  return (
    <aside className="w-64 h-full min-h-0 flex flex-col border-r border-sidebar-border bg-sidebar">
      <div className="px-4 py-5 flex items-center gap-2 shrink-0 border-b border-sidebar-border">
        <img src={APP_BRAND.logoSrc} alt={APP_BRAND.shortName} className="h-9 w-auto shrink-0" />
        <div className="min-w-0 flex-1">
          <h2 className="text-xs font-bold leading-tight text-foreground">{APP_BRAND.name}</h2>
        </div>
        {headerAction}
      </div>

      {MOCK_MODE && adminEmail && (
        <div className="mx-3 mb-2 px-3 py-2 rounded-lg text-[10px] leading-snug bg-primary/10 text-muted-foreground border border-primary/20">
          Demo · Admin: {adminEmail}
        </div>
      )}

      <nav className="flex-1 px-3 mt-2 space-y-1 overflow-y-auto">
        {links.map(link => {
          const active = location.pathname === link.to;
          return (
            <Link
              key={link.to}
              to={link.to}
              onClick={onNavigate}
              className={`sidebar-nav-item ${active ? 'active' : ''}`}
            >
              <link.icon className="w-5 h-5 shrink-0" />
              <span>{link.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="px-3 pb-5 mt-auto">
        <ThemeToggle />
        <div className="rounded-lg px-4 py-3 mb-3 bg-muted border border-border">
          <p className="text-xs font-medium truncate text-foreground">{currentUser?.name}</p>
          <p className="text-xs truncate text-muted-foreground">{currentUser?.email}</p>
        </div>
        {!MOCK_MODE && (
          <button
            onClick={() => setPwdOpen(true)}
            className="sidebar-nav-item w-full justify-start text-xs mb-1"
          >
            <Lock className="w-4 h-4" />
            <span>Cambiar mi contraseña</span>
          </button>
        )}
        <button
          onClick={logout}
          className="sidebar-nav-item w-full justify-start text-xs text-destructive hover:text-destructive"
        >
          <LogOut className="w-4 h-4" />
          <span>Cerrar sesión</span>
        </button>
      </div>
      <ChangeOwnPasswordDialog open={pwdOpen} onOpenChange={setPwdOpen} />
    </aside>
  );
};

export default AppSidebar;
