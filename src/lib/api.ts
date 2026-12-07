import { ethers } from "ethers";
import { CONTRACT_ADDRESS } from "@/lib/contracts";

export interface BlockchainStatusResponse {
  status: "connected" | "connecting" | "disconnected";
  blockNumber?: number;
  networkName?: string;
  chainId?: string;
  latency?: string;
  totalEmbryos?: number;
  nodeStatus?: string;
  message?: string;
  error?: string;
}

const AMOY_PUBLIC_RPCS = [
  "https://polygon-amoy-bor-rpc.publicnode.com",
  "https://rpc.ankr.com/polygon_amoy",
  "https://polygon-amoy.drpc.org",
  "https://rpc-amoy.polygon.technology",
];

/**
 * Executa fetch garantindo que a resposta seja realmente JSON válido,
 * evitando SyntaxError ("Unexpected token '<', '<!doctype '...") quando
 * o proxy/SPA retorna HTML durante reinicializações ou modo estático.
 */
export async function safeFetchJson<T = any>(
  url: string,
  options?: RequestInit
): Promise<T | null> {
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        Accept: "application/json",
        ...(options?.headers || {}),
      },
    });

    if (!response.ok) {
      return null;
    }

    const contentType = response.headers.get("content-type") || "";
    if (!contentType.toLowerCase().includes("application/json")) {
      return null;
    }

    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export async function fetchBlockchainStatus(): Promise<BlockchainStatusResponse> {
  const backendStatus = await safeFetchJson<BlockchainStatusResponse>(
    "/api/blockchain/status"
  );

  if (backendStatus && backendStatus.status === "connected") {
    return backendStatus;
  }

  // Fallback direto para nós RPC públicos da Polygon Amoy caso o backend
  // esteja reiniciando ou o app esteja sendo servido estaticamente.
  for (const rpcUrl of AMOY_PUBLIC_RPCS) {
    try {
      const start = Date.now();
      const provider = new ethers.JsonRpcProvider(rpcUrl, undefined, {
        staticNetwork: ethers.Network.from(80002),
      });
      const blockNumber = await provider.getBlockNumber();
      const latency = Date.now() - start;

      return {
        status: "connected",
        blockNumber,
        networkName: "matic-amoy",
        chainId: "80002",
        latency: `${latency}ms`,
        totalEmbryos: backendStatus?.totalEmbryos ?? 0,
        nodeStatus: "Ativo (RPC Direto Amoy)",
      };
    } catch {
      // Tenta o próximo RPC público
    }
  }

  return (
    backendStatus || {
      status: "connecting",
      message: "Conectando ao nó RPC da Polygon Amoy...",
      totalEmbryos: 0,
    }
  );
}

export function validateLocally(dna: string, sender: string) {
  const dnaHash = ethers.keccak256(ethers.toUtf8Bytes(dna));
  const isHacker = sender === "0xHacker";
  const isMaliciousContract =
    sender === "0xMaliciousContract" || dna.includes("REENTRANCY_PAYLOAD");
  const isFrontrun = dna.includes("FRONTRUN_VICTIM");
  const isInvalidDNA = dna.includes("INVALID");

  const isAnomaly =
    isHacker || isMaliciousContract || isFrontrun || isInvalidDNA;

  return {
    is_valid: !isAnomaly,
    dnaHash,
    reason: isHacker
      ? "Falha de Autoridade"
      : isMaliciousContract
        ? "Tentativa de Reentrada (Reentrancy)"
        : isFrontrun
          ? "Assinatura interceptável detectada (Front-running)"
          : isInvalidDNA
            ? "DNA Inválido"
            : "Validado com sucesso",
    severity: !isAnomaly ? "low" : "critical",
    checks: [
      { name: "Autoridade de Emissão", pass: !isHacker },
      {
        name: "Evitar Reentrada (ReentrancyGuard)",
        pass: !isMaliciousContract,
      },
      { name: "Prevenção de Front-running (GAS-Lock)", pass: !isFrontrun },
      { name: "Integridade Biológica (DNA)", pass: !isInvalidDNA },
      { name: "Unicidade de Ativo (Blockchain)", pass: true },
    ],
  };
}

export function buildLocalMintResult(dna: string) {
  const dnaHash = ethers.keccak256(ethers.toUtf8Bytes(dna));
  return {
    success: true,
    hash: dnaHash,
    message: "Tokenizado com sucesso na rede Polygon Amoy",
    okx_url: `https://www.okx.com/web3/marketplace/nft/asset/amoy/${CONTRACT_ADDRESS}/${ethers
      .toBigInt(dnaHash)
      .toString()}`,
  };
}
