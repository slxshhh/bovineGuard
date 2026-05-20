import React from "react";
import { Wallet, Info, LogOut } from "lucide-react";
import { useAnomalies } from "@/context/AnomalyContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function WalletManager() {
  const { 
    walletAddress, 
    chainId, 
    isWalletConnecting,
    connectWallet, 
    disconnectWallet, 
    switchNetwork,
    availableWallets 
  } = useAnomalies();
  
  const [showPicker, setShowPicker] = React.useState(false);

  const AMOY_CHAIN_ID = 80002;
  const isWrongNetwork = chainId !== null && chainId !== AMOY_CHAIN_ID;

  if (!walletAddress) {
    const detectedWallets = availableWallets.filter(w => w.isDetected);
    console.log('[WalletManager] detected:', detectedWallets.length, availableWallets);

    if (showPicker && (detectedWallets.length > 0 || !availableWallets.some(w => w.isDetected))) {
      return (
        <div className="flex flex-col gap-2 p-2 bg-card border border-border rounded-lg shadow-xl animate-in fade-in slide-in-from-top-2 min-w-[200px]">
          <p className="text-[10px] font-bold text-muted-foreground uppercase px-2">Conectar Carteira</p>
          <div className="flex flex-col gap-1">
            {detectedWallets.length > 0 ? (
              detectedWallets.map(wallet => (
                <Button 
                  key={wallet.id}
                  size="sm"
                  variant="outline"
                  disabled={isWalletConnecting}
                  onClick={() => {
                    console.log('[WalletManager] Connecting to', wallet.id);
                    connectWallet(wallet.id as 'metamask' | 'okx');
                    setShowPicker(false);
                  }}
                  className="flex items-center justify-start gap-3 px-3 py-4 border-primary/10 hover:border-primary/50 hover:bg-primary/5 w-full"
                >
                  <span className="text-lg">{wallet.icon}</span>
                  <span className="text-xs font-bold">{wallet.name}</span>
                </Button>
              ))
            ) : (
              <Button 
                size="sm"
                variant="outline"
                disabled={isWalletConnecting}
                onClick={() => {
                  connectWallet();
                  setShowPicker(false);
                }}
                className="flex items-center justify-start gap-3 px-3 py-4 border-primary/10 hover:border-primary/50 hover:bg-primary/5 w-full"
              >
                <span className="text-lg">🦊</span>
                <span className="text-xs font-bold">Conexão Padrão</span>
              </Button>
            )}
          </div>
          <Button variant="ghost" size="xs" onClick={() => setShowPicker(false)} className="text-[9px] uppercase mt-1">
            Cancelar
          </Button>
        </div>
      );
    }

    return (
      <Button 
        onClick={() => {
          console.log('[WalletManager] Main button clicked');
          if (detectedWallets.length > 1) {
            setShowPicker(true);
          } else {
            connectWallet();
          }
        }}
        disabled={isWalletConnecting}
        className="flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-2 px-2.5 sm:px-4 py-1 sm:py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-all shadow-[0_0_15px_rgba(0,255,157,0.2)] active:scale-95 z-50 min-w-0 sm:min-w-[160px] h-9 sm:h-10 leading-tight"
      >
        {isWalletConnecting ? (
          <>
            <div className="w-3 h-3 sm:w-4 sm:h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
            <span className="text-[10px] sm:text-xs font-bold">Conectando</span>
          </>
        ) : (
          <>
            <Wallet className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <div className="flex flex-col sm:flex-row items-center leading-none text-center">
              <span className="text-[10px] sm:text-xs font-bold block sm:inline">Conectar</span>
              <span className="text-[8px] sm:text-[10px] font-bold sm:ml-1 text-primary-foreground/85 sm:text-primary-foreground block sm:inline">Carteira</span>
            </div>
          </>
        )}
      </Button>
    );
  }

  return (
    <div className="flex items-center gap-1.5 sm:gap-3">
      {/* Network Badge / Switcher */}
      {isWrongNetwork ? (
        <Badge 
          variant="outline" 
          onClick={switchNetwork}
          className="cursor-pointer bg-yellow-500/10 text-yellow-500 border-yellow-500/20 hover:bg-yellow-500/30 hover:border-yellow-500/40 gap-1.5 py-1 px-1.5 sm:px-3 animate-pulse transition-all text-[10px] sm:text-xs font-medium"
        >
          <Info className="w-3 h-3" />
          Mudar p/ Amoy
        </Badge>
      ) : (
        <Badge 
          variant="outline" 
          className="hidden sm:inline-flex bg-primary/5 text-primary border-primary/20 gap-1.5 py-1 px-3 hover:bg-primary/10 transition-colors text-xs"
        >
          <div className="w-1.5 h-1.5 rounded-full bg-primary neon-glow" />
          Polygon Amoy
        </Badge>
      )}

      {/* Wallet Status Area */}
      <div className="flex items-center gap-1 sm:gap-3">
        <div className="flex items-center gap-1.5 p-1 pr-2 sm:pr-3 rounded-full bg-card border border-border shadow-sm">
          <div className={cn(
            "p-1.5 rounded-full",
            isWrongNetwork ? "bg-yellow-500/10 text-yellow-500" : "bg-primary/10 text-primary"
          )}>
            <Wallet className="w-3.5 h-3.5" />
          </div>
          <div className="flex flex-col items-start leading-none">
            <span className="text-[8px] sm:text-[9px] uppercase tracking-tighter text-muted-foreground font-bold">
              {walletAddress && window.ethereum?.providers?.find((p: any) => p.isMetaMask && p.selectedAddress?.toLowerCase() === walletAddress.toLowerCase()) ? 'MetaMask' :
               window.ethereum?.isOKXWallet ? 'OKX' : 'Wallet'}
            </span>
            <span className="text-[9px] sm:text-[10px] font-mono opacity-80">
              {walletAddress.slice(0, 4)}...{walletAddress.slice(-4)}
            </span>
          </div>
          <button 
            onClick={disconnectWallet}
            className="ml-0.5 p-1 hover:bg-destructive/10 hover:text-destructive rounded-full transition-colors"
            title="Sair"
          >
            <LogOut className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
}
