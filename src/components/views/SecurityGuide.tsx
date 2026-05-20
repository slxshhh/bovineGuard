import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, ExternalLink, Globe, Shield, Search, BookOpen, Cpu, Trophy, Target, Calendar, Layout, Link as LinkIcon } from "lucide-react";

export default function SecurityGuide() {
  const steps = [
    {
      title: "1. Origem: Registro e Tokenização",
      description: "O processo começa com a captura do DNA Fingerprint do embrião. Esse dado é processado via SHA-256 no middleware do SOC para garantir que não existam duplicatas antes de tocar na Blockchain.",
      details: "A Blockchain atua como a 'Verdade Única'. O Smart Contract ERC-721 mantém o mapeamento DNA_HASH -> TOKEN_ID.",
      icon: <Globe className="w-5 h-5 text-primary" />
    },
    {
      title: "2. Verificação On-Chain (PolygonScan)",
      description: "Ao realizar um registro bem-sucedido, o sistema gera um Hash de Transação (TxHash). Você pode consultar esse hash no PolygonScan para ver o status da mineração, o consumo de gás e o evento emitido.",
      details: "No Scan, procure pela aba 'Logs' para ver o evento 'EmbryoMinted' que contém o ID do embrião e o dono.",
      icon: <Search className="w-5 h-5 text-blue-400" />,
      link: "https://amoy.polygonscan.com/"
    },
    {
      title: "3. Auditoria Visual (OKX Marketplace)",
      description: "Como o OpenSea descontinuou testnets, utilizamos o OKX NFT Marketplace para visualização dos ativos na rede Amoy.",
      details: "Lá você verá o NFT com metadados reais: Nome do Embrião, Hash do DNA e as características de saúde registradas.",
      icon: <ExternalLink className="w-5 h-5 text-blue-500" />,
      link: "https://www.okx.com/web3/marketplace/nft"
    }
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl mx-auto">
      <div className="text-center space-y-2">
        <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20">BIO-SEGURANÇA & AUDITORIA</Badge>
        <h2 className="text-3xl font-bold tracking-tight">Manual do Auditor SOC</h2>
        <p className="text-muted-foreground">Como comprovar a integridade dos dados e o funcionamento do sistema de segurança para o TCC.</p>
      </div>

      <div className="grid gap-6">
        {steps.map((step, i) => (
          <Card key={i} className="glass-panel border-primary/10 overflow-hidden group">
            <div className="absolute top-0 left-0 w-1 h-full bg-primary/20 group-hover:bg-primary transition-colors" />
            <CardHeader className="pb-2">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">{step.icon}</div>
                <CardTitle className="text-xl font-bold">{step.title}</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-foreground/80 leading-relaxed italic border-l-2 border-border pl-4">
                "{step.description}"
              </p>
              <div className="p-3 bg-muted/50 rounded-lg text-xs leading-relaxed text-muted-foreground">
                <div className="flex items-center gap-2 mb-1 font-bold text-foreground">
                  <Shield className="w-3 h-3 text-primary" />
                  Insight Técnico:
                </div>
                {step.details}
              </div>
              {step.link && (
                <a 
                  href={step.link} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="inline-flex items-center gap-2 text-xs font-bold text-primary hover:underline"
                >
                  Acessar Plataforma <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="pt-6 text-sm space-y-4">
          <h4 className="font-bold flex items-center gap-2">
            <Shield className="w-4 h-4 text-primary" />
            Estrutura Acadêmica (Foco em Segurança):
          </h4>
          <div className="space-y-4">
            <div>
              <span className="text-[10px] uppercase font-black text-primary">Objetivo Geral</span>
              <p className="text-foreground leading-relaxed italic border-l-2 border-primary/30 pl-3">
                "Desenvolver e validar um sistema de tokenização de embriões bovinos utilizando Blockchain, com foco na implementação de protocolos de segurança para detecção e prevenção de anomalias de duplicidade e autoridade."
              </p>
            </div>
            <div>
              <span className="text-[10px] uppercase font-black text-primary">Objetivos específicos</span>
              <ul className="text-muted-foreground text-[11px] space-y-2 list-disc pl-4">
                <li><strong>3.2.1</strong> Pesquisar sobre vulnerabilidades do mercado de embriões a fraudes e duplicidade de registros.</li>
                <li><strong>3.2.2</strong> Pesquisar sobre o algoritmo SHA-256 para criar identificadores únicos (DNA Fingerprinting) e o uso do padrão ERC-721 (NFTs) para decisões arquiteturais precisas.</li>
                <li><strong>3.2.3</strong> Pesquisar sobre o uso da rede Polygon Amoy, Ethers.js e React para demonstrar viabilidade técnica e viés de implementação real.</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="pt-6 text-sm space-y-4">
          <h4 className="font-bold flex items-center gap-2">
            <Cpu className="w-4 h-4 text-primary" />
            Metodologia Científica (Limitações do Escopo):
          </h4>
          <div className="space-y-4">
            <div className="p-3 bg-background/50 rounded border border-primary/10">
              <span className="text-[10px] font-bold text-primary uppercase">5.1 Privacidade dos Dados</span>
              <p className="text-[10px] text-muted-foreground mt-1">O projeto registra o DNA Fingerprinting, mas por não ser o foco acadêmico fundamental, não discute como a privacidade desses dados sensíveis será mantida em blockchains públicas.</p>
            </div>
            <div className="p-3 bg-background/50 rounded border border-primary/10">
              <span className="text-[10px] font-bold text-primary uppercase">5.2 Escalabilidade e Custo</span>
              <p className="text-[10px] text-muted-foreground mt-1">Conduzido na Polygon Amoy (econômica), o projeto reconhece que o registro em massa exige análise de viabilidade de custos (gas fees), porém tal abordagem está além do escopo atual.</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="pt-6 text-sm space-y-4">
          <h4 className="font-bold flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-primary" />
            Referencial Teórico (Base Científica):
          </h4>
          <div className="space-y-4">
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              O projeto fundamenta-se na convergência de três colunas do conhecimento moderno:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="p-3 bg-background/40 rounded border border-primary/5">
                <span className="text-[9px] font-black text-primary uppercase block mb-1">1. Blockchain & ERC-721</span>
                <ul className="text-[9px] text-muted-foreground space-y-1 font-mono">
                  <li>• BUTERIN, Vitalik (2014). Ethereum Whitepaper.</li>
                  <li>• ENTRIKEN, W. et al (2018). EIP-721 Standard.</li>
                  <li>• ANTONOPOULOS, Andreas. Mastering Ethereum.</li>
                </ul>
              </div>
              <div className="p-3 bg-background/40 rounded border border-primary/5">
                <span className="text-[9px] font-black text-primary uppercase block mb-1">2. Bioinformática Forense</span>
                <ul className="text-[9px] text-muted-foreground space-y-1 font-mono">
                  <li>• JEFFREYS, Alec (1985). DNA Fingerprinting.</li>
                  <li>• ISAG. Standards for Bovine DNA Profiling.</li>
                  <li>• SHA-256 for Genomic Data Integrity (NIST).</li>
                </ul>
              </div>
              <div className="p-3 bg-background/40 rounded border border-primary/5">
                <span className="text-[9px] font-black text-primary uppercase block mb-1">3. Tokenização de Ativos</span>
                <ul className="text-[9px] text-muted-foreground space-y-1 font-mono">
                  <li>• TAPPSCOTT, Don. Blockchain Revolution.</li>
                  <li>• R3 CORDA. Biological Assets Ledger Patterns.</li>
                </ul>
              </div>
              <div className="p-3 bg-background/40 rounded border border-primary/5">
                <span className="text-[9px] font-black text-primary uppercase block mb-1">4. Monitoramento Crítico</span>
                <ul className="text-[9px] text-muted-foreground space-y-1 font-mono">
                  <li>• NIST SP 800-137. Continuous Monitoring.</li>
                  <li>• SOC Patterns for Decentralized Ledgers.</li>
                </ul>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="pt-6 text-sm space-y-4">
          <h4 className="font-bold flex items-center gap-2">
            <LinkIcon className="w-4 h-4 text-primary" />
            Fontes de Pesquisa e Bibliografia (ABNT):
          </h4>
          <div className="space-y-4">
            <div className="p-3 bg-background/40 rounded border border-primary/5">
              <span className="text-[10px] font-bold text-primary uppercase block mb-1">Bases de Dados Acadêmicas</span>
              <ul className="text-[9px] text-muted-foreground space-y-2 font-mono">
                <li>• GOOGLE SCHOLAR. Base de dados de artigos e teses sobre Blockchain e Bioinformática. Disponível em: scholar.google.com.</li>
                <li>• SciELO. Scientific Electronic Library Online. Repositório de periódicos científicos brasileiros sobre agronegócio e tecnologia.</li>
              </ul>
            </div>
            
            <div className="p-3 bg-background/40 rounded border border-primary/5">
              <span className="text-[10px] font-bold text-primary uppercase block mb-1">Documentações Técnicas (Patrimônio Digital)</span>
              <ul className="text-[9px] text-muted-foreground space-y-2 font-mono">
                <li>• SOLIDITY. Language Documentation (v0.8.x). Disponível em: docs.soliditylang.org.</li>
                <li>• REACT. React Documentation (v18+). Disponível em: react.dev.</li>
                <li>• TAILWIND CSS. Utility-first CSS framework. Disponível em: tailwindcss.com.</li>
                <li>• POLYGON AMOY. Testnet Documentation. Disponível em: docs.polygon.technology.</li>
                <li>• ETHERS.JS. Ethereum library documentation (v6). Disponível em: docs.ethers.org.</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="pt-6 text-sm space-y-4">
          <h4 className="font-bold flex items-center gap-2">
            <Calendar className="w-4 h-4 text-primary" />
            Cronograma de Atividades (Planejamento Macro):
          </h4>
          <div className="relative border-l border-primary/20 ml-2 pl-6 space-y-6">
            <div className="relative">
              <div className="absolute -left-[31px] top-1 w-2.5 h-2.5 rounded-full bg-primary border-2 border-background shadow-[0_0_8px_rgba(var(--primary),0.5)]" />
              <span className="text-[9px] font-black text-primary uppercase">Mês 01: Fundamentação</span>
              <p className="text-[10px] text-muted-foreground mt-0.5">Levantamento bibliográfico sobre Bioinformática e tokens ERC-721. Definição do escopo da detecção de anomalias.</p>
            </div>
            <div className="relative">
              <div className="absolute -left-[31px] top-1 w-2.5 h-2.5 rounded-full bg-primary/50 border-2 border-background" />
              <span className="text-[9px] font-black text-primary uppercase">Mês 02: Arquitetura e Ambiente</span>
              <p className="text-[10px] text-muted-foreground mt-0.5">Configuração do Hardhat, Mercury.io e repositório GitHub. Modelagem dos Smart Contracts e hashing SHA-256.</p>
            </div>
            <div className="relative">
              <div className="absolute -left-[31px] top-1 w-2.5 h-2.5 rounded-full bg-primary/50 border-2 border-background" />
              <span className="text-[9px] font-black text-primary uppercase">Mês 03: Desenvolvimento Core</span>
              <p className="text-[10px] text-muted-foreground mt-0.5">Codificação do contrato Solidity e scripts de integração em Python. Primeiros deploys na Testnet Amoy.</p>
            </div>
            <div className="relative">
              <div className="absolute -left-[31px] top-1 w-2.5 h-2.5 rounded-full bg-primary/50 border-2 border-background" />
              <span className="text-[9px] font-black text-primary uppercase">Mês 04: Integração de Sistemas</span>
              <p className="text-[10px] text-muted-foreground mt-0.5">Desenvolvimento do SOC Dashboard (Frontend) e conexão com provedores RPC para monitoramento de anomalias.</p>
            </div>
            <div className="relative">
              <div className="absolute -left-[31px] top-1 w-2.5 h-2.5 rounded-full bg-primary border-2 border-background" />
              <span className="text-[9px] font-black text-primary uppercase">Mês 05: Validação e Coleta</span>
              <p className="text-[10px] text-muted-foreground mt-0.5">Execução do protocolo de prova com simulação de ataques. Documentação dos resultados e escrita dos capítulos finais.</p>
            </div>
            <div className="relative">
              <div className="absolute -left-[31px] top-1 w-2.5 h-2.5 rounded-full bg-green-500 border-2 border-background" />
              <span className="text-[9px] font-black text-green-500 uppercase">Mês 06: Finalização</span>
              <p className="text-[10px] text-muted-foreground mt-0.5">Revisão gramatical do TCC e defesa final perante a banca examinadora.</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="pt-6 text-sm space-y-4">
          <h4 className="font-bold flex items-center gap-2">
            <Trophy className="w-4 h-4 text-primary" />
            Resultados Esperados (Resultados Previstos):
          </h4>
          <div className="space-y-6">
            <div>
              <span className="text-[10px] font-bold block uppercase text-primary">6.1 Validação e Testes</span>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                <div className="p-3 bg-background/50 rounded border border-primary/10">
                  <span className="text-[10px] font-bold block">6.1.1 Simulação de Ataques</span>
                  <p className="text-[10px] text-muted-foreground mt-1">O projeto prevê detecção automática de anomalias, realizando testes de "Reentrancy", "Front-running" e "Autoridade" para demonstrar a robustez da rede.</p>
                </div>
                <div className="p-3 bg-background/50 rounded border border-primary/10">
                  <span className="text-[10px] font-bold block">6.1.2 Auditoria via PolygonScan</span>
                  <p className="text-[10px] text-muted-foreground mt-1">Documentação obrigatória de como as transações aparecem no explorador de blocos para provar a transparência prometida nos resultados.</p>
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div className="flex gap-2">
                  <Target className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <div>
                    <span className="text-[10px] font-bold block uppercase">MVP de Alta Integridade</span>
                    <p className="text-[10px] text-muted-foreground leading-tight">Protótipo capaz de integrar biotecnologia e blockchain com sucesso na detecção de anomalias genéticas.</p>
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex gap-2">
                  <Target className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <div>
                    <span className="text-[10px] font-bold block uppercase">Protocolo Anti-Fraude</span>
                    <p className="text-[10px] text-muted-foreground leading-tight">Método de registro que impede o 'double-spending' biológico através de travas on-chain.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="pt-6 text-sm space-y-4">
          <h4 className="font-bold flex items-center gap-2">
            <Cpu className="w-4 h-4 text-primary" />
            Metodologia Aplicada (Execução Prática):
          </h4>
          <div className="space-y-4">
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              Este é um <strong>trabalho aplicado e experimental</strong>. A metodologia segue o ciclo de desenvolvimento de software de alta segurança para sistemas críticos:
            </p>
            <div className="space-y-3">
              <div className="flex gap-3 items-start">
                <Badge variant="outline" className="mt-1 h-5 px-1 font-mono text-[10px]">FASE 1</Badge>
                <div>
                  <span className="text-[10px] font-bold block">Modelagem e Hashing (Python 3.10)</span>
                  <p className="text-[10px] text-muted-foreground">Uso de bibliotecas criptográficas para transformar sequenciamento de DNA em identificadores únicos SHA-256, garantindo privacidade biológica.</p>
                </div>
              </div>
              <div className="flex gap-3 items-start">
                <Badge variant="outline" className="mt-1 h-5 px-1 font-mono text-[10px]">FASE 2</Badge>
                <div>
                  <span className="text-[10px] font-bold block">Smart Contracts e Testnet (Solidity)</span>
                  <p className="text-[10px] text-muted-foreground">Implementação da lógica de negócio na rede Polygon (Amoy), utilizando Mercury.io como provedor de RPC para garantir estabilidade nos estados do Ledger.</p>
                </div>
              </div>
              <div className="flex gap-3 items-start">
                <Badge variant="outline" className="mt-1 h-5 px-1 font-mono text-[10px]">FASE 3</Badge>
                <div>
                  <span className="text-[10px] font-bold block">Monitoramento de Anomalias (React + Ethers.js)</span>
                  <p className="text-[10px] text-muted-foreground">Criação deste Centro de Operações de Segurança (SOC) para interceptar erros do contrato e visualizar a detecção de ataques em tempo real.</p>
                </div>
              </div>
            </div>
            
            <div className="pt-2 border-t border-primary/10">
              <span className="text-[10px] font-bold text-primary uppercase">Ferramental Técnico:</span>
              <div className="flex flex-wrap gap-2 mt-2">
                {['Python v3.10', 'Web3.py', 'React v18', 'TailwindCSS', 'Ethers v6', 'MetaMask', 'Polygon Amoy'].map(tool => (
                  <span key={tool} className="text-[9px] bg-muted px-2 py-0.5 rounded-full font-mono">{tool}</span>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="pt-6 text-sm space-y-4">
          <h4 className="font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-primary" />
            Validação dos Testes (Protocolo de Prova):
          </h4>
          <div className="space-y-4">
            <p className="text-[11px] text-muted-foreground">
              A eficácia do sistema é validada através de três camadas de verificação cruzada:
            </p>
            <div className="grid grid-cols-1 gap-3">
              <div className="p-3 bg-background/50 rounded-lg border border-primary/5 relative overflow-hidden">
                <div className="absolute right-0 top-0 h-full w-1 bg-green-500/20" />
                <span className="text-[10px] font-bold uppercase text-primary">1. Validação On-Chain (Revert)</span>
                <p className="text-[10px] text-muted-foreground mt-1">
                  O critério de sucesso é o recebimento do erro <code>VM Exception: revert</code> ao tentar registrar um DNA duplicado. Isso prova que a segurança não é apenas visual (frontend), mas imposta pelo protocolo da rede.
                </p>
              </div>
              <div className="p-3 bg-background/50 rounded-lg border border-primary/5 relative overflow-hidden">
                <div className="absolute right-0 top-0 h-full w-1 bg-blue-500/20" />
                <span className="text-[10px] font-bold uppercase text-primary">2. Integridade dos Logs do SOC</span>
                <p className="text-[10px] text-muted-foreground mt-1">
                  Comparação entre as tentativas de ataque via script Python e os alertas gerados no dashboard. A correlação de 100% entre ataques realizados e anomalias logadas valida a camada de monitoramento.
                </p>
              </div>
              <div className="p-3 bg-background/50 rounded-lg border border-primary/5 relative overflow-hidden">
                <div className="absolute right-0 top-0 h-full w-1 bg-purple-500/20" />
                <span className="text-[10px] font-bold uppercase text-primary">3. Auditoria de Terceiros (OKX/Scan)</span>
                <p className="text-[10px] text-muted-foreground mt-1">
                  Uso de exploradores de blocos externos para confirmar que, mesmo após tentativas de fraude, apenas registros íntegros (DNA Único) foram minerados na Blockchain.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="pt-6 text-sm space-y-4">
          <h4 className="font-bold flex items-center gap-2">
            <Shield className="w-4 h-4 text-primary" />
            Problemática de Pesquisa (Pergunta de Ouro):
          </h4>
          <p className="text-foreground font-medium leading-relaxed italic">
            "Como a utilização de DNA Fingerprinting como identificador único em uma arquitetura Blockchain pode garantir a imutabilidade e prevenir anomalias de duplicidade na tokenização de ativos biológicos?"
          </p>
          <div className="text-[10px] text-muted-foreground">
            * Esta pergunta é respondida tecnicamente através da implementação do Smart Contract que rejeita hashes pré-existentes.
          </div>
        </CardContent>
      </Card>

      <Card className="border-blue-500/20 bg-blue-500/5">
        <CardContent className="pt-6 text-sm space-y-4">
          <h4 className="font-bold flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-blue-400" />
            Sugestão de Texto para a Metodologia (TCC):
          </h4>
          <p className="text-muted-foreground text-[11px] leading-relaxed italic">
            "A validação da resiliência do sistema foi realizada através de testes de integração com a rede Polygon (Amoy Testnet). 
            A comprovação do funcionamento do SOC contra anomalias de duplicidade foi auditada via PolygonScan, onde se observou 
            a rejeição determinística de transações via Smart Contract (ERC-721) ao tentar registrar hashes de DNA previamente existentes. 
            A visualização pública dos ativos no OKX Marketplace serviu como prova de transparência e rastreabilidade para os produtores rurais."
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
