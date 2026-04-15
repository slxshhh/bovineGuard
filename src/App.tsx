/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import MainLayout from "@/components/layout/MainLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertCircle, CheckCircle2, ShieldAlert, ShieldCheck, XCircle, ArrowRight, History, Info, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";
import { useAnomalies, LogType } from "@/context/AnomalyContext";
import LedgerView from "@/components/views/LedgerView";
import AnomaliesView from "@/components/views/AnomaliesView";

export default function App() {
  const [alert, setAlert] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const { logs, addLog, currentView, isLoading, walletAddress, connectWallet } = useAnomalies();

  const [blockchainMetrics, setBlockchainMetrics] = useState<any>(null);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const response = await fetch('/api/blockchain/status');
        if (!response.ok) throw new Error(`Server responded with ${response.status}`);
        const data = await response.json();
        setBlockchainMetrics(data);
      } catch (error) {
        // Silently fail or log minimally to avoid console spam during restarts
        console.debug('Metrics sync paused:', error);
      }
    };
    fetchMetrics();
    const interval = setInterval(fetchMetrics, 10000); // Update every 10s
    return () => clearInterval(interval);
  }, []);

  const simulateProcess = async (type: string) => {
    if (!walletAddress && type !== 'authority') {
      addLog({
        type: 'warning',
        message: 'Conexão Necessária',
        hash: 'N/A',
        isPreFlight: true,
        details: 'Por favor, conecte sua carteira MetaMask no topo da página para realizar esta operação.'
      });
      return;
    }

    setLoading(true);
    
    // Scenarios logic
    const scenarios: Record<string, { dna: string, sender: string }> = {
      'duplicity': { dna: "ATCG", sender: walletAddress || "0xAdmin" },
      'authority': { dna: "GCTA", sender: "0xHacker" },
      'dna': { dna: "ATCG_INVALID", sender: walletAddress || "0xAdmin" },
      'success': { 
        dna: `DNA_${Math.random().toString(36).substring(2, 7).toUpperCase()}`, 
        sender: walletAddress || "0xAdmin" 
      }
    };

    const { dna, sender } = scenarios[type];
    const hash = `0x${Math.random().toString(16).slice(2, 10)}...${Math.random().toString(16).slice(2, 6)}`;

    try {
      const response = await fetch("/api/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dna, sender })
      });
      
      const diagnostic = await response.json();
      
      // Map severity and title for UI if not present
      const checks = diagnostic.checks || [];
      const authFailed = checks.some((c: any) => c.name === "Autoridade de Emissão" && !c.pass);
      const dnaFailed = checks.some((c: any) => c.name === "Integridade Biológica (DNA)" && !c.pass);
      const duplicityFailed = checks.some((c: any) => c.name === "Unicidade de Ativo" && !c.pass);

      const uiDiagnostic = {
        ...diagnostic,
        title: diagnostic.is_valid ? "Transação Validada" : 
               authFailed ? "Falha de Autoridade (Access Control)" :
               dnaFailed ? "Erro de Integridade de Origem" :
               duplicityFailed ? "Anomalia de Duplicidade Detectada" :
               "Anomalia Detectada",
        severity: diagnostic.is_valid ? "low" : 
                  authFailed ? "high" :
                  dnaFailed ? "medium" : "critical",
        type,
        dna,
        sender
      };

      setAlert(uiDiagnostic);
      
      addLog({
        type: diagnostic.is_valid ? 'success' : (uiDiagnostic.severity === 'medium' ? 'warning' : 'error'),
        message: `[PRÉ-VALIDAÇÃO] ${uiDiagnostic.title}`,
        hash: hash,
        isPreFlight: true,
        details: diagnostic.reason
      });
    } catch (error) {
      console.error("API Error:", error);
      addLog({
        type: 'error',
        message: "Erro de conexão com o servidor de validação",
        hash: "N/A",
        isPreFlight: true
      });
    } finally {
      setLoading(false);
    }
  };

  const sendToBlockchain = async () => {
    if (!alert) return;
    setLoading(true);

    try {
      const response = await fetch("/api/mint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dna: alert.dna, sender: alert.sender })
      });
      
      const result = await response.json();
      const hash = result.hash || `0x${Math.random().toString(16).slice(2, 10)}...${Math.random().toString(16).slice(2, 6)}`;

      addLog({
        type: result.success ? 'success' : 'error',
        message: result.success ? "TOKENIZADO NA BLOCKCHAIN" : "REJEITADO PELA BLOCKCHAIN (REVERT)",
        hash: hash,
        isPreFlight: false,
        details: result.success 
          ? `Transação confirmada. Veja na OpenSea: ${result.opensea_url}` 
          : `Falha na execução: ${result.error}`
      });

      setAlert(null);
    } catch (error) {
      console.error("API Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const [simulatorEnabled, setSimulatorEnabled] = useState(false);

  useEffect(() => {
    const checkSimulatorStatus = async () => {
      try {
        const response = await fetch('/api/simulator/status');
        const data = await response.json();
        setSimulatorEnabled(data.enabled);
      } catch (error) {
        console.error('Failed to fetch simulator status:', error);
      }
    };
    checkSimulatorStatus();
  }, []);

  const toggleSimulator = async () => {
    const newState = !simulatorEnabled;
    try {
      const response = await fetch("/api/simulator/toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: newState })
      });
      
      if (response.ok) {
        setSimulatorEnabled(newState);
        addLog({
          type: newState ? 'success' : 'warning',
          message: newState ? 'SIMULADOR DE TRÁFEGO ATIVADO' : 'SIMULADOR DE TRÁFEGO DESATIVADO',
          hash: 'N/A',
          isPreFlight: true,
          details: newState ? 'Iniciando fluxo automatizado de transações legítimas e maliciosas para teste de estresse.' : 'Fluxo automatizado interrompido.'
        });
      }
    } catch (error) {
      console.error("Failed to toggle simulator:", error);
    }
  };

  return (
    <MainLayout>
      {isLoading ? (
        <div className="flex items-center justify-center h-full">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      ) : currentView === 'dashboard' && (
        <div className="space-y-8 animate-in fade-in duration-500">
          {/* Header Section */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold tracking-tight">SOC Dashboard</h2>
              <p className="text-muted-foreground">Monitoramento de integridade e auditoria de transações.</p>
            </div>
            <div className="flex gap-2">
              <Button 
                variant={simulatorEnabled ? "destructive" : "outline"} 
                size="sm" 
                onClick={toggleSimulator}
                className={cn("gap-2", !simulatorEnabled && "border-primary/50 text-primary")}
              >
                <RefreshCw className={cn("w-4 h-4", simulatorEnabled && "animate-spin")} />
                {simulatorEnabled ? "Parar Simulador" : "Ativar Simulador TCC"}
              </Button>
              <div className="w-px h-8 bg-border mx-2" />
              <Button variant="outline" size="sm" onClick={() => simulateProcess('dna')} disabled={loading} className="border-yellow-500/50 text-yellow-500 hover:bg-yellow-500/10">
                DNA Inválido
              </Button>
              <Button variant="outline" size="sm" onClick={() => simulateProcess('authority')} disabled={loading} className="border-destructive/50 text-destructive hover:bg-destructive/10">
                Ataque Autoridade
              </Button>
              <Button variant="outline" size="sm" onClick={() => simulateProcess('duplicity')} disabled={loading} className="border-destructive/50 text-destructive hover:bg-destructive/10">
                Ataque Duplicidade
              </Button>
              <Button variant="default" size="sm" onClick={() => simulateProcess('success')} disabled={loading} className="bg-primary text-primary-foreground hover:bg-primary/90">
                Mint Legítimo
              </Button>
            </div>
          </div>

          {/* Pre-Flight Alert Display */}
          {alert && (
            <div className={cn(
              "p-6 rounded-xl border animate-in fade-in slide-in-from-top-4 duration-300",
              alert.is_valid ? "bg-primary/5 border-primary/20" : "bg-destructive/5 border-destructive/20"
            )}>
              <div className="flex items-start gap-4">
                {alert.is_valid ? (
                  <ShieldCheck className="w-8 h-8 text-primary shrink-0" />
                ) : (
                  <ShieldAlert className="w-8 h-8 text-destructive shrink-0" />
                )}
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className={cn("text-lg font-bold", alert.is_valid ? "text-primary" : "text-destructive")}>
                      {alert.title}
                    </h3>
                    <Badge variant={alert.is_valid ? "default" : "destructive"} className="uppercase text-[10px]">
                      Diagnóstico Pré-Voo
                    </Badge>
                  </div>
                  <p className="text-sm text-foreground/90 mb-4 leading-relaxed">
                    {alert.reason}
                  </p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6">
                    {alert.checks.map((check: any, i: number) => (
                      <div key={i} className="flex items-center gap-2 text-xs p-2 rounded bg-background/50 border border-border/50">
                        {check.pass ? (
                          <CheckCircle2 className="w-3 h-3 text-primary" />
                        ) : (
                          <XCircle className="w-3 h-3 text-destructive" />
                        )}
                        <span className={check.pass ? "text-foreground" : "text-destructive font-medium"}>
                          {check.name}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-3">
                    <Button 
                      onClick={sendToBlockchain}
                      disabled={loading}
                      className={cn(
                        "gap-2",
                        alert.is_valid ? "bg-primary text-primary-foreground" : "bg-destructive text-destructive-foreground"
                      )}
                    >
                      {loading ? "Processando..." : (alert.is_valid ? "Confirmar na Blockchain" : "Tentar Forçar na Blockchain")}
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" onClick={() => setAlert(null)} disabled={loading}>Cancelar</Button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Metrics Grid */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <MetricCard 
              title="Total de Embriões" 
              value={blockchainMetrics?.totalEmbryos?.toString() || "0"} 
              description="Tokens registrados no Ledger"
              icon={<CheckCircle2 className="w-4 h-4 text-primary" />}
            />
            <MetricCard 
              title="Transações Bloqueadas" 
              value={logs.filter(l => l.type === 'error').length.toString()} 
              description="Tentativas de acesso não autorizado"
              icon={<ShieldAlert className="w-4 h-4 text-destructive" />}
              alert={logs.some(l => l.type === 'error')}
            />
            <MetricCard 
              title="Alertas de Duplicidade" 
              value={logs.filter(l => l.message.includes('Duplicidade')).length.toString()} 
              description="DNA Fingerprint duplicado detectado"
              icon={<AlertCircle className="w-4 h-4 text-destructive" />}
              alert={logs.some(l => l.message.includes('Duplicidade'))}
            />
            <MetricCard 
              title="Latência da Rede" 
              value={blockchainMetrics?.latency || "---"} 
              description="Tempo de resposta RPC"
              icon={<CheckCircle2 className="w-4 h-4 text-primary" />}
            />
          </div>

          {/* Main Content Grid */}
          <div className="grid gap-4 md:grid-cols-7">
            {/* Recent Activity / Logs */}
            <Card className="md:col-span-4 glass-panel">
              <CardHeader>
                <CardTitle className="text-sm font-medium flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <History className="w-4 h-4 text-primary" />
                    Logs de Auditoria (Imutáveis)
                  </div>
                  <Badge variant="outline" className="text-[10px] font-mono">REAL-TIME</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[450px] pr-4">
                  <div className="space-y-4">
                    {logs.length === 0 ? (
                      <div className="text-center py-20 text-muted-foreground">
                        <Info className="w-8 h-8 mx-auto mb-2 opacity-20" />
                        <p className="text-sm">Nenhuma transação registrada no Ledger.</p>
                      </div>
                    ) : (
                      logs.map((log) => (
                        <LogItem 
                          key={log.id}
                          type={log.type} 
                          message={log.message} 
                          time={log.time} 
                          hash={log.hash}
                          isPreFlight={log.isPreFlight}
                          details={log.details}
                        />
                      ))
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            {/* Network Health / Details */}
            <Card className="md:col-span-3 glass-panel">
              <CardHeader>
                <CardTitle className="text-sm font-medium">Status da Validação</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="p-4 rounded-lg bg-primary/5 border border-primary/10">
                  <h4 className="text-xs font-bold text-primary uppercase mb-2">Metodologia TCC</h4>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    O sistema utiliza SHA-256 para criar uma PK baseada em DNA. 
                    A detecção de anomalias ocorre em duas camadas:
                    <br /><br />
                    1. <strong>Middleware</strong>: Diagnóstico explicativo imediato.
                    <br />
                    2. <strong>Blockchain</strong>: Rejeição via Smart Contract (ERC-721).
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Status dos Nós (RPC)</span>
                    <span className="text-primary font-mono">{blockchainMetrics?.nodeStatus || "Verificando..."}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Consenso (PoA)</span>
                    <span className="text-primary">98.2%</span>
                  </div>
                  <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-primary w-[98.2%]" />
                  </div>
                </div>
                
                <div className="pt-4 border-t border-border">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4">Ativos Tokenizados</h4>
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <p className="text-muted-foreground">Padrão</p>
                      <p className="font-mono">ERC-721 (Bovine)</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Identificador</p>
                      <p className="font-mono">DNA SHA-256</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {currentView === 'ledger' && <LedgerView />}
      {currentView === 'anomalies' && <AnomaliesView />}
    </MainLayout>
  );
}

function MetricCard({ title, value, description, icon, alert = false }: any) {
  return (
    <Card className={cn("glass-panel transition-all duration-500", alert && "border-destructive/30 bg-destructive/5")}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
          {title}
        </CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className={cn("text-2xl font-bold", alert && "text-destructive")}>{value}</div>
        <p className="text-[10px] text-muted-foreground mt-1">
          {description}
        </p>
      </CardContent>
    </Card>
  );
}

function LogItem({ type, message, time, hash, isPreFlight, details }: any) {
  return (
    <div className={cn(
      "flex items-start gap-4 p-3 rounded-lg border transition-all",
      isPreFlight ? "bg-muted/10 border-border/30" : "bg-muted/30 border-border/50",
      type === 'error' && !isPreFlight && "border-destructive/30 bg-destructive/5"
    )}>
      <div className={cn(
        "mt-1 w-2 h-2 rounded-full shrink-0",
        type === "success" && "bg-primary neon-glow",
        type === "error" && "bg-destructive alert-glow",
        type === "warning" && "bg-yellow-500 shadow-[0_0_10px_rgba(234,179,8,0.2)]"
      )} />
      <div className="flex-1 space-y-1">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <p className={cn("text-sm font-medium leading-none", isPreFlight && "text-muted-foreground")}>
              {message}
            </p>
            {isPreFlight && <Badge variant="outline" className="text-[8px] h-4 px-1">DIAGNÓSTICO</Badge>}
          </div>
          <span className="text-[10px] text-muted-foreground font-mono">{time}</span>
        </div>
        {details && <p className="text-[11px] text-muted-foreground italic">{details}</p>}
        <p className="text-[10px] text-muted-foreground font-mono truncate max-w-[250px]">
          TX: {hash}
        </p>
      </div>
    </div>
  );
}
