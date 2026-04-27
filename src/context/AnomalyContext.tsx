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
}

export type ViewType = 'dashboard' | 'ledger' | 'anomalies';

interface AnomalyContextType {
  logs: TransactionLog[];
  addLog: (log: Omit<TransactionLog, 'id' | 'time'>) => void;
  clearLogs: () => void;
  currentView: ViewType;
  setCurrentView: (view: ViewType) => void;
  isLoading: boolean;
  walletAddress: string | null;
  chainId: number | null;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
  switchNetwork: () => Promise<void>;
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
  const [isLoading, setIsLoading] = useState(true);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [chainId, setChainId] = useState<number | null>(null);

  const AMOY_CHAIN_ID = 80002;
  
  const updateChainId = (chainIdHex: string) => {
    const id = parseInt(chainIdHex, 16);
    console.log(`[Network] Chain ID updated: ${id} (hex: ${chainIdHex})`);
    setChainId(id);
  };

  const AMOY_PARAMS = {
    chainId: '0x13882',
    chainName: 'Polygon Amoy Testnet',
    nativeCurrency: { name: 'POL', symbol: 'POL', decimals: 18 },
    rpcUrls: ['https://rpc-amoy.polygon.technology'],
    blockExplorerUrls: ['https://amoy.polygonscan.com'],
  };

  // Check if wallet is already connected
  useEffect(() => {
    const checkConnection = async () => {
      if (window.ethereum) {
        try {
          const accounts = await window.ethereum.request({ method: 'eth_accounts' });
          if (accounts.length > 0) {
            setWalletAddress(accounts[0].toLowerCase());
          }
          
          const chainIdHex = await window.ethereum.request({ method: 'eth_chainId' });
          if (chainIdHex) updateChainId(chainIdHex);
        } catch (error) {
          console.error('Error checking wallet connection:', error);
        }
      }
    };
    checkConnection();

    // Listen for changes
    if (window.ethereum) {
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

      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', handleChainChanged);
      
      return () => {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
      };
    }
  }, []);

  const switchNetwork = async () => {
    if (!window.ethereum) return;
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: AMOY_PARAMS.chainId }],
      });
    } catch (switchError: any) {
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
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

  const connectWallet = async () => {
    if (window.ethereum) {
      try {
        const isInIframe = window.self !== window.top;
        
        // Request accounts
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        setWalletAddress(accounts[0].toLowerCase());
        
        // Verifica rede após conectar
        const chainIdHex = await window.ethereum.request({ method: 'eth_chainId' });
        const currentId = parseInt(chainIdHex, 16);
        if (currentId !== AMOY_CHAIN_ID) {
          await switchNetwork();
        }
        
        addLog({
          type: 'success',
          message: 'Carteira conectada com sucesso',
          hash: 'N/A',
          isPreFlight: true,
          details: `Conectado ao endereço: ${accounts[0]}`
        });
      } catch (error: any) {
        console.error('Error connecting wallet:', error);
        
        let errorMessage = 'Falha ao conectar MetaMask.';
        let details = error.message;

        if (error.code === 4001) {
          errorMessage = 'Conexão rejeitada.';
          details = 'O usuário cancelou a solicitação de conexão.';
        } else if (error.code === -32002) {
          errorMessage = 'Conexão pendente.';
          details = 'Já existe uma solicitação da MetaMask aberta. Verifique sua extensão.';
        } else if (window.self !== window.top) {
          errorMessage = 'Bloqueio de Segurança (Iframe).';
          details = 'A MetaMask bloqueia conexões dentro de janelas de visualização. Por favor, clique no ícone "Abrir em nova aba" no canto superior direito para conectar sua carteira.';
        }
        
        addLog({
          type: 'error',
          message: errorMessage,
          hash: 'N/A',
          isPreFlight: true,
          details: details
        });

        // Se for erro de iframe, avisar via alert também para ser bem visível
        if (window.self !== window.top && error.code !== 4001) {
          alert('⚠️ ATENÇÃO: A MetaMask não pode conectar dentro desta janela de visualização.\n\nPor favor, abra o app em uma NOVA ABA usando o ícone no canto superior direito do painel.');
        }
      }
    } else {
      const msg = 'MetaMask não detectada. Por favor, instale a extensão.';
      addLog({
        type: 'error',
        message: 'MetaMask ausente',
        hash: 'N/A',
        isPreFlight: true,
        details: msg
      });
      alert(msg);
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
      connectWallet,
      disconnectWallet,
      switchNetwork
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
