import React from "react";
import { Wallet, Info, LogOut } from "lucide-react";
import { useAnomalies } from "@/context/AnomalyContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function WalletManager() {
  const { walletAddress, chainId, connectWallet, disconnectWallet, switchNetwork } = useAnomalies();
  const AMOY_CHAIN_ID = 80002;
  const isWrongNetwork = chainId !== null && chainId !== AMOY_CHAIN_ID;

  if (!walletAddress) {
    return (
      <Button 
        onClick={connectWallet}
        className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-bold hover:opacity-90 transition-all shadow-[0_0_15px_rgba(0,255,157,0.2)] active:scale-95"
      >
        <Wallet className="w-4 h-4" />
        Conectar Carteira
      </Button>
    );
  }

  return (
    <div className="flex items-center gap-3">
      {/* Network Badge / Switcher */}
      {isWrongNetwork ? (
        <Badge 
          variant="outline" 
          onClick={switchNetwork}
          className="cursor-pointer bg-yellow-500/10 text-yellow-500 border-yellow-500/20 hover:bg-yellow-500/30 hover:border-yellow-500/40 gap-1.5 py-1 px-3 animate-pulse transition-all"
        >
          <Info className="w-3 h-3" />
          Mudar para Amoy
        </Badge>
      ) : (
        <Badge 
          variant="outline" 
          className="bg-primary/5 text-primary border-primary/20 gap-1.5 py-1 px-3 hover:bg-primary/10 transition-colors"
        >
          <div className="w-1.5 h-1.5 rounded-full bg-primary neon-glow" />
          Polygon Amoy
        </Badge>
      )}

      {/* Wallet Status Area */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 p-1 pr-3 rounded-full bg-card border border-border shadow-sm">
          <div className={cn(
            "p-2 rounded-full",
            isWrongNetwork ? "bg-yellow-500/10 text-yellow-500" : "bg-primary/10 text-primary"
          )}>
            <Wallet className="w-4 h-4" />
          </div>
          <div className="flex flex-col items-start leading-none">
            <span className="text-[9px] uppercase tracking-tighter text-muted-foreground font-bold">
              {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}
            </span>
          </div>
          <button 
            onClick={disconnectWallet}
            className="ml-1 p-1 hover:bg-destructive/10 hover:text-destructive rounded-full transition-colors"
            title="Sair"
          >
            <LogOut className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
}
