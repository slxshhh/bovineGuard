import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle, ShieldAlert, ShieldX, Info, History } from "lucide-react";
import { useAnomalies } from "@/context/AnomalyContext";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function AnomaliesView() {
  const { logs, clearLogs, isLoading } = useAnomalies();
  
  const anomalies = logs.filter(log => log.type === 'error' || log.type === 'warning');

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Centro de Anomalias</h2>
          <p className="text-xs md:text-sm text-muted-foreground">Relatório detalhado de tentativas de fraude e falhas de integridade.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 select-none">
          <Badge variant="destructive" className="gap-1.5 px-3 py-1.5 text-xs">
            <ShieldAlert className="w-3.5 h-3.5" />
            {anomalies.length} Incidentes Detectados
          </Badge>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={clearLogs}
            className="border-destructive/50 text-destructive hover:bg-destructive/10 h-8 text-xs"
          >
            Limpar Histórico
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard 
          title="Ataques de Autoridade" 
          count={anomalies.filter(a => a.message.includes('Autoridade')).length}
          icon={<ShieldX className="w-4 h-4 text-destructive" />}
          description="Tentativas de mint por endereços não autorizados."
        />
        <StatCard 
          title="Falhas de DNA" 
          count={anomalies.filter(a => a.message.includes('Integridade')).length}
          icon={<AlertTriangle className="w-4 h-4 text-yellow-500" />}
          description="Sequências biológicas inválidas ou corrompidas."
        />
        <StatCard 
          title="Tentativas de Duplicidade" 
          count={anomalies.filter(a => a.message.includes('Duplicidade')).length}
          icon={<History className="w-4 h-4 text-destructive" />}
          description="Reuso de hashes SHA-256 já registrados."
        />
      </div>

      <Card className="glass-panel">
        <CardHeader>
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-destructive" />
            Logs de Segurança (Red Team Analysis)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[500px] pr-4">
            <div className="space-y-4">
              {anomalies.length === 0 ? (
                <div className="text-center py-20 text-muted-foreground">
                  <Info className="w-8 h-8 mx-auto mb-2 opacity-20" />
                  <p className="text-sm">Nenhuma anomalia detectada no período atual.</p>
                </div>
              ) : (
                anomalies.map((anomaly) => (
                  <div key={anomaly.id} className="p-4 rounded-lg border border-destructive/20 bg-destructive/5 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant="destructive" className="text-[9px] h-4 uppercase">
                          {anomaly.message.includes('Duplicidade') ? 'Critical' : 'High'}
                        </Badge>
                        <span className="text-sm font-bold text-destructive">{anomaly.message}</span>
                      </div>
                      <span className="text-[10px] text-muted-foreground font-mono">{anomaly.time}</span>
                    </div>
                    <p className="text-xs text-foreground/80 italic">{anomaly.details}</p>
                    <div className="pt-2 flex items-center justify-between border-t border-destructive/10">
                      <span className="text-[10px] font-mono text-muted-foreground">HASH: {anomaly.hash}</span>
                      <span className="text-[10px] font-mono text-muted-foreground">STATUS: BLOQUEADO</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({ title, count, icon, description }: any) {
  return (
    <Card className="glass-panel border-l-4 border-l-destructive/50">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          {title}
        </CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-destructive">{count}</div>
        <p className="text-[10px] text-muted-foreground mt-1 leading-tight">
          {description}
        </p>
      </CardContent>
    </Card>
  );
}
