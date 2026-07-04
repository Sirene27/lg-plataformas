import React from 'react';
import AppSidebar from './AppSidebar';
import { Search, Menu, PanelLeftClose, PanelLeft } from 'lucide-react';
import { APP_BRAND } from '@/config/brand';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { useSidebar } from '@/hooks/use-sidebar';
import { cn } from '@/lib/utils';

interface AppLayoutProps {
  children: React.ReactNode;
  title?: string;
  actions?: React.ReactNode;
  onSearch?: (q: string) => void;
  searchPlaceholder?: string;
}

const AppLayout: React.FC<AppLayoutProps> = ({
  children,
  title,
  actions,
  onSearch,
  searchPlaceholder,
}) => {
  const { expanded, mobileOpen, setMobileOpen, toggleDesktop, toggleMenu } = useSidebar();

  return (
    <div className="flex min-h-screen w-full bg-background">
      {/* Sidebar escritorio — colapsable */}
      <aside
        className={cn(
          'hidden lg:flex flex-col shrink-0 h-screen sticky top-0 z-40',
          'transition-[width] duration-300 ease-in-out overflow-hidden border-r border-sidebar-border bg-sidebar',
          expanded ? 'w-64' : 'w-0 border-r-0'
        )}
        aria-hidden={!expanded}
      >
        <div className="w-64 h-full min-h-0 flex flex-col">
          <AppSidebar
            onNavigate={() => setMobileOpen(false)}
            headerAction={
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8 shrink-0 text-sidebar-foreground hover:bg-sidebar-accent"
                onClick={toggleDesktop}
                aria-label="Ocultar menú"
              >
                <PanelLeftClose className="h-4 w-4" />
              </Button>
            }
          />
        </div>
      </aside>

      {/* Menú móvil / tablet (< lg) */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent
          side="left"
          className="p-0 w-[min(100vw-2rem,20rem)] max-w-[85vw] border-0 bg-sidebar"
        >
          <AppSidebar onNavigate={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>

      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <header className="sticky top-0 z-30 h-14 sm:h-16 border-b bg-card flex items-center gap-2 sm:gap-3 px-3 sm:px-4 lg:px-6 shrink-0">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="shrink-0 h-9 w-9 sm:h-10 sm:w-10"
            onClick={toggleMenu}
            aria-label={expanded ? 'Ocultar menú' : 'Mostrar menú'}
          >
            <Menu className="h-5 w-5 lg:hidden" />
            <span className="hidden lg:inline-flex">
              {expanded ? <PanelLeftClose className="h-5 w-5" /> : <PanelLeft className="h-5 w-5" />}
            </span>
          </Button>

          <div className="flex items-center gap-2 min-w-0 flex-1">
            <img src={APP_BRAND.logoSrc} alt="" className="h-7 sm:h-8 w-auto shrink-0" />
            <h1 className="text-sm sm:text-lg font-semibold text-foreground truncate">
              {title || APP_BRAND.shortName}
            </h1>
          </div>

          {onSearch && (
            <div className="hidden md:flex relative flex-1 max-w-sm min-w-0">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              <Input
                placeholder={searchPlaceholder || 'Buscar...'}
                onChange={e => onSearch(e.target.value)}
                className="pl-9 bg-muted/50 border-0 h-9 sm:h-10 w-full"
              />
            </div>
          )}

          {actions && (
            <div className="page-actions shrink-0 max-w-[50%] sm:max-w-none overflow-x-auto">
              {actions}
            </div>
          )}
        </header>

        {onSearch && (
          <div className="md:hidden px-3 sm:px-4 py-3 bg-card border-b shrink-0">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              <Input
                placeholder={searchPlaceholder || 'Buscar...'}
                onChange={e => onSearch(e.target.value)}
                className="pl-9 bg-muted/50 border-0 h-10 w-full"
              />
            </div>
          </div>
        )}

        <main className="flex-1 p-3 sm:p-4 lg:p-6 overflow-auto">{children}</main>
      </div>
    </div>
  );
};

export default AppLayout;
