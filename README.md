<p align="right">
  <strong>🇺🇸 English</strong> | <a href="./README.pt-br.md">🇧🇷 Português</a>
</p>

# 🐄🛡️ BovineChain Guard — Bovine Embryo Tokenization Platform & SOC

![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript_5.8-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite_6-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Web3 Polygon](https://img.shields.io/badge/Polygon_Amoy-8247E5?style=for-the-badge&logo=polygon&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Solidity](https://img.shields.io/badge/Solidity_0.8.20-363636?style=for-the-badge&logo=solidity&logoColor=white)

## 📝 Project Description

**BovineChain Guard** is a decentralized application (DApp) integrated with a **Security Operations Center (SOC)** dashboard for auditing, anomaly detection, and tokenization of high-lineage bovine embryos. Developed as an Undergraduate Thesis (B.Sc. in Computer Science), the system mitigates registration fraud, certificate cloning/duplication, and traceability gaps in the bovine genetics market.

Each embryo receives a unique biological identifier (**DNA Fingerprinting**) converted into a cryptographic hash (`Keccak-256` at the Web3 layer / `SHA-256` in the Python research prototypes) and bound 1:1 to an **ERC-721** token (`BovineEmbryo - BEMB`) on the **Polygon Amoy Testnet**. All operations pass through a two-layer defense architecture—**Pre-Flight Middleware (SOC)** and **On-Chain Smart Contract**—ensuring real-time auditing and public verification via **PolygonScan Amoy** and the **OKX Web3 NFT Marketplace**.

---

## 🚀 Tech Stack

* **Frontend:** React 19, TypeScript 5.8, Vite 6, Motion (`motion`), Lucide Icons, Base UI / Shadcn UI
* **Styling:** Tailwind CSS v4 (Cybersecurity Dark/Light theme with modals rendered via React Portal)
* **Backend & API:** Node.js + Express (`tsx server.ts`), Ethers.js v6 (`^6.16.0`), local JSON persistence (`ledger.json` and `anomalies.json`), and an automated traffic simulator
* **Blockchain & Smart Contract:** Solidity `^0.8.20` with **OpenZeppelin Contracts v5** (`ERC721URIStorage`, `Ownable`), handling custom errors (`OwnableUnauthorizedAccount` / `0x118cdaa7`)
* **Multi-Wallet Web3:** Simultaneous integration with **MetaMask** and **OKX Wallet**, supporting forced account switching via `wallet_requestPermissions`
* **Network:** **Polygon Amoy Testnet** (`Chain ID: 80002`, native token `POL`) with automatic fallback across multiple public RPC nodes
* **Research Prototypes (Python):** DNA validation scripts (`SHA-256`) and attack-vector simulations located at the repository root

---

## 🔗 Smart Contract & Network (Polygon Amoy)

* **Network:** Polygon Amoy Testnet (`Chain ID: 80002` / `0x13882`)
* **Contract Address (`BovineChain.sol`):** `0xE8Ad09a5120d1968E027cEE70F029876A9035920`
* **Token Standard:** `ERC-721` (`BovineEmbryo` / `BEMB`) — `tokenId = uint256(dnaHash)`
* **Official Block Explorer:** [PolygonScan Amoy](https://amoy.polygonscan.com/address/0xE8Ad09a5120d1968E027cEE70F029876A9035920)
* **Configured RPC Endpoints (with Automatic Fallback):**
  * `https://polygon-amoy-bor-rpc.publicnode.com`
  * `https://rpc.ankr.com/polygon_amoy`
  * `https://polygon-amoy.drpc.org`
  * `https://rpc-amoy.polygon.technology`

---

## 🛡️ Defense Architecture & SOC Features

### 1. Hybrid Security Pipeline (Pre-Flight + On-Chain)
1. **Duplication Prevention (`_registeredDNAs`):** A `mapping(bytes32 => bool)` inside `BovineChain.sol`, paired with pre-flight validation at `/api/validate`, blocks any attempt to register the same `dnaHash` more than once.
2. **Authority Control (`onlyOwner` / OpenZeppelin v5):** Only the owner/authorized wallet can execute `mintEmbryo`. Attempts made from secondary wallets trigger the custom error `OwnableUnauthorizedAccount` (`0x118cdaa7`), which is captured and displayed by the SOC as **`✅ ACTIVE DEFENSE (BLOCKCHAIN)`**.
3. **Biological Integrity Validation:** Rejects invalid or corrupted DNA sequences before submission to the blockchain network.
4. **Proactive Reentrancy & Front-Running Protection:** Detects malicious payloads in the SOC middleware and enforces controlled EIP-1559 fee parameters (`maxPriorityFeePerGas` ≥ 25–30 Gwei, tuned `maxFeePerGas`, and an explicit fallback of `gasLimit: 320000`) to prevent `estimateGas` failures and optimize testnet `POL` usage.

### 2. Multi-Wallet Manager (MetaMask & OKX Wallet)
* **Dedicated Modal (`WalletManager`):** Allows explicit selection between **MetaMask** and **OKX Wallet** without conflicts between injected browser providers (`window.ethereum.providers` / `window.okxwallet`).
* **Live Account Switching for Demonstrations:** Clicking switch wallet/account invokes `wallet_requestPermissions` to open the extension's native prompt, making it straightforward to demonstrate a valid mint using the **Owner wallet (MetaMask)** immediately followed by an on-chain rejection (*"Not owner / Minter only"*) from a secondary account (**OKX** or another MetaMask account).
* **On-Chain Permission Verification:** Real-time dashboard badge displaying `ADMIN MODE (OWNER)` or `NOT OWNER / MINTER ONLY` queried directly from `contract.owner()`.
* **Built-In Faucet Shortcuts:** Quick access inside the modal to free Polygon Amoy `POL` faucets (Official Polygon, Alchemy, Chainlink, and QuickNode).

### 3. Dashboard Modules
* **SOC Dashboard:** Manual scenario simulation (`Legitimate`, `Invalid DNA`, `Authority`, `Duplication`, `Reentrancy`, `Front-run`), continuous traffic simulator (`Simulate Thesis`), real-time metrics, and an immutable log feed with direct links to **PolygonScan** and **OKX NFT**.
* **Asset Ledger:** Query and search all tokenized embryos by hash, DNA sequence, or owner address.
* **Anomaly Center:** Classification and breakdown of security incidents by attack vector.
* **SOC Auditor Manual:** Step-by-step guide for scientific validation and live thesis defense presentations.

---

## 📁 Repository Structure

```text
├── contracts/
│   └── BovineChain.sol            # ERC-721 + Ownable Smart Contract (OpenZeppelin v5)
├── src/
│   ├── components/
│   │   ├── layout/                # SOC layout structure and header
│   │   ├── views/                 # LedgerView, AnomaliesView, and SecurityGuide
│   │   ├── ui/                    # Base UI components
│   │   └── WalletManager.tsx      # Multi-wallet modal (MetaMask/OKX) + Amoy Faucets
│   ├── context/
│   │   └── AnomalyContext.tsx     # Global Web3 state, providers, and log persistence
│   ├── lib/
│   │   └── contracts.ts           # BovineChain contract address and updated ABI
│   └── App.tsx                    # Main dashboard, validation pipeline, and on-chain tx
├── server.ts                      # Express server + /api/* routes + Thesis Simulator + Vite SSR/Dev
├── gerador_hash.py                # Python prototype: ATGC validation and SHA-256 hashing
├── validador_smart_contracts.py   # Python prototype: smart contract rule simulation
├── script_ataque_autoridade.py    # Python script for authority attack testing
├── script_ataque_duplicidade.py   # Python script for duplication attack testing
├── ledger.json                    # Local persistence for registered assets
├── anomalies.json                 # Persisted SOC logs and anomaly history
└── .env.example                   # Sample environment variables (VITE_CONTRACT_ADDRESS)
