import React from "react";
import { Shield, Activity, Database, AlertTriangle, Cpu, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useAnomalies, ViewType } from "@/context/AnomalyContext";

interface SidebarProps {
  className?: string;
}

export function Sidebar({ className }: SidebarProps) {
  const { currentView, setCurrentView } = useAnomalies();
  
  const nodes = [
    { id: "Node-01", status: "online", load: "12%" },
    { id: "Node-02", status: "online", load: "8%" },
    { id: "Node-03", status: "warning", load: "45%" },
    { id: "Node-04", status: "online", load: "15%" },
  ];

  return (
    <aside className={cn("w-64 border-r border-border bg-card/50 flex flex-col", className)}>
      <div className="p-6 flex items-center gap-3">
        <div className="p-2 bg-primary/10 rounded-lg">
          <Shield className="w-6 h-6 text-primary" />
        </div>
        <h1 className="font-bold tracking-tight text-lg">BovineChain</h1>
      </div>

      <nav className="flex-1 px-4 py-2 space-y-2">
        <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold px-2 mb-4">
          Monitoramento
        </div>
        <NavItem 
          icon={<Activity className="w-4 h-4" />} 
          label="Dashboard" 
          active={currentView === 'dashboard'} 
          onClick={() => setCurrentView('dashboard')}
        />
        <NavItem 
          icon={<Database className="w-4 h-4" />} 
          label="Ledger" 
          active={currentView === 'ledger'} 
          onClick={() => setCurrentView('ledger')}
        />
        <NavItem 
          icon={<AlertTriangle className="w-4 h-4" />} 
          label="Anomalias" 
          active={currentView === 'anomalies'} 
          onClick={() => setCurrentView('anomalies')}
        />
        
        <Separator className="my-6 bg-border/50" />
        
        <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold px-2 mb-4">
          Status dos Nós
        </div>
        <div className="space-y-3 px-2">
          {nodes.map((node) => (
            <div key={node.id} className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2">
                  <div className={cn("w-1.5 h-1.5 rounded-full", 
                    node.status === "online" ? "bg-primary neon-glow" : "bg-destructive alert-glow"
                  )} />
                  {node.id}
                </span>
                <span className="text-muted-foreground">{node.load}</span>
              </div>
              <div className="w-full h-1 bg-muted rounded-full overflow-hidden">
                <div 
                  className={cn("h-full", node.status === "online" ? "bg-primary" : "bg-destructive")} 
                  style={{ width: node.load }} 
                />
              </div>
            </div>
          ))}
        </div>
      </nav>

      <div className="p-4 border-t border-border bg-muted/20">
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <Cpu className="w-4 h-4" />
          <span>v1.0.4-stable</span>
        </div>
      </div>
    </aside>
  );
}

function NavItem({ icon, label, active = false, onClick }: { icon: React.ReactNode, label: string, active?: boolean, onClick?: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
      "w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-all duration-200",
      active 
        ? "bg-primary/10 text-primary border border-primary/20 shadow-[0_0_10px_rgba(0,255,157,0.05)]" 
        : "text-muted-foreground hover:bg-muted hover:text-foreground"
    )}>
      {icon}
      <span className="font-medium">{label}</span>
      {active && <div className="ml-auto w-1 h-1 bg-primary rounded-full neon-glow" />}
    </button>
  );
}

export function Header() {
  const { walletAddress, connectWallet, disconnectWallet } = useAnomalies();
  const [blockchainStatus, setBlockchainStatus] = React.useState<any>(null);

  React.useEffect(() => {
    const checkStatus = async () => {
      try {
        const response = await fetch('/api/blockchain/status');
        const data = await response.json();
        setBlockchainStatus(data);
      } catch (error) {
        console.error('Failed to fetch blockchain status:', error);
      }
    };
    checkStatus();
    const interval = setInterval(checkStatus, 30000); // Check every 30s
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="h-16 border-b border-border bg-card/50 backdrop-blur-sm flex items-center justify-between px-8">
      <div className="flex items-center gap-4">
        <Badge variant="outline" className={cn(
          "gap-1.5 px-3 py-1",
          blockchainStatus?.status === 'connected' 
            ? "bg-primary/5 text-primary border-primary/20" 
            : "bg-destructive/5 text-destructive border-destructive/20"
        )}>
          <div className={cn(
            "w-1.5 h-1.5 rounded-full neon-glow",
            blockchainStatus?.status === 'connected' ? "bg-primary" : "bg-destructive"
          )} />
          {blockchainStatus?.status === 'connected' ? `Rede: ${blockchainStatus.networkName}` : 'Desconectado'}
        </Badge>
        {blockchainStatus?.blockNumber && (
          <span className="text-xs text-muted-foreground font-mono">Block: #{blockchainStatus.blockNumber.toLocaleString()}</span>
        )}
      </div>

      <div className="flex items-center gap-4">
        {walletAddress ? (
          <div className="flex items-center gap-4 group cursor-pointer" onClick={disconnectWallet}>
            <div className="flex flex-col items-end mr-2">
              <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Carteira Conectada</span>
              <span className="text-xs font-mono">{walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}</span>
            </div>
            <div className="p-2 bg-primary/10 rounded-full border border-primary/20 group-hover:bg-primary/20 transition-colors">
              <Wallet className="w-5 h-5 text-primary" />
            </div>
          </div>
        ) : (
          <button 
            onClick={connectWallet}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-bold hover:opacity-90 transition-opacity shadow-[0_0_15px_rgba(0,255,157,0.2)]"
          >
            <Wallet className="w-4 h-4" />
            Conectar MetaMask
          </button>
        )}
      </div>
    </header>
  );
}

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto p-8 relative">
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
