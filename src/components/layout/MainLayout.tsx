import React, { useState } from "react";
import { Shield, Activity, Database, AlertTriangle, Cpu, Wallet, BookOpen, ChevronLeft, ChevronRight, Menu, Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useAnomalies, ViewType } from "@/context/AnomalyContext";
import { WalletManager } from "@/components/WalletManager";

interface SidebarProps {
  className?: string;
  isCollapsed: boolean;
  onToggle: () => void;
  isMobileOpen: boolean;
  setIsMobileOpen: (open: boolean) => void;
}

export function Sidebar({ className, isCollapsed, onToggle, isMobileOpen, setIsMobileOpen }: SidebarProps) {
  const { currentView, setCurrentView } = useAnomalies();
  
  const handleViewChange = (view: ViewType) => {
    setCurrentView(view);
    setIsMobileOpen(false);
  };
  
  const nodes = [
    { id: "Node-01", status: "online", load: "12%" },
    { id: "Node-02", status: "online", load: "8%" },
    { id: "Node-03", status: "warning", load: "45%" },
    { id: "Node-04", status: "online", load: "15%" },
  ];

  return (
    <>
      {/* Mobile Backdrop Overlay to click & close */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden animate-in fade-in duration-200"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      <aside className={cn(
        "border-r border-border bg-card flex flex-col transition-all duration-300 shadow-2xl md:shadow-none",
        "fixed inset-y-0 left-0 w-64 -translate-x-full z-50 md:translate-x-0 md:relative md:flex",
        isMobileOpen && "translate-x-0",
        isCollapsed ? "md:w-20" : "md:w-64",
        className
      )}>
      <div className={cn("p-6 flex items-center gap-3 overflow-hidden", isCollapsed && "justify-center px-0")}>
        <div className="p-2 bg-primary/10 rounded-lg shrink-0">
          <Shield className="w-6 h-6 text-primary" />
        </div>
        {!isCollapsed && <h1 className="font-bold tracking-tight text-lg truncate">BovineChain</h1>}
      </div>

      <nav className="flex-1 px-4 py-2 space-y-2 overflow-x-hidden">
        <div className={cn(
          "text-[10px] uppercase tracking-widest text-muted-foreground font-bold px-2 mb-4 whitespace-nowrap",
          isCollapsed ? "opacity-0 invisible h-0" : "opacity-100 visible"
        )}>
          Monitoramento
        </div>
        <NavItem 
          icon={<Activity className="w-4 h-4" />} 
          label="Dashboard" 
          active={currentView === 'dashboard'} 
          onClick={() => handleViewChange('dashboard')}
          isCollapsed={isCollapsed}
        />
        <NavItem 
          icon={<Database className="w-4 h-4" />} 
          label="Ledger" 
          active={currentView === 'ledger'} 
          onClick={() => handleViewChange('ledger')}
          isCollapsed={isCollapsed}
        />
        <NavItem 
          icon={<AlertTriangle className="w-4 h-4" />} 
          label="Anomalias" 
          active={currentView === 'anomalies'} 
          onClick={() => handleViewChange('anomalies')}
          isCollapsed={isCollapsed}
        />
        <NavItem 
          icon={<BookOpen className="w-4 h-4" />} 
          label="Guia de Prova" 
          active={currentView === 'guide'} 
          onClick={() => handleViewChange('guide')}
          isCollapsed={isCollapsed}
        />
        
        <Separator className="my-6 bg-border/50" />
        
        <div className={cn(
          "text-[10px] uppercase tracking-widest text-muted-foreground font-bold px-2 mb-4 whitespace-nowrap",
          isCollapsed ? "opacity-0 invisible h-0" : "opacity-100 visible"
        )}>
          Status dos Nós
        </div>
        <div className="space-y-3 px-2">
          {nodes.map((node) => (
            <div key={node.id} className="flex flex-col gap-1">
              <div className={cn("flex items-center justify-between text-xs", isCollapsed && "justify-center")}>
                <span className="flex items-center gap-2">
                  <div className={cn("w-1.5 h-1.5 rounded-full shrink-0", 
                    node.status === "online" ? "bg-primary neon-glow" : "bg-destructive alert-glow"
                  )} />
                  {!isCollapsed && <span className="truncate">{node.id}</span>}
                </span>
                {!isCollapsed && <span className="text-muted-foreground">{node.load}</span>}
              </div>
              {!isCollapsed && (
                <div className="w-full h-1 bg-muted rounded-full overflow-hidden">
                  <div 
                    className={cn("h-full", node.status === "online" ? "bg-primary" : "bg-destructive")} 
                    style={{ width: node.load }} 
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </nav>

      <div className="p-4 border-t border-border bg-muted/20 flex flex-col gap-4">
        <div className={cn("flex items-center gap-3 text-xs text-muted-foreground", isCollapsed && "justify-center")}>
          <Cpu className="w-4 h-4 shrink-0" />
          {!isCollapsed && <span>v1.0.4-stable</span>}
        </div>
      </div>

      {/* Collapse Toggle Button */}
      <Button
        variant="ghost"
        size="icon"
        onClick={onToggle}
        className="absolute -right-3 top-20 w-6 h-6 rounded-full border border-border bg-background shadow-sm hover:bg-muted z-50 p-0 hidden md:flex"
      >
        {isCollapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
      </Button>
    </aside>
  </>
  );
}

function NavItem({ icon, label, active = false, onClick, isCollapsed = false }: { icon: React.ReactNode, label: string, active?: boolean, onClick?: () => void, isCollapsed?: boolean }) {
  return (
    <button 
      onClick={onClick}
      title={isCollapsed ? label : undefined}
      className={cn(
      "w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-all duration-200 overflow-hidden",
      active 
        ? "bg-primary/10 text-primary border border-primary/20 shadow-[0_0_10px_rgba(0,255,157,0.05)]" 
        : "text-muted-foreground hover:bg-muted hover:text-foreground",
      isCollapsed && "justify-center px-0"
    )}>
      <div className="shrink-0">{icon}</div>
      {!isCollapsed && <span className="font-medium truncate">{label}</span>}
      {active && !isCollapsed && <div className="ml-auto w-1 h-1 bg-primary rounded-full neon-glow shrink-0" />}
    </button>
  );
}

interface HeaderProps {
  onToggleMobileSidebar: () => void;
}

export function Header({ onToggleMobileSidebar }: HeaderProps) {
  const { walletAddress, connectWallet, disconnectWallet, theme, toggleTheme } = useAnomalies();
  const [blockchainStatus, setBlockchainStatus] = React.useState<any>(null);

  React.useEffect(() => {
    const checkStatus = async () => {
      try {
        const response = await fetch('/api/blockchain/status');
        if (!response.ok) throw new Error('Status fetch failed');
        const data = await response.json();
        setBlockchainStatus(data);
      } catch (error) {
        // Only log serious failures, silent for initial connection attempts
        if (!error.message?.includes('Failed to fetch')) {
          console.error('Blockchain status sync issue:', error);
        }
      }
    };
    checkStatus();
    const interval = setInterval(checkStatus, 30000); // Check every 30s
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="h-16 border-b border-border bg-card/50 backdrop-blur-sm flex items-center justify-between px-4 md:px-8">
      <div className="flex items-center gap-2 md:gap-4 min-w-0">
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggleMobileSidebar}
          className="md:hidden shrink-0 w-9 h-9"
          title="Abrir Menu"
        >
          <Menu className="w-5 h-5 text-foreground" />
        </Button>
        <Badge variant="outline" className={cn(
          "gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 flex-shrink-0 text-[10px] sm:text-xs",
          blockchainStatus?.status === 'connected' 
            ? "bg-primary/5 text-primary border-primary/20" 
            : blockchainStatus?.status === 'connecting'
              ? "bg-yellow-500/5 text-yellow-500 border-yellow-500/20"
              : "bg-destructive/5 text-destructive border-destructive/20"
        )}>
          <div className={cn(
            "w-1.5 h-1.5 rounded-full shrink-0",
            blockchainStatus?.status === 'connected' ? "bg-primary neon-glow" : 
            blockchainStatus?.status === 'connecting' ? "bg-yellow-500 animate-pulse" : "bg-destructive"
          )} />
          <span className="truncate max-w-[70px] sm:max-w-none font-medium">
            {blockchainStatus?.status === 'connected' 
              ? (
                <>
                  <span className="hidden sm:inline-block mr-0.5">Rede: </span>
                  <span>{blockchainStatus.networkName.replace("Polygon ", "")}</span>
                </>
              ) 
              : blockchainStatus?.status === 'connecting'
                ? 'Conectando...'
                : 'Offline'}
          </span>
        </Badge>
        {blockchainStatus?.blockNumber && (
          <span className="text-xs text-muted-foreground font-mono truncate hidden sm:inline">Block: #{blockchainStatus.blockNumber.toLocaleString()}</span>
        )}
      </div>

      <div className="flex items-center gap-3 md:gap-4 shrink-0">
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          className="rounded-full w-9 h-9"
          title={theme === 'light' ? 'Mudar para modo escuro' : 'Mudar para modo claro'}
        >
          {theme === 'light' ? <Moon className="w-4 h-4 text-slate-700" /> : <Sun className="w-4 h-4 text-yellow-400" />}
        </Button>
        <WalletManager />
      </div>
    </header>
  );
}

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground">
      <Sidebar 
        isCollapsed={isCollapsed} 
        onToggle={() => setIsCollapsed(!isCollapsed)} 
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
      />
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <Header onToggleMobileSidebar={() => setIsMobileOpen(!isMobileOpen)} />
        <main className="flex-1 overflow-y-auto p-4 md:p-8 relative">
          {/* Background decorative elements */}
          <div className="absolute top-0 right-0 w-1/3 h-1/3 bg-primary/5 blur-[120px] pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-1/4 h-1/4 bg-destructive/5 blur-[100px] pointer-events-none" />
          
          <div className="relative z-10 max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
