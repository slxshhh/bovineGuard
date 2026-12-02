import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react';

export type LogType = 'success' | 'error' | 'warning';

export interface TransactionLog {
  id: string;
  type: LogType;
  message: string;
  time: string;
  hash: string;
  details?: string;
  isPreFlight: boolean;
  externalUrls?: {
    okx?: string;
    polygonscan?: string;
  };
}

export type ViewType = 'dashboard' | 'ledger' | 'anomalies' | 'guide';

export type WalletProviderType = 'metamask' | 'okx' | 'unknown' | null;

interface AnomalyContextType {
  logs: TransactionLog[];
  addLog: (log: Omit<TransactionLog, 'id' | 'time'>) => void;
  clearLogs: () => void;
  currentView: ViewType;
  setCurrentView: (view: ViewType) => void;
  isLoading: boolean;
  walletAddress: string | null;
  chainId: number | null;
  activeWalletType: WalletProviderType;
  connectWallet: (preferredProvider?: 'metamask' | 'okx', forcePermissionPrompt?: boolean) => Promise<void>;
  disconnectWallet: () => void;
  switchNetwork: () => Promise<void>;
  isWalletConnecting: boolean;
  availableWallets: { id: string; name: string; icon: string; isDetected: boolean }[];
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}

const AnomalyContext = createContext<AnomalyContextType | undefined>(undefined);

declare global {
  interface Window {
    ethereum?: any;
  }
}

