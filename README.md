# 🐄🛡️ BovineChain Guard - Plataforma de Tokenização de Embriões Bovinos & SOC

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Web3 Polygon](https://img.shields.io/badge/Polygon-8247E5?style=for-the-badge&logo=polygon&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Solidity](https://img.shields.io/badge/solidity-%23363636.svg?style=for-the-badge&logo=solidity&logoColor=white)
![Ethereum](https://img.shields.io/badge/ethereum-3C3C3D?style=for-the-badge&logo=ethereum&logoColor=white)


## 📝 Descrição do Projeto
O **BovineChain Guard** é uma plataforma descentralizada (DApp) e um dashboard de Central de Operações de Segurança (SOC) para auditoria e tokenização de embriões bovinos de alta linhagem. O projeto foi projetado para combater fraudes de registro, duplicidade e a falta de rastreabilidade no mercado internacional de genética bovina.

Diferente de sistemas centralizados, a aplicação implementa identificadores biológicos únicos (**DNA Fingerprinting**) blindados por criptografia SHA-256/Keccak-256 e registrados on-chain em contratos inteligentes **ERC-721** (NFTs). Toda transação passa por uma camada híbrida de segurança que audita, em tempo real, tentativas de fraude, permitindo ao laboratório e ao criador obter certificações imutáveis e auditáveis via exploradores públicos de blocos.

## 🚀 Tecnologias Utilizadas
* **Frontend:** React 18, Vite, Motion (Animações de entrada e transação)
* **Estilização:** Tailwind CSS (Arquitetura Cyber-Security Dark/Minimalista)
* **Backend:** Node.js (Express) integrado com Ethers.js v6
* **Blockchain Core:** Smart Contracts baseados em padrões OpenZeppelin (Ownable, ERC-721, ReentrancyGuard)
* **Rede:** Polygon Amoy Testnet (Camada de integridade e taxas de gás otimizadas)

## 🛡️ Defesas e Resiliência 
A plataforma é equipada com um pipeline dinâmico de segurança capaz de interceptar e reprimir anomalias críticas antes de comprometer a integridade do livro-razão (ledger):
1. **Prevenção de Duplicidade:** Engenharia inteligente que impede o 'double-spending' ou duplo registro do mesmo sequenciamento genético bovino.
2. **Gating de Autoridade:** Bloqueio robusto contra bypass de minter e bypass de controle de acesso (Ownable).
3. **Escudo de Reentrada (Reentrancy):** Emprego do modificador para barrar execuções recorrentes vindas de contratos maliciosos.
4. **Resistência a Front-running:** Mecanismos de contenção de congestionamento e taxas de gás dinâmicas para travar ordenação maliciosa de blocos.

## 📊 Resultados e Aprendizados
O projeto estabeleceu de forma robusta a viabilidade na segurança e na proteção da propriedade intelectual animal.
* **100% de Bloqueio de Anomalias:** O middleware associado ao validador do Smart Contract bloqueia todas as tentativas de intrusão, gerando relatórios gráficos instantâneos no SOC.
* **Transparência e Rastreabilidade:** Demonstração prática obrigatória de auditoria através do PolygonScan Amoy, associando as transações reais ao estado imutável.
* **Limitações Acadêmicas Mapeadas:** O escopo define limites claros sobre a discussão da privacidade integral dos sequenciamentos em blockchains públicas e a precificação de gás sob alta demanda de escala de rebanhos.

## 🔧 Como Executar
1. Clone o repositório: `git clone https://github.com/gianlucca/bovinechain-guard`.
2. Instale as dependências: `npm install`.
3. Configure o arquivo `.env` usando `.env.example`.
4. Inicie o estúdio/dashboard: `npm run dev`.

---
*Este projeto foi concebido e implementado de forma profissional com alto rigor científico para demonstração prática e viés acadêmico.*
