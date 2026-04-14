# BovineChain Guard 🐄🛡️

**Blockchain como ferramenta de Tokenização de embriões bovinos: análise e detecção de falhas**

Este projeto é um protótipo funcional desenvolvido como parte de um Trabalho de Conclusão de Curso (TCC) em Ciência da Computação. O objetivo é demonstrar como a tecnologia Blockchain e o uso de DNA Fingerprinting podem prevenir anomalias de duplicidade, autoridade e origem no mercado de genética bovina.

## 🚀 Visão Geral

O **BovineChain Guard** é uma DApp (Decentralized Application) que permite a veterinários e laboratórios autorizados tokenizarem embriões bovinos como NFTs (ERC-721). Cada token é vinculado a um Hash SHA-256 único gerado a partir do DNA do embrião, garantindo que o mesmo ativo biológico não seja registrado duas vezes.

## 🛠️ Tecnologias Utilizadas

- **Frontend:** React.js, Tailwind CSS, Lucide Icons, Framer Motion.
- **Backend:** Node.js (Express) integrado com Ethers.js.
- **Blockchain:** Solidity (Smart Contracts), Polygon Amoy Testnet.
- **Infraestrutura:** Alchemy (RPC Node), MetaMask (Gestão de Identidade).
- **Segurança:** Algoritmo Keccak256 para hashing de DNA.

## 🛡️ Funcionalidades de Segurança (Foco do TCC)

1. **Prevenção de Duplicidade:** O Smart Contract verifica se o Hash do DNA já existe no Ledger antes de permitir um novo Mint.
2. **Validação de Autoridade:** Apenas endereços de carteiras (Wallets) autorizadas pelo administrador do contrato podem emitir novos tokens.
3. **SOC Dashboard:** Painel de monitoramento em tempo real que detecta e loga tentativas de ataques ou anomalias biológicas.

## 📋 Pré-requisitos

- Extensão [MetaMask](https://metamask.io/) instalada no navegador.
- Saldo em MATIC na rede de testes **Polygon Amoy**.
- Chave de API do [Alchemy](https://www.alchemy.com/).

## 🔧 Configuração

1. Clone o repositório.
2. Crie um arquivo `.env` baseado no `.env.example`.
3. Preencha as variáveis:
   - `VITE_ALCHEMY_RPC_URL`: Sua URL HTTPS do Alchemy.
   - `VITE_CONTRACT_ADDRESS`: O endereço do contrato após o deploy.
4. Instale as dependências: `npm install`.
5. Inicie o ambiente de desenvolvimento: `npm run dev`.

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

---
**Desenvolvido como prova de conceito para TCC de Ciência da Computação.**
