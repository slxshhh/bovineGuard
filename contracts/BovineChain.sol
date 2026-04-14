// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title BovineChain Guard
 * @author Engenheiro de Software / TCC Ciência da Computação
 * @notice Contrato para Tokenização de Embriões Bovinos com validação de DNA.
 * 
 * Problema de Pesquisa: Prevenir anomalias de duplicidade e autoridade.
 */
contract BovineChain is ERC721URIStorage, Ownable {
    
    // Mapeamento para garantir a Unicidade de Ativo (Prevenção de Duplicidade)
    // bytes32 armazena o Hash SHA-256 do DNA Fingerprint
    mapping(bytes32 => bool) private _registeredDNAs;

    // Eventos para auditoria (Anomalias podem ser monitoradas via logs de eventos)
    event EmbryoTokenized(uint256 indexed tokenId, bytes32 dnaHash, address owner);
    event DuplicityAttempted(bytes32 dnaHash, address indexed offender);

    constructor(address initialOwner) ERC721("BovineEmbryo", "BEMB") Ownable(initialOwner) {}

    /**
     * @dev Tokeniza um novo embrião.
     * @param to Endereço do proprietário do NFT.
     * @param dnaHash Hash SHA-256 gerado a partir do DNA Fingerprint (PK).
     * @param uri Link para os metadados (armazenados no IPFS/OpenSea).
     */
    function mintEmbryo(address to, bytes32 dnaHash, string memory uri) public onlyOwner {
        // 1. Validação de Duplicidade (Obrigatório para o TCC)
        // Se o hash já existe, a transação falha (REVERT)
        require(!_registeredDNAs[dnaHash], "BovineChain: DNA Fingerprint ja registrado no Ledger.");

        // 2. Registro do DNA no estado do contrato
        _registeredDNAs[dnaHash] = true;

        // 3. Geração do Token ID (usando o próprio hash para garantir vínculo 1:1)
        uint256 tokenId = uint256(dnaHash);

        // 4. Mint do NFT (ERC-721)
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, uri);

        emit EmbryoTokenized(tokenId, dnaHash, to);
    }

    /**
     * @dev Verifica se um DNA já foi tokenizado.
     */
    function isDNARegistered(bytes32 dnaHash) public view returns (bool) {
        return _registeredDNAs[dnaHash];
    }
}
