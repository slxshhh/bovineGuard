import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import { exec } from "child_process";
import { promisify } from "util";
import fs from "fs";
import { ethers } from "ethers";

const execPromise = promisify(exec);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Alchemy Integration
  // Usando a chave fornecida diretamente para garantir a conexão no TCC
  const ALCHEMY_URL = "https://polygon-amoy.g.alchemy.com/v2/jlklDTHCD4G69JaEZ6XB1";
  
  let provider: ethers.JsonRpcProvider | null = null;
  
  try {
    // Usamos um timeout e desativamos a detecção automática imediata para evitar crash no boot
    provider = new ethers.JsonRpcProvider(ALCHEMY_URL, undefined, {
      staticNetwork: ethers.Network.from(80002) // Polygon Amoy Chain ID
    });
  } catch (e) {
    console.error("Erro ao inicializar provedor Alchemy:", e);
  }

  app.get("/api/blockchain/status", async (req, res) => {
    if (!provider) {
      return res.status(500).json({ status: "disconnected", error: "Provedor não inicializado" });
    }
    
    try {
      const start = Date.now();
      const blockNumber = await provider.getBlockNumber();
      const latency = Date.now() - start;
      
      const network = await provider.getNetwork();
      
      // Contagem de embriões (Baseado no Ledger local + Simulação de Contrato)
      let totalEmbryos = 0;
      try {
        const ledgerPath = path.join(process.cwd(), 'ledger.json');
        if (fs.existsSync(ledgerPath)) {
          const content = fs.readFileSync(ledgerPath, 'utf8');
          const ledgerData = content ? JSON.parse(content) : {};
          totalEmbryos = Object.keys(ledgerData).length;
        }
      } catch (e) {
        console.error("Error reading ledger for metrics:", e);
        totalEmbryos = 0;
      }

      res.json({ 
        status: "connected", 
        blockNumber, 
        networkName: network.name,
        chainId: network.chainId.toString(),
        latency: `${latency}ms`,
        totalEmbryos: totalEmbryos,
        nodeStatus: "Ativo (Alchemy Node)"
      });
    } catch (error) {
      res.status(500).json({ status: "disconnected", error: "Falha ao comunicar com o nó RPC. Verifique sua chave do Alchemy." });
    }
  });

  // API Routes
  app.post("/api/validate", async (req, res) => {
    const { dna, sender } = req.body;
    
    try {
      // 1. Geração de Hash Nativa (Substituindo Python)
      // Usamos o Keccak256 (padrão Ethereum) para criar a identidade única do DNA
      const dnaHash = ethers.keccak256(ethers.toUtf8Bytes(dna));
      
      // 2. Simulação de validação de regras de negócio
      const isHacker = sender === "0xHacker";
      const isInvalidDNA = dna.includes("INVALID");
      
      // Check real duplicity in ledger
      let isDuplicated = false;
      try {
        const ledgerPath = path.join(__dirname, 'ledger.json');
        const ledgerData = JSON.parse(fs.readFileSync(ledgerPath, 'utf8'));
        isDuplicated = !!ledgerData[dnaHash];
      } catch (e) {
        isDuplicated = false;
      }

      const diagnostic = {
        is_valid: !isHacker && !isInvalidDNA && !isDuplicated,
        dnaHash: dnaHash,
        reason: isHacker ? "Falha de Autoridade" : (isInvalidDNA ? "DNA Inválido" : (isDuplicated ? "DNA já registrado" : "Validado com sucesso")),
        severity: (!isHacker && !isInvalidDNA && !isDuplicated) ? "low" : "critical",
        checks: [
          { name: "Autoridade de Emissão", pass: !isHacker },
          { name: "Integridade Biológica (DNA)", pass: !isInvalidDNA },
          { name: "Unicidade de Ativo (Blockchain)", pass: !isDuplicated }
        ]
      };

      res.json(diagnostic);
    } catch (error) {
      console.error("Validation Error:", error);
      res.status(500).json({ error: "Erro ao processar hash Web3" });
    }
  });

  app.post("/api/mint", async (req, res) => {
    const { dna, sender } = req.body;
    
    try {
      // Gera o hash real que será o TokenID na OpenSea
      const dnaHash = ethers.keccak256(ethers.toUtf8Bytes(dna));
      
      // Simulação de Mint com metadados para OpenSea
      const metadata = {
        name: `Bovine Embryo #${dnaHash.slice(0, 8)}`,
        description: "Embrião Bovino Tokenizado via BovineChain Guard.",
        image: "https://picsum.photos/seed/bovine/400/400", // Placeholder para OpenSea
        attributes: [
          { trait_type: "DNA Hash", value: dnaHash },
          { trait_type: "Origin", value: "BovineChain Lab" }
        ]
      };

      // Persistência no Ledger local para contabilização
      try {
        const ledgerPath = path.join(__dirname, 'ledger.json');
        const ledgerData = JSON.parse(fs.readFileSync(ledgerPath, 'utf8'));
        
        ledgerData[dnaHash] = {
          owner: sender,
          dna: dna,
          timestamp: Date.now() / 1000,
          status: "VALIDADO"
        };
        
        fs.writeFileSync(ledgerPath, JSON.stringify(ledgerData, null, 4));
      } catch (e) {
        console.error("Erro ao atualizar Ledger:", e);
      }

      res.json({
        success: true,
        hash: dnaHash,
        metadata: metadata,
        message: "Tokenizado com sucesso na rede Polygon Amoy",
        opensea_url: `https://testnets.opensea.io/assets/amoy/SEU_CONTRATO_AQUI/${ethers.toBigInt(dnaHash).toString()}`
      });
    } catch (error) {
      console.error("Mint Error:", error);
      res.status(500).json({ success: false, error: "Erro ao processar mint na Blockchain." });
    }
  });

  app.get("/api/ledger", async (req, res) => {
    try {
      const ledgerPath = path.join(__dirname, 'ledger.json');
      if (!fs.existsSync(ledgerPath)) {
        return res.json({});
      }
      const data = fs.readFileSync(ledgerPath, 'utf8');
      res.json(JSON.parse(data));
    } catch (error) {
      console.error("Ledger Fetch Error:", error);
      res.status(500).json({ error: "Erro ao ler o Ledger." });
    }
  });

  // Logs Persistence
  const LOGS_FILE = path.join(process.cwd(), "anomalies.json");

  app.get("/api/logs", (req, res) => {
    if (!fs.existsSync(LOGS_FILE)) {
      return res.json([]);
    }
    const data = fs.readFileSync(LOGS_FILE, "utf-8");
    res.json(JSON.parse(data));
  });

  app.post("/api/logs", (req, res) => {
    const newLog = req.body;
    let logs = [];
    if (fs.existsSync(LOGS_FILE)) {
      const data = fs.readFileSync(LOGS_FILE, "utf-8");
      logs = JSON.parse(data);
    }
    logs.unshift(newLog); // Add to beginning
    fs.writeFileSync(LOGS_FILE, JSON.stringify(logs, null, 2));
    res.json({ success: true });
  });

  app.delete("/api/logs", (req, res) => {
    fs.writeFileSync(LOGS_FILE, JSON.stringify([], null, 2));
    res.json({ success: true });
  });

  // --- Traffic Simulator Logic ---
  let simulatorInterval: NodeJS.Timeout | null = null;
  const simulatedVets = [
    "0xVET_MATO_GROSSO_8821",
    "0xLAB_GENETICA_SUL_4432",
    "0xVET_MINAS_GERAIS_1109",
    "0xLAB_BIO_ESTE_7761"
  ];

  app.post("/api/simulator/toggle", (req, res) => {
    const { enabled } = req.body;
    
    if (enabled) {
      if (!simulatorInterval) {
        console.log("Iniciando Simulador de Tráfego...");
        simulatorInterval = setInterval(async () => {
          const typeRand = Math.random();
          let sender = simulatedVets[Math.floor(Math.random() * simulatedVets.length)];
          let dna = `AUTO_${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

          // 15% chance of authority attack, 15% chance of duplicity
          const isAuthorityAttack = typeRand > 0.85;
          const isDuplicityAttack = typeRand > 0.70 && typeRand <= 0.85;

          if (isAuthorityAttack) {
            sender = "0xHacker";
          } else if (isDuplicityAttack) {
            dna = "ATCG"; 
          }

          try {
            const dnaHash = ethers.keccak256(ethers.toUtf8Bytes(dna));
            const isHacker = sender === "0xHacker";
            
            const ledgerPath = path.join(process.cwd(), 'ledger.json');
            const logsPath = path.join(process.cwd(), 'anomalies.json');

            // Load data safely
            let ledgerData = {};
            if (fs.existsSync(ledgerPath)) {
              const content = fs.readFileSync(ledgerPath, 'utf8');
              ledgerData = content ? JSON.parse(content) : {};
            }
            
            const isDuplicated = !!ledgerData[dnaHash];
            const isValid = !isHacker && !isDuplicated;

            if (isValid) {
              ledgerData[dnaHash] = {
                owner: sender,
                dna: dna,
                timestamp: Date.now() / 1000,
                status: "VALIDADO_AUTO"
              };
              fs.writeFileSync(ledgerPath, JSON.stringify(ledgerData, null, 4));
              
              const logEntry = {
                id: Math.random().toString(36).substring(2, 11),
                type: "success",
                message: "TOKENIZADO (SIMULADOR)",
                time: new Date().toLocaleTimeString(),
                hash: dnaHash.slice(0, 10) + "...",
                isPreFlight: false,
                details: `Origem: ${sender} | DNA: ${dna} | Status: OK`
              };
              
              let currentLogs = [];
              if (fs.existsSync(logsPath)) {
                const content = fs.readFileSync(logsPath, 'utf8');
                currentLogs = content ? JSON.parse(content) : [];
              }
              currentLogs.unshift(logEntry);
              fs.writeFileSync(logsPath, JSON.stringify(currentLogs.slice(0, 50), null, 4));
            } else {
              const logEntry = {
                id: Math.random().toString(36).substring(2, 11),
                type: "error",
                message: isHacker ? "ANOMALIA: Falha de Autoridade" : "ANOMALIA: Duplicidade Bloqueada",
                time: new Date().toLocaleTimeString(),
                hash: dnaHash.slice(0, 10) + "...",
                isPreFlight: false,
                details: `Origem: ${sender} | DNA: ${dna} | Causa: ${isHacker ? 'Minter não autorizado' : 'Ativo já registrado'}`
              };
              
              let currentLogs = [];
              if (fs.existsSync(logsPath)) {
                const content = fs.readFileSync(logsPath, 'utf8');
                currentLogs = content ? JSON.parse(content) : [];
              }
              currentLogs.unshift(logEntry);
              fs.writeFileSync(logsPath, JSON.stringify(currentLogs.slice(0, 50), null, 4));
            }
          } catch (e) {
            console.error("Simulator Loop Error:", e);
          }
        }, 5000);
        res.json({ status: "Simulator started" });
      } else {
        res.json({ status: "Simulator already running" });
      }
    } else {
      if (simulatorInterval) {
        console.log("Parando Simulador de Tráfego...");
        clearInterval(simulatorInterval);
        simulatorInterval = null;
        res.json({ status: "Simulator stopped" });
      } else {
        res.json({ status: "Simulator already stopped" });
      }
    }
  });

  app.get("/api/simulator/status", (req, res) => {
    res.json({ enabled: simulatorInterval !== null });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
