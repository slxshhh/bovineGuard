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

interface AnomalyContextType {
  logs: TransactionLog[];
  addLog: (log: Omit<TransactionLog, 'id' | 'time'>) => void;
  clearLogs: () => void;
  currentView: ViewType;
  setCurrentView: (view: ViewType) => void;
  isLoading: boolean;
  walletAddress: string | null;
  chainId: number | null;
  connectWallet: (preferredProvider?: 'metamask' | 'okx') => Promise<void>;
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
    rpcUrls: ['https://rpc-amoy.polygon.technology'],
    blockExplorerUrls: ['https://amoy.polygonscan.com'],
  };
  
  const updateChainId = (chainIdHex: string) => {
    const id = parseInt(chainIdHex, 16);
    console.log(`[Network] Chain ID updated: ${id} (hex: ${chainIdHex})`);
    setChainId(id);
  };

  const getActiveProvider = () => {
    if (typeof window === 'undefined' || !window.ethereum) return null;
    
    // Se houver múltiplos, tentar encontrar um que seja MetaMask por padrão se não especificado
    if (window.ethereum.providers?.length) {
      return window.ethereum.providers.find((p: any) => p.isMetaMask) || window.ethereum.providers[0];
    }
    
    return window.ethereum;
  };

  // Detect available wallets
  useEffect(() => {
    const detect = () => {
      const wallets = [
        { id: 'metamask', name: 'MetaMask', icon: '🦊', isDetected: false },
        { id: 'okx', name: 'OKX Wallet', icon: '⚫', isDetected: false },
      ];

      if (typeof window !== 'undefined') {
        const eth = (window as any).ethereum;
        if (eth) {
          const providers = eth.providers || [eth];
          wallets[0].isDetected = providers.some((p: any) => p.isMetaMask);
          wallets[1].isDetected = providers.some((p: any) => p.isOKXWallet);
          
          // Se detectou algum suporte a ethereum mas não identificou as extensões específicas,
          // assume que a MetaMask ou algum provedor genérico está presente.
          if (!wallets[0].isDetected && !wallets[1].isDetected) {
            wallets[0].isDetected = !!eth.isMetaMask || true;
          }
        }
      }
      setAvailableWallets(wallets);
    };

    detect();
    // Re-check a few times as extensions inject at different speeds
    const interval = setInterval(detect, 1000);
    const timeout = setTimeout(() => clearInterval(interval), 5000);
    
    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, []);

  // Check if wallet is already connected
  useEffect(() => {
    const checkConnection = async () => {
      const provider = getActiveProvider();
      if (provider) {
        try {
          const accounts = await provider.request({ method: 'eth_accounts' });
          if (accounts.length > 0) {
            setWalletAddress(accounts[0].toLowerCase());
          }
          
          const chainIdHex = await provider.request({ method: 'eth_chainId' });
          if (chainIdHex) updateChainId(chainIdHex);
        } catch (error) {
          console.error('Error checking wallet connection:', error);
        }
      }
    };
    checkConnection();

    // Listen for changes
    const provider = getActiveProvider();
    if (provider) {
      const handleAccountsChanged = (accounts: string[]) => {
        if (accounts.length > 0) {
          setWalletAddress(accounts[0].toLowerCase());
        } else {
          setWalletAddress(null);
        }
      };

      const handleChainChanged = (chainIdHex: string) => {
        updateChainId(chainIdHex);
      };

      provider.on('accountsChanged', handleAccountsChanged);
      provider.on('chainChanged', handleChainChanged);
      
      return () => {
        provider.removeListener('accountsChanged', handleAccountsChanged);
        provider.removeListener('chainChanged', handleChainChanged);
      };
    }
  }, []);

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

  const connectWallet = async (preferredProvider?: 'metamask' | 'okx') => {
    if (isWalletConnecting) return;
    console.log('[Wallet] connectWallet called', { preferredProvider });
    setIsWalletConnecting(true);
    
    if (typeof window === 'undefined' || !window.ethereum) {
      const msg = 'Provedor Ethereum não detectado. Por favor, instale a MetaMask ou OKX Wallet.';
      addLog({
        type: 'error',
        message: 'Wallet não encontrada',
        hash: 'N/A',
        isPreFlight: true,
        details: msg
      });
      alert(msg);
      return;
    }

    let provider = window.ethereum;

    // Se houver múltiplos provedores, seleciona o desejado
    if (window.ethereum.providers?.length) {
      if (preferredProvider === 'metamask') {
        provider = window.ethereum.providers.find((p: any) => p.isMetaMask) || window.ethereum.providers[0];
      } else if (preferredProvider === 'okx') {
        provider = window.ethereum.providers.find((p: any) => p.isOKXWallet) || window.ethereum.providers[0];
      } else {
        // Prioridade padrão: MetaMask
        provider = window.ethereum.providers.find((p: any) => p.isMetaMask) || window.ethereum.providers[0];
      }
    }

    if (!provider) {
      alert('Provedor não encontrado.');
      return;
    }

    try {
      const isOKX = provider.isOKXWallet;
      const isMetaMask = provider.isMetaMask;
      
      console.log(`[Wallet] Tentando conexão via: ${isOKX ? 'OKX' : isMetaMask ? 'MetaMask' : 'Provedor'}`);

      // Aviso para Iframe
      if (window.self !== window.top) {
        console.warn('[Wallet] Iframe detectado. MetaMask pode falhar.');
      }

      const accounts = await provider.request({ method: 'eth_requestAccounts' });
      
      if (accounts && accounts.length > 0) {
        const address = accounts[0].toLowerCase();
        setWalletAddress(address);
        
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
        
        addLog({
          type: 'success',
          message: `Carteira ${isOKX ? 'OKX' : 'MetaMask'} conectada`,
          hash: 'N/A',
          isPreFlight: true,
          details: `Endereço: ${address}`
        });
      }
    } catch (error: any) {
      console.error('[Wallet] Connection Error:', error?.message || error?.code || 'Unknown error');
      
      let msg = 'Falha ao conectar. Tente novamente.';
      if (error.code === 4001) {
        msg = 'Conexão rejeitada pelo usuário na carteira.';
      } else if (error.code === -32002) {
        msg = 'Solicitação de conexão já está aberta na sua extensão de carteira.';
      } else if (window.self !== window.top) {
        msg = 'O navegador bloqueou a conexão por estar dentro de um frame. Clique em "Abrir em nova aba" no topo.';
      }

      if (error.code !== 4001) {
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