export function AnomalyProvider({ children }: { children: ReactNode }) {
  const [logs, setLogs] = useState<TransactionLog[]>([]);
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [isLoading, setIsLoading] = useState(false);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [chainId, setChainId] = useState<number | null>(null);
  const [activeWalletType, setActiveWalletType] = useState<WalletProviderType>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('soc_active_wallet_type') as WalletProviderType) || null;
    }
    return null;
  });
  const [isWalletConnecting, setIsWalletConnecting] = useState(false);
  const [availableWallets, setAvailableWallets] = useState<{ id: string; name: string; icon: string; isDetected: boolean }[]>([]);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('theme');
      if (saved === 'dark' || saved === 'light') return saved;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return 'dark';
  });

  // Apply theme to document
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  }, []);

  const AMOY_CHAIN_ID = 80002;

  const AMOY_PARAMS = {
    chainId: '0x13882',
    chainName: 'Polygon Amoy Testnet',
    nativeCurrency: { name: 'POL', symbol: 'POL', decimals: 18 },
    rpcUrls: [
      'https://polygon-amoy-bor-rpc.publicnode.com',
      'https://rpc.ankr.com/polygon_amoy',
      'https://polygon-amoy.drpc.org',
      'https://rpc-amoy.polygon.technology'
    ],
    blockExplorerUrls: ['https://amoy.polygonscan.com'],
  };
  
  const updateChainId = (chainIdHex: string) => {
    const id = parseInt(chainIdHex, 16);
    console.log(`[Network] Chain ID updated: ${id} (hex: ${chainIdHex})`);
    setChainId(id);
  };

  const getProviderByType = useCallback((targetType?: 'metamask' | 'okx' | null) => {
    if (typeof window === 'undefined') return null;
    const eth = (window as any).ethereum;
    const okx = (window as any).okxwallet?.ethereum || (window as any).okxwallet;

    if (targetType === 'okx') {
      if (okx) return okx;
      if (eth?.providers?.length) {
        const found = eth.providers.find((p: any) => p.isOKXWallet);
        if (found) return found;
      }
      if (eth?.isOKXWallet) return eth;
      return null;
    }

    if (targetType === 'metamask') {
      if (eth?.providers?.length) {
        const found = eth.providers.find((p: any) => p.isMetaMask && !p.isOKXWallet);
        if (found) return found;
      }
      if (eth?.isMetaMask && !eth?.isOKXWallet) return eth;
      if (eth) return eth;
      return null;
    }

    // Se nenhum tipo explícito foi pedido, tenta activeWalletType
    if (activeWalletType === 'okx') {
      if (okx) return okx;
      if (eth?.providers?.length) {
        const found = eth.providers.find((p: any) => p.isOKXWallet);
        if (found) return found;
      }
      if (eth?.isOKXWallet) return eth;
    }

    if (eth?.providers?.length) {
      return eth.providers.find((p: any) => p.isMetaMask && !p.isOKXWallet) || eth.providers[0];
    }
    return eth || okx || null;
  }, [activeWalletType]);

  const getActiveProvider = useCallback(() => {
    return getProviderByType(activeWalletType);
  }, [getProviderByType, activeWalletType]);

  // Detect available wallets
  useEffect(() => {
    const detect = () => {
      const wallets = [
        { id: 'metamask', name: 'MetaMask', icon: '🦊', isDetected: false },
        { id: 'okx', name: 'OKX Wallet', icon: '⚫', isDetected: false },
      ];

      if (typeof window !== 'undefined') {
        const eth = (window as any).ethereum;
        const okx = (window as any).okxwallet;
        
        if (okx) {
          wallets[1].isDetected = true;
        }

        if (eth) {
          const providers = eth.providers || [eth];
          if (providers.some((p: any) => p.isMetaMask && !p.isOKXWallet)) {
            wallets[0].isDetected = true;
          } else if (eth.isMetaMask && !eth.isOKXWallet) {
            wallets[0].isDetected = true;
          }

          if (providers.some((p: any) => p.isOKXWallet) || eth.isOKXWallet) {
            wallets[1].isDetected = true;
          }

          // Se tem ethereum mas nenhuma bandeira explícita, considera metamask padrão
          if (!wallets[0].isDetected && !wallets[1].isDetected) {
            wallets[0].isDetected = true;
          }
        }
      }
      setAvailableWallets(wallets);
    };

    detect();
    const interval = setInterval(detect, 1000);
    const timeout = setTimeout(() => clearInterval(interval), 5000);
    
    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, []);

  // Check if wallet is already connected silently on mount (respeita preferência do usuário sem pop-up)
  useEffect(() => {
    const checkConnection = async () => {
      const savedType = localStorage.getItem('soc_active_wallet_type') as 'metamask' | 'okx' | null;
      if (!savedType) {
        return; // Não auto-conecta se o usuário tiver desconectado
      }

      const provider = getProviderByType(savedType);
      if (provider) {
        try {
          const accounts = await provider.request({ method: 'eth_accounts' });
          if (accounts && accounts.length > 0) {
            setWalletAddress(accounts[0].toLowerCase());
            setActiveWalletType(savedType);
          } else {
            setWalletAddress(null);
            setActiveWalletType(null);
            localStorage.removeItem('soc_active_wallet_type');
          }
          
          const chainIdHex = await provider.request({ method: 'eth_chainId' });
          if (chainIdHex) updateChainId(chainIdHex);
        } catch (error) {
          console.error('Error checking wallet connection:', error);
        }
      }
    };
    checkConnection();
  }, [getProviderByType]);

  // Listen for accountsChanged and chainChanged on both providers
  useEffect(() => {
    const mmProvider = getProviderByType('metamask');
    const okxProvider = getProviderByType('okx');

    const handleAccountsChanged = (accounts: string[], providerType: WalletProviderType) => {
      console.log(`[Wallet] accountsChanged on ${providerType}:`, accounts);
      if (accounts.length > 0) {
        setWalletAddress(accounts[0].toLowerCase());
        setActiveWalletType(providerType);
        localStorage.setItem('soc_active_wallet_type', providerType || 'metamask');
      } else {
        // Se desconectou a conta ativa atual
        if (activeWalletType === providerType) {
          setWalletAddress(null);
          setActiveWalletType(null);
          localStorage.removeItem('soc_active_wallet_type');
        }
      }
    };

    const handleChainChanged = (chainIdHex: string) => {
      updateChainId(chainIdHex);
    };

    const mmHandler = (acc: string[]) => handleAccountsChanged(acc, 'metamask');
    const okxHandler = (acc: string[]) => handleAccountsChanged(acc, 'okx');

    if (mmProvider?.on) {
      mmProvider.on('accountsChanged', mmHandler);
      mmProvider.on('chainChanged', handleChainChanged);
    }
    if (okxProvider?.on && okxProvider !== mmProvider) {
      okxProvider.on('accountsChanged', okxHandler);
      okxProvider.on('chainChanged', handleChainChanged);
    }

    return () => {
      if (mmProvider?.removeListener) {
        mmProvider.removeListener('accountsChanged', mmHandler);
        mmProvider.removeListener('chainChanged', handleChainChanged);
      }
      if (okxProvider?.removeListener && okxProvider !== mmProvider) {
        okxProvider.removeListener('accountsChanged', okxHandler);
        okxProvider.removeListener('chainChanged', handleChainChanged);
      }
    };
  }, [activeWalletType, getProviderByType]);

  const switchNetwork = async () => {
    const provider = getActiveProvider();
    if (!provider) return;
    try {
      await provider.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: AMOY_PARAMS.chainId }],
      });
    } catch (switchError: any) {
      if (switchError.code === 4902) {
        try {
          await provider.request({
            method: 'wallet_addEthereumChain',
            params: [AMOY_PARAMS],
          });
        } catch (addError) {
          console.error('Error adding network:', addError);
        }
      }
      console.error('Error switching network:', switchError);
    }
  };

  const connectWallet = async (preferredProvider?: 'metamask' | 'okx', forcePermissionPrompt = false) => {
    if (isWalletConnecting) return;
    const targetType = preferredProvider || activeWalletType || 'metamask';
    console.log('[Wallet] connectWallet called', { targetType, forcePermissionPrompt });
    setIsWalletConnecting(true);
    
    if (typeof window === 'undefined') {
      setIsWalletConnecting(false);
      return;
    }

    const provider = getProviderByType(targetType);

    if (!provider) {
      const walletName = targetType === 'okx' ? 'OKX Wallet' : 'MetaMask';
      const msg = `Extensão ${walletName} não encontrada no navegador. Por favor, verifique se a extensão está instalada e ativa.`;
      addLog({
        type: 'error',
        message: 'Wallet não encontrada',
        hash: 'N/A',
        isPreFlight: true,
        details: msg
      });
      alert(msg);
      setIsWalletConnecting(false);
      return;
    }

    try {
      const isOKX = targetType === 'okx' || provider.isOKXWallet;
      const walletLabel = isOKX ? 'OKX Wallet' : 'MetaMask';
      
      console.log(`[Wallet] Tentando conexão via: ${walletLabel} (forçar prompt: ${forcePermissionPrompt})`);

      // Se solicitado prompt forçado (ex: clique no botão Trocar Conta ou Conectar),
      // chama wallet_requestPermissions para obrigar a extensão a abrir o diálogo nativo de seleção de contas
      if (forcePermissionPrompt) {
        try {
          console.log(`[Wallet] Chamando wallet_requestPermissions para abrir seletor na ${walletLabel}...`);
          await provider.request({
            method: 'wallet_requestPermissions',
            params: [{ eth_accounts: {} }],
          });
        } catch (permError: any) {
          if (permError?.code === 4001) {
            console.log('[Wallet] Seleção de contas cancelada pelo usuário no pop-up.');
            setIsWalletConnecting(false);
            return;
          }
          console.warn('[Wallet] wallet_requestPermissions retornou aviso, prosseguindo com eth_requestAccounts:', permError);
        }
      }

      const accounts = await provider.request({ method: 'eth_requestAccounts' });
      
      if (accounts && accounts.length > 0) {
        const address = accounts[0].toLowerCase();
        setWalletAddress(address);
        setActiveWalletType(targetType);
        localStorage.setItem('soc_active_wallet_type', targetType);
        
        try {
          const chainIdHex = await provider.request({ method: 'eth_chainId' });
          const currentId = parseInt(chainIdHex, 16);
          
          if (currentId !== AMOY_CHAIN_ID) {
            try {
              await provider.request({
                method: 'wallet_switchEthereumChain',
                params: [{ chainId: AMOY_PARAMS.chainId }],
              });
            } catch (switchError: any) {
              if (switchError.code === 4902) {
                await provider.request({
                  method: 'wallet_addEthereumChain',
                  params: [AMOY_PARAMS],
                });
              }
            }
          }
        } catch (chainErr) {
          console.warn('[Wallet] Erro ao sincronizar chainId:', chainErr);
        }
        
        addLog({
          type: 'success',
          message: `Carteira ${walletLabel} conectada`,
          hash: 'N/A',
          isPreFlight: true,
          details: `Endereço ativo: ${address}`
        });
      }
    } catch (error: any) {
      console.error('[Wallet] Connection Error:', error?.message || error?.code || 'Unknown error');
      
      let msg = 'Falha ao conectar. Tente novamente.';
      if (error?.code === 4001) {
        msg = 'Conexão rejeitada pelo usuário na carteira.';
      } else if (error?.code === -32002) {
        msg = 'Solicitação de conexão já está aberta na sua extensão de carteira. Verifique a janela aberta da extensão.';
      } else if (window.self !== window.top) {
        msg = 'O navegador bloqueou a conexão por estar dentro de um frame. Clique em "Abrir em nova aba" no topo.';
      }

      if (error?.code !== 4001) {
        alert(msg);
      }
      
      addLog({
        type: 'error',
        message: 'Erro de Conexão',
        hash: 'N/A',
        isPreFlight: true,
        details: msg
      });
    } finally {
      setIsWalletConnecting(false);
    }
  };

  const disconnectWallet = () => {
    setWalletAddress(null);
    setActiveWalletType(null);
    localStorage.removeItem('soc_active_wallet_type');
    addLog({
      type: 'warning',
      message: 'Carteira desconectada do SOC',
      hash: 'N/A',
      isPreFlight: true,
      details: 'Sessão desvinculada. Você pode selecionar outra conta ou extensão agora.'
    });
  };

  // Fetch logs periodically to support simulator
  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const response = await fetch('/api/logs');
        if (!response.ok) return; // Silent fail during server restart
        const data = await response.json();
        setLogs(data);
      } catch (error) {
        // Ignore fetch errors (likely server restarting)
      } finally {
        setIsLoading(false);
      }
    };
    fetchLogs();
    const interval = setInterval(fetchLogs, 5000); // Poll every 5s
    return () => clearInterval(interval);
  }, []);

  const addLog = useCallback(async (newLog: Omit<TransactionLog, 'id' | 'time'>) => {
    const log: TransactionLog = {
      ...newLog,
      id: Math.random().toString(36).substr(2, 9),
      time: new Date().toLocaleTimeString(),
    };
    
    // Optimistic update
    setLogs((prev) => [log, ...prev]);

    // Persist to backend
    try {
      await fetch('/api/logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(log),
      });
    } catch (error) {
      console.error('Failed to persist log:', error);
    }
  }, []);

  const clearLogs = useCallback(async () => {
    setLogs([]);
    try {
      await fetch('/api/logs', { method: 'DELETE' });
    } catch (error) {
      console.error('Failed to clear logs:', error);
    }
  }, []);

  return (
    <AnomalyContext.Provider value={{ 
      logs, 
      addLog, 
      clearLogs, 
      currentView, 
      setCurrentView, 
      isLoading,
      walletAddress,
      chainId,
      activeWalletType,
      isWalletConnecting,
      connectWallet,
      disconnectWallet,
      switchNetwork,
      availableWallets,
      theme,
      toggleTheme
    }}>
      {children}
    </AnomalyContext.Provider>
  );
}

export function useAnomalies() {
  const context = useContext(AnomalyContext);
  if (context === undefined) {
    throw new Error('useAnomalies must be used within an AnomalyProvider');
  }
  return context;
}
