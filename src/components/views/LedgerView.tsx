import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Database, Search, RefreshCw, ExternalLink, Globe } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CONTRACT_ADDRESS } from "@/lib/contracts";

export default function LedgerView() {
  const [ledger, setLedger] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchLedger = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/ledger");
      const data = await response.json();
      setLedger(data);
    } catch (error) {
      console.error("Error fetching ledger:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLedger();
  }, []);

  const filteredEntries = Object.entries(ledger).filter(([hash, data]: any) => 
    hash.toLowerCase().includes(searchTerm.toLowerCase()) || 
    data.owner.toLowerCase().includes(searchTerm.toLowerCase()) ||
    data.dna.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Ledger de Ativos</h2>
          <p className="text-xs md:text-sm text-muted-foreground">Explorador de blocos e registros imutáveis de embriões bovinos.</p>
        </div>
        <Button variant="outline" size="sm" onClick={fetchLedger} disabled={loading} className="gap-2 h-8 w-fit">
          <RefreshCw className={loading ? "animate-spin w-3.5 h-3.5" : "w-3.5 h-3.5"} />
          Sincronizar
        </Button>
      </div>

      <Card className="glass-panel">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Database className="w-4 h-4 text-primary" />
              Estado Atual do Ledger
            </CardTitle>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Buscar por Hash, Owner ou DNA..." 
                className="pl-8 h-9 text-xs w-full bg-background"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border border-border/50 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/30 border-b border-border/50">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Hash SHA-256 (PK)</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Proprietário (Owner)</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">DNA Preview</th>
                    <th className="px-4 py-3 text-right font-medium text-muted-foreground">Data/Hora</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="text-center py-10 text-muted-foreground">
                        Sincronizando com a rede...
                      </td>
                    </tr>
                  ) : filteredEntries.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center py-10 text-muted-foreground">
                        Nenhum registro encontrado no Ledger.
                      </td>
                    </tr>
                  ) : (
                    filteredEntries.map(([hash, data]: any) => (
                      <tr key={hash} className="hover:bg-primary/5 transition-colors">
                        <td className="px-4 py-3">
                          <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 text-[10px]">
                            {data.status || "VALIDADO"}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 font-mono text-[11px] text-primary">
                          <div className="flex items-center gap-3">
                            <span className="bg-primary/5 px-1.5 py-0.5 rounded border border-primary/10">
                              {hash.substring(0, 14)}...
                            </span>
                            <div className="flex gap-1.5">
                              <a 
                                href={`https://www.okx.com/web3/marketplace/nft/asset/amoy/${CONTRACT_ADDRESS}/${BigInt(hash).toString()}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={cn(
                                  buttonVariants({ variant: "outline", size: "xs" }),
                                  "h-6 px-2 text-[9px] gap-1 border-blue-500/30 text-blue-400 hover:bg-blue-500/10 font-bold uppercase"
                                )}
                              >
                                <Globe className="w-3 h-3" />
                                OKX NFT
                              </a>
                              <a 
                                href={`https://amoy.polygonscan.com/tx/${hash}`} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className={cn(
                                  buttonVariants({ variant: "outline", size: "xs" }),
                                  "h-6 px-2 text-[9px] gap-1 border-purple-500/30 text-purple-400 hover:bg-purple-500/10 font-bold uppercase"
                                )}
                              >
                                <ExternalLink className="w-3 h-3" />
                                Scan
                              </a>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 font-mono text-[11px]">{data.owner}</td>
                        <td className="px-4 py-3 font-mono text-[11px] text-muted-foreground">{data.dna}</td>
                        <td className="px-4 py-3 text-right text-[10px] text-muted-foreground">
                          {data.timestamp ? new Date(data.timestamp * 1000).toLocaleString() : "N/A"}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
