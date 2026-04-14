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
      const blockNumber = await provider.getBlockNumber();
      const network = await provider.getNetwork();
      res.json({ 
        status: "connected", 
        blockNumber, 
        networkName: network.name,
        chainId: network.chainId.toString()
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
      const isDuplicated = dna === "ATCG"; // Mock de duplicidade para teste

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
      const pythonScript = `
import json
from validador_smart_contracts import BovineChainContract

contract = BovineChainContract(admin_address="0xAdmin")
print(json.dumps(contract.ledger))
`;
      const { stdout } = await execPromise(`python3 -c '${pythonScript}'`);
      res.json(JSON.parse(stdout));
    } catch (error) {
      res.status(500).json({ error: String(error) });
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
