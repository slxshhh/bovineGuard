import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { 
  Wallet, 
  Info, 
  LogOut, 
  X, 
  Copy, 
  Check, 
  RefreshCw, 
  ShieldCheck, 
  AlertTriangle,
  ChevronRight,
  ExternalLink,
  Droplets
} from "lucide-react";
import { useAnomalies, WalletProviderType } from "@/context/AnomalyContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const OFFICIAL_OWNER = "0x43373EAE6c498Abf50AB8986ABAe0E80a7f8cCAC".toLowerCase();

export function WalletManager() {
  const { 
    walletAddress, 
    chainId, 
    activeWalletType,
    isWalletConnecting,
    connectWallet, 
    disconnectWallet, 
    switchNetwork,
    availableWallets 
  } = useAnomalies();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const AMOY_CHAIN_ID = 80002;
  const isWrongNetwork = chainId !== null && chainId !== AMOY_CHAIN_ID;
  const isOwner = walletAddress ? walletAddress.toLowerCase() === OFFICIAL_OWNER : false;

  // Fechar no Escape
  useEffect(() => {
    if (!isModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsModalOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isModalOpen]);

  const copyAddress = () => {
    if (!walletAddress) return;
    navigator.clipboard.writeText(walletAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSelectWallet = async (type: 'metamask' | 'okx', forcePrompt = true) => {
    try {
      await connectWallet(type, forcePrompt);
      setIsModalOpen(false);
    } catch (e) {
      console.error(e);
    }
  };

  const isMetaMaskDetected = availableWallets.find(w => w.id === 'metamask')?.isDetected ?? false;
  const isOkxDetected = availableWallets.find(w => w.id === 'okx')?.isDetected ?? false;

  return (
    <>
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

        {/* Botão Conectar (quando desconectado) */}
        {!walletAddress ? (
          <Button 
            onClick={() => setIsModalOpen(true)}
            disabled={isWalletConnecting}
            className="flex items-center justify-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-all shadow-[0_0_15px_rgba(0,255,157,0.2)] active:scale-95 h-9 sm:h-10 text-xs sm:text-sm font-bold"
          >
            {isWalletConnecting ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                <span>Conectando...</span>
              </>
            ) : (
              <>
                <Wallet className="w-4 h-4 shrink-0" />
                <span>Conectar Carteira</span>
              </>
            )}
          </Button>
        ) : (
          /* Pill de Conta Conectada (clicável para abrir o gerenciador) */
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={() => setIsModalOpen(true)}
              className={cn(
                "flex items-center gap-2 p-1.5 pr-2.5 sm:pr-3 rounded-full border transition-all text-left shadow-sm group",
                isOwner 
                  ? "bg-card border-primary/30 hover:border-primary/60 hover:bg-primary/5" 
                  : "bg-card border-amber-500/30 hover:border-amber-500/60 hover:bg-amber-500/5"
              )}
              title="Clique para gerenciar ou trocar conta"
            >
              <div className={cn(
                "p-1.5 rounded-full flex items-center justify-center text-xs",
                activeWalletType === 'okx' ? "bg-black/40 text-white" : "bg-orange-500/20 text-orange-400"
              )}>
                {activeWalletType === 'okx' ? '⚫' : '🦊'}
              </div>
              <div className="flex flex-col items-start leading-tight">
                <div className="flex items-center gap-1.5">
                  <span className="text-[9px] uppercase tracking-wider font-bold text-muted-foreground">
                    {activeWalletType === 'okx' ? 'OKX' : 'MetaMask'}
                  </span>
                  <span className={cn(
                    "text-[8px] font-bold px-1.5 py-0.2 rounded uppercase",
                    isOwner ? "bg-primary/20 text-primary" : "bg-amber-500/20 text-amber-500"
                  )}>
                    {isOwner ? 'Owner' : 'Secundária'}
                  </span>
                </div>
                <span className="text-[10px] sm:text-xs font-mono font-medium text-foreground">
                  {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}
                </span>
              </div>
              <RefreshCw className="w-3 h-3 text-muted-foreground group-hover:text-foreground group-hover:rotate-180 transition-all ml-1 shrink-0" />
            </button>

            <button 
              onClick={disconnectWallet}
              className="p-2 hover:bg-destructive/10 hover:text-destructive rounded-full transition-colors text-muted-foreground"
              title="Desconectar do SOC"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Modal de Troca de Carteira e Contas com Teleport (createPortal) para document.body */}
      {isModalOpen && typeof document !== "undefined" && createPortal(
        <div 
          className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setIsModalOpen(false)}
        >
          <div 
            className="relative z-[100000] bg-slate-900 border border-slate-700 text-slate-100 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200 ring-1 ring-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header do Modal */}
            <div className="p-4 sm:p-5 border-b border-slate-700/80 flex items-center justify-between bg-slate-800/80">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/20 rounded-lg text-primary shadow-sm">
                  <Wallet className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-white tracking-wide">
                    Gerenciador de Carteiras & Contas
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Alterne contas com confirmação obrigatória da extensão
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
                title="Fechar (Esc)"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 sm:p-5 space-y-4 max-h-[80vh] overflow-y-auto">
              {/* Status da Conta Atual (se conectada) */}
              {walletAddress && (
                <div className={cn(
                  "p-3.5 rounded-xl border text-xs space-y-2.5",
                  isOwner ? "bg-emerald-950/40 border-emerald-500/30 text-emerald-100" : "bg-amber-950/40 border-amber-500/30 text-amber-100"
                )}>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                      Conta Ativa no SOC
                    </span>
                    <Badge variant="outline" className={cn(
                      "text-[9px] font-bold px-2 py-0.5",
                      isOwner ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/40" : "bg-amber-500/20 text-amber-400 border-amber-500/40"
                    )}>
                      {isOwner ? '👑 Conta Administradora (Owner)' : '⚠️ Conta Secundária (Não-Owner)'}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center justify-between gap-2 bg-slate-950/80 p-2.5 rounded-lg border border-slate-700/80">
                    <span className="font-mono text-[11px] break-all select-all font-semibold text-slate-200">
                      {walletAddress}
                    </span>
                    <button 
                      onClick={copyAddress}
                      className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 shrink-0 text-slate-300 hover:text-white transition-colors"
                      title="Copiar endereço"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>

                  <p className="text-[11px] leading-relaxed">
                    {isOwner ? (
                      <span className="text-emerald-300 font-medium flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                        Esta conta é a proprietária oficial do Smart Contract e pode tokenizar embriões.
                      </span>
                    ) : (
                      <span className="text-amber-300 font-medium flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-amber-400" />
                        Tentativas de minting com esta conta serão rejeitadas pelo Smart Contract on-chain ('Not owner / Minter only').
                      </span>
                    )}
                  </p>
                </div>
              )}

              {/* Seletor de Extensões */}
              <div className="space-y-2">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Escolha a Extensão (Forçar Pop-up de Seleção de Conta)
                </p>

                {/* Opção MetaMask */}
                <button
                  onClick={() => handleSelectWallet('metamask', true)}
                  disabled={isWalletConnecting}
                  className={cn(
                    "w-full flex items-center justify-between p-3.5 rounded-xl border text-left transition-all group",
                    activeWalletType === 'metamask' && walletAddress
                      ? "border-emerald-500/60 bg-emerald-950/30 text-white shadow-[0_0_15px_rgba(16,185,129,0.15)] ring-1 ring-emerald-500/30"
                      : "border-slate-700 bg-slate-800/60 hover:border-slate-600 hover:bg-slate-800 text-slate-200"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl p-2 bg-orange-500/20 rounded-xl border border-orange-500/30">🦊</span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white">MetaMask</span>
                        {activeWalletType === 'metamask' && walletAddress && (
                          <Badge variant="outline" className="text-[9px] bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
                            Ativa
                          </Badge>
                        )}
                        {!isMetaMaskDetected && (
                          <span className="text-[10px] text-slate-400">(Não detectada)</span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 group-hover:text-slate-300">
                        Abre o pop-up da MetaMask para alternar entre contas salvas
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-white group-hover:translate-x-0.5 transition-all" />
                </button>

                {/* Opção OKX Wallet */}
                <button
                  onClick={() => handleSelectWallet('okx', true)}
                  disabled={isWalletConnecting}
                  className={cn(
                    "w-full flex items-center justify-between p-3.5 rounded-xl border text-left transition-all group",
                    activeWalletType === 'okx' && walletAddress
                      ? "border-emerald-500/60 bg-emerald-950/30 text-white shadow-[0_0_15px_rgba(16,185,129,0.15)] ring-1 ring-emerald-500/30"
                      : "border-slate-700 bg-slate-800/60 hover:border-slate-600 hover:bg-slate-800 text-slate-200"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl p-2 bg-slate-900 rounded-xl border border-slate-700">⚫</span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white">OKX Wallet</span>
                        {activeWalletType === 'okx' && walletAddress && (
                          <Badge variant="outline" className="text-[9px] bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
                            Ativa
                          </Badge>
                        )}
                        {!isOkxDetected && (
                          <span className="text-[10px] text-slate-400">(Não detectada)</span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 group-hover:text-slate-300">
                        Abre o pop-up da OKX para alternar para a carteira secundária
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-white group-hover:translate-x-0.5 transition-all" />
                </button>
              </div>

              {/* Torneiras de POL Testnet (Faucets) */}
              <div className="p-3 bg-cyan-950/20 rounded-xl border border-cyan-800/40 text-[11px] text-cyan-200/90 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-cyan-300 flex items-center gap-1.5">
                    <Droplets className="w-3.5 h-3.5 text-cyan-400" />
                    Torneira de Gas (Faucets Polygon Amoy):
                  </span>
                  <span className="text-[10px] text-cyan-400/80 font-mono">100% Gratuito</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <a
                    href="https://faucet.polygon.technology/"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between px-2.5 py-1.5 bg-slate-900/80 hover:bg-slate-800 border border-slate-700/80 rounded-lg text-slate-200 hover:text-white transition-all group"
                  >
                    <span className="font-semibold text-[10px] flex items-center gap-1">
                      🟣 Polygon Oficial
                    </span>
                    <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-cyan-400" />
                  </a>
                  <a
                    href="https://www.alchemy.com/faucets/polygon-amoy"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between px-2.5 py-1.5 bg-slate-900/80 hover:bg-slate-800 border border-slate-700/80 rounded-lg text-slate-200 hover:text-white transition-all group"
                  >
                    <span className="font-semibold text-[10px] flex items-center gap-1">
                      ⚡ Alchemy (0.5 POL)
                    </span>
                    <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-cyan-400" />
                  </a>
                  <a
                    href="https://faucets.chain.link/polygon-amoy"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between px-2.5 py-1.5 bg-slate-900/80 hover:bg-slate-800 border border-slate-700/80 rounded-lg text-slate-200 hover:text-white transition-all group"
                  >
                    <span className="font-semibold text-[10px] flex items-center gap-1">
                      🔗 Chainlink Faucet
                    </span>
                    <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-cyan-400" />
                  </a>
                  <a
                    href="https://faucet.quicknode.com/polygon/amoy"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between px-2.5 py-1.5 bg-slate-900/80 hover:bg-slate-800 border border-slate-700/80 rounded-lg text-slate-200 hover:text-white transition-all group"
                  >
                    <span className="font-semibold text-[10px] flex items-center gap-1">
                      🚀 QuickNode
                    </span>
                    <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-cyan-400" />
                  </a>
                </div>
              </div>

              {/* Dica para Apresentação do TCC */}
              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-700/80 text-[11px] text-slate-300 space-y-1.5 leading-relaxed">
                <span className="font-bold text-slate-100 flex items-center gap-1.5">
                  🎓 Dica para a Defesa do TCC:
                </span>
                <p>
                  Para demonstrar as regras de acesso on-chain: realize um mint com a carteira <strong>Owner (MetaMask)</strong> com sucesso. Em seguida, clique aqui, selecione a <strong>OKX</strong> ou uma conta secundária da MetaMask e tente mintar novamente para exibir a anomalia <em>"Not owner / Minter only"</em> bloqueada pelo contrato e registrada no PolygonScan.
                </p>
              </div>

              {/* Botões do Rodapé do Modal */}
              <div className="pt-3 flex items-center justify-between gap-2 border-t border-slate-700/80">
                {walletAddress ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      disconnectWallet();
                      setIsModalOpen(false);
                    }}
                    className="text-xs text-rose-400 hover:bg-rose-950/40 hover:text-rose-300 border-rose-500/30 gap-1.5 bg-slate-900"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Desconectar Sessão
                  </Button>
                ) : (
                  <div />
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsModalOpen(false)}
                  className="text-xs text-slate-300 hover:text-white hover:bg-slate-800"
                >
                  Fechar
                </Button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}

