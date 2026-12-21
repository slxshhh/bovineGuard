 <p align="right">
    <a href="./README.md">🇺🇸 English</a> | <strong>🇧🇷 Português</strong>
  </p>

# 🐄🛡️ BovineChain Guard — Plataforma de Tokenização de Embriões Bovinos & SOC

![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript_5.8-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite_6-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Web3 Polygon](https://img.shields.io/badge/Polygon_Amoy-8247E5?style=for-the-badge&logo=polygon&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Solidity](https://img.shields.io/badge/Solidity_0.8.20-363636?style=for-the-badge&logo=solidity&logoColor=white)

## 📝 Descrição do Projeto

O **BovineChain Guard** é uma plataforma descentralizada (DApp) integrada a um dashboard de **Central de Operações de Segurança (SOC)** para auditoria, detecção de anomalias e tokenização de embriões bovinos de alta linhagem. Desenvolvido como projeto de TCC em Ciência da Computação, o sistema combate fraudes de registro, clonagem/duplicidade de certificados e falhas de rastreabilidade no mercado de genética bovina.

Cada embrião recebe um identificador biológico único (**DNA Fingerprinting**) convertido em hash criptográfico (`Keccak-256` na camada Web3 / `SHA-256` nos protótipos de pesquisa em Python) e vinculado 1:1 a um token **ERC-721** (`BovineEmbryo - BEMB`) na rede **Polygon Amoy Testnet**. As operações passam por uma arquitetura de defesa em duas camadas — **Middleware Pré-Voo (SOC)** e **Smart Contract On-Chain** — garantindo auditoria em tempo real e comprovação pública via **PolygonScan Amoy** e **OKX Web3 NFT Marketplace**.

---

## 🚀 Tecnologias Utilizadas

* **Frontend:** React 19, TypeScript 5.8, Vite 6, Motion (`motion`), Lucide Icons, Base UI / Shadcn UI
* **Estilização:** Tailwind CSS v4 (Tema Dark/Light Cyber-Security com modais via React Portal)
* **Backend & API:** Node.js + Express (`tsx server.ts`), Ethers.js v6 (`^6.16.0`), persistência local em JSON (`ledger.json` e `anomalies.json`) e simulador automatizado de tráfego
* **Blockchain & Smart Contract:** Solidity `^0.8.20` com **OpenZeppelin Contracts v5** (`ERC721URIStorage`, `Ownable`), tratando erros customizados (`OwnableUnauthorizedAccount` / `0x118cdaa7`)
* **Web3 Multi-Wallet:** Integração simultânea com **MetaMask** e **OKX Wallet** com troca forçada de contas via `wallet_requestPermissions`
* **Rede:** **Polygon Amoy Testnet** (`Chain ID: 80002`, moeda nativa `POL`) com fallback automático entre múltiplos nós RPC públicos
* **Protótipos de Pesquisa (Python):** Scripts de validação de DNA (`SHA-256`) e simulação de vetores de ataque na raiz do repositório

---

## 🔗 Contrato Inteligente & Rede (Polygon Amoy)

* **Rede:** Polygon Amoy Testnet (`Chain ID: 80002` / `0x13882`)
* **Endereço do Contrato (`BovineChain.sol`):** `0xE8Ad09a5120d1968E027cEE70F029876A9035920`
* **Padrão do Token:** `ERC-721` (`BovineEmbryo` / `BEMB`) — `tokenId = uint256(dnaHash)`
* **Explorador Oficial:** [PolygonScan Amoy](https://amoy.polygonscan.com/address/0xE8Ad09a5120d1968E027cEE70F029876A9035920)
* **RPCs Configurados (com Fallback Automático):**
  * `https://polygon-amoy-bor-rpc.publicnode.com`
  * `https://rpc.ankr.com/polygon_amoy`
  * `https://polygon-amoy.drpc.org`
  * `https://rpc-amoy.polygon.technology`

---

## 🛡️ Arquitetura de Defesas & Funcionalidades do SOC

### 1. Pipeline Híbrido de Segurança (Pré-Voo + On-Chain)
1. **Prevenção de Duplicidade (`_registeredDNAs`):** Mapeamento `mapping(bytes32 => bool)` no contrato `BovineChain.sol` associado à checagem pré-voo no `/api/validate` que bloqueia qualquer tentativa de registrar o mesmo `dnaHash` mais de uma vez.
2. **Controle de Autoridade (`onlyOwner` / OpenZeppelin v5):** Apenas a carteira proprietária/autorizada pode executar `mintEmbryo`. Tentativas feitas por carteiras secundárias disparam o erro customizado `OwnableUnauthorizedAccount` (`0x118cdaa7`), capturado e exibido pelo SOC como **`✅ DEFESA ATIVA (BLOCKCHAIN)`**.
3. **Validação de Integridade Biológica:** Bloqueio de sequências inválidas/corrompidas antes do envio à rede.
4. **Proteção Proativa contra Reentrancy e Front-running:** Detecção de payloads maliciosos no middleware do SOC e configuração controlada de taxas EIP-1559 (`maxPriorityFeePerGas` ≥ 25–30 Gwei, `maxFeePerGas` ajustado e fallback explícito de `gasLimit: 320000`) para evitar falhas de `estimateGas` e otimizar o uso de `POL` de teste.

### 2. Gerenciador Multi-Carteira (MetaMask & OKX Wallet)
* **Modal Dedicado (`WalletManager`):** Permite escolher explicitamente entre **MetaMask** e **OKX Wallet** sem conflitos entre extensões injetadas (`window.ethereum.providers` / `window.okxwallet`).
* **Troca Real de Contas para Demonstração:** Ao clicar em trocar carteira/conta, o sistema invoca `wallet_requestPermissions` para abrir o pop-up nativo da extensão, facilitando demonstrar ao vivo um mint bem-sucedido com a carteira **Owner (MetaMask)** seguido de um bloqueio on-chain (*"Not owner / Minter only"*) com uma conta secundária (**OKX** ou outra conta MetaMask).
* **Verificação On-Chain de Permissão:** Badge em tempo real no painel indicando `MODO ADMINISTRADOR (DONO)` ou `NOT OWNER / MINTER ONLY` diretamente a partir de `contract.owner()`.
* **Atalhos de Faucet Integrados:** Acesso rápido dentro do modal às torneiras gratuitas de `POL` da Polygon Amoy (Polygon Oficial, Alchemy, Chainlink e QuickNode).

### 3. Módulos do Dashboard
* **SOC Dashboard:** Simulação manual de cenários (`Legítimo`, `DNA Inválido`, `Autoridade`, `Duplicidade`, `Reentrancy`, `Front-run`), simulador contínuo de tráfego (`Simular TCC`), métricas em tempo real e feed de logs imutáveis com links diretos para **PolygonScan** e **OKX NFT**.
* **Ledger de Ativos:** Consulta e busca de todos os embriões tokenizados por hash, DNA ou endereço do proprietário.
* **Centro de Anomalias:** Classificação e contagem de incidentes por vetor de ataque.
* **Manual do Auditor SOC:** Guia passo a passo para validação científica e apresentação da banca do TCC.

---

## 📁 Estrutura do Repositório

```text
├── contracts/
│   └── BovineChain.sol            # Smart Contract ERC-721 + Ownable (OpenZeppelin v5)
├── src/
│   ├── components/
│   │   ├── layout/                # Estrutura visual e cabeçalho do SOC
│   │   ├── views/                 # LedgerView, AnomaliesView e SecurityGuide
│   │   ├── ui/                    # Componentes base de interface
│   │   └── WalletManager.tsx      # Modal multi-carteira (MetaMask/OKX) + Faucets Amoy
│   ├── context/
│   │   └── AnomalyContext.tsx     # Estado global Web3, provedores e persistência de logs
│   ├── lib/
│   │   └── contracts.ts           # Endereço e ABI atualizada do contrato BovineChain
│   └── App.tsx                    # Dashboard principal, pipeline de validação e tx on-chain
├── server.ts                      # Servidor Express + rotas /api/* + Simulador TCC + Vite SSR/Dev
├── gerador_hash.py                # Protótipo Python: validação ATGC e geração SHA-256
├── validador_smart_contracts.py   # Protótipo Python: simulação de regras do contrato
├── script_ataque_autoridade.py    # Script Python de teste de ataque de autoridade
├── script_ataque_duplicidade.py   # Script Python de teste de ataque de duplicidade
├── ledger.json                    # Persistência local dos ativos registrados
├── anomalies.json                 # Histórico persistido de logs e anomalias do SOC
└── .env.example                   # Exemplo de variáveis de ambiente (VITE_CONTRACT_ADDRESS)
```

---

## 🔧 Como Executar Localmente

### Pré-requisitos
* **Node.js 18+** (ou superior) e `npm`
* Extensão **MetaMask** e/ou **OKX Wallet** configurada na rede **Polygon Amoy Testnet** (Chain ID `80002`) com saldo de `POL` de teste (disponível gratuitamente via os Faucets integrados no modal da carteira)

### Passos
1. Clone o repositório:
   ```bash
   git clone [https://github.com/slxshhh/bovineGuard](https://github.com/slxshhh/bovineGuard)
   cd bovinechain-guard
   ```
2. Instale as dependências:
   ```bash
   npm install
   ```
3. Configure as variáveis de ambiente a partir do exemplo:
   ```bash
   cp .env.example .env
   ```
   *(Por padrão, `.env.example` já aponta `VITE_CONTRACT_ADDRESS` para o contrato implantado na Polygon Amoy: `0xE8Ad09a5120d1968E027cEE70F029876A9035920`).*
4. Inicie o servidor de desenvolvimento (Express + Vite na porta `3000`):
   ```bash
   npm run dev
   ```
5. Acesse no navegador: `http://localhost:3000`

### Scripts Disponíveis
* `npm run dev` — Inicia o backend Express + frontend Vite em modo desenvolvimento (`tsx server.ts`)
* `npm run build` — Gera o bundle de produção do frontend (`vite build`)
* `npm run lint` — Verifica a tipagem TypeScript (`tsc --noEmit`)
* `npm run start` — Executa o servidor em produção (`node server.ts`)

---

## 📊 Resultados e Limitações Mapeadas (Contexto Acadêmico)

* **Bloqueio Efetivo de Anomalias:** As tentativas de duplicidade (`_registeredDNAs`) e acesso não autorizado (`onlyOwner`) são barradas tanto no pré-voo do SOC quanto on-chain pela EVM, com registro auditável no PolygonScan Amoy.
* **Resiliência de Rede Testnet:** O uso de múltiplos provedores RPC públicos e fallback de `estimateGas` contorna oscilações comuns em redes de teste como a Amoy.
* **Limitações Documentadas:** O escopo acadêmico destaca a visibilidade pública dos metadados/hashes on-chain (exigindo hashing prévio para não expor sequências genéticas brutas), a dependência de taxas de gás (`POL`) em escala massiva de rebanhos e a simulação em nível de middleware para vetores como *reentrancy* e *front-running*.

---
*Este projeto foi concebido e implementado com rigor técnico e científico para demonstração prática em Trabalho de Conclusão de Curso (TCC).*
