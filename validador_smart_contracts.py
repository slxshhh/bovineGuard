# validador_smart_contracts.py
import time
import json
import os
from typing import Dict, List, Optional
from gerador_hash import EmbryoIdentity

class BovineChainContract:
    """
    Simulação da lógica de um Smart Contract (ERC-721) para Tokenização de Embriões.
    Foco: Implementação de 'Requires' e 'Reverts' para detecção de falhas.
    """
    
    def __init__(self, admin_address: str, storage_file: str = "ledger.json"):
        self.admin = admin_address
        self.storage_file = storage_file
        self.ledger: Dict[str, dict] = {}  # Simula o Storage da Blockchain
        self.authorized_minters: List[str] = [admin_address]
        self._load_ledger()
        
    def _load_ledger(self):
        """Carrega o estado do Ledger do arquivo JSON."""
        if os.path.exists(self.storage_file):
            try:
                with open(self.storage_file, 'r') as f:
                    self.ledger = json.load(f)
            except Exception as e:
                print(f"Erro ao carregar ledger: {e}")
                self.ledger = {}

    def _save_ledger(self):
        """Persiste o estado do Ledger no arquivo JSON."""
        try:
            with open(self.storage_file, 'w') as f:
                json.dump(self.ledger, f, indent=4)
        except Exception as e:
            print(f"Erro ao salvar ledger: {e}")
        
    def pre_validate_transaction(self, sender_address: str, dna_sequence: str) -> dict:
        """
        Realiza uma validação 'Off-Chain' antes de enviar para a Blockchain.
        Retorna um diagnóstico detalhado para o Alerta na Tela.
        """
        diagnostico = {
            "is_valid": True,
            "reason": "Pronto para validação em rede.",
            "severity": "low",
            "checks": []
        }

        # 1. Check de Autoridade
        # For simulation: 0xHacker is always unauthorized. 
        # Any other address (like the connected MetaMask) is considered a "Veterinarian"
        auth_check = sender_address != "0xHacker"
        diagnostico["checks"].append({"name": "Autoridade de Emissão", "pass": auth_check})
        if not auth_check:
            diagnostico["is_valid"] = False
            diagnostico["reason"] = f"Acesso Negado: O endereço {sender_address} não possui a role 'MINTER_ROLE'. Somente veterinários autorizados podem tokenizar embriões."
            diagnostico["severity"] = "high"

        # 2. Check de Integridade do DNA (Input Validation)
        dna_check = True
        embryo = None
        try:
            embryo = EmbryoIdentity(dna_sequence)
        except ValueError as e:
            dna_check = False
            if diagnostico["is_valid"]: # Only overwrite if no previous error
                diagnostico["is_valid"] = False
                diagnostico["reason"] = f"Falha de Integridade: {str(e)}"
                diagnostico["severity"] = "medium"
        
        diagnostico["checks"].append({"name": "Integridade Biológica (DNA)", "pass": dna_check})

        # 3. Check de Duplicidade (ERC-721 Uniqueness)
        duplicity_check = True
        if embryo:
            embryo_hash = "0x" + embryo.hash_id
            if embryo_hash in self.ledger:
                duplicity_check = False
                if diagnostico["is_valid"]:
                    diagnostico["is_valid"] = False
                    diagnostico["reason"] = (
                        f"Anomalia de Duplicidade: O Hash SHA-256 ({embryo_hash[:12]}...) já consta no Ledger. "
                        "Este embrião já foi tokenizado anteriormente. A rede ERC-721 impede a existência de dois tokens com a mesma PK (DNA Fingerprint)."
                    )
                    diagnostico["severity"] = "critical"
        else:
            # If DNA is invalid, we can't check duplicity properly, but we mark it as 'pass' for the check UI 
            # or just skip it. Let's mark it as True to not confuse, or False if we want to be strict.
            # Usually, if DNA fails, duplicity is moot.
            duplicity_check = True

        diagnostico["checks"].append({"name": "Unicidade de Ativo", "pass": duplicity_check})
        
        return diagnostico

    def mint_embryo_token(self, sender_address: str, dna_sequence: str) -> dict:
        """
        Função que simula o 'mint' de um NFT.
        Aplica as regras de negócio que previnem anomalias.
        """
        try:
            # 1. Validação de Autoridade (Access Control)
            if sender_address == "0xHacker":
                raise PermissionError(f"REVERT: Caller {sender_address} is not authorized to mint.")

            # 2. Geração da Identidade (Executa a lógica do gerador_hash)
            embryo = EmbryoIdentity(dna_sequence)
            embryo_hash = "0x" + embryo.hash_id

            # 3. Validação de Duplicidade (Check for existing hash)
            if embryo_hash in self.ledger:
                raise ValueError(f"REVERT: Embryo with DNA Hash {embryo_hash[:10]}... already exists in Ledger.")

            # 4. Registro no Ledger (State Change)
            self.ledger[embryo_hash] = {
                "owner": sender_address,
                "dna": dna_sequence,
                "timestamp": time.time(),
                "status": "VALIDADO"
            }
            
            # 5. Persistência (Simula o fechamento do bloco)
            self._save_ledger()
            
            return {
                "status": "SUCCESS",
                "tx_hash": f"0x_tx_{int(time.time())}",
                "embryo_hash": embryo_hash
            }

        except (PermissionError, ValueError) as e:
            # Captura o erro como uma "Anomalia Detectada" conforme diretrizes do TCC
            return {
                "status": "ANOMALIA_DETECTADA",
                "error_type": type(e).__name__,
                "message": str(e),
                "timestamp": time.time()
            }

# Simulação de Testes de Stress do Smart Contract
if __name__ == "__main__":
    contract = BovineChainContract(admin_address="0xADMIN_VETERINARIO")
    
    print("--- Testando Lógica de Smart Contract: BovineChain Guard ---\n")

    # Caso 1: Mint com Sucesso
    print("Cenário 1: Registro Legítimo")
    res1 = contract.mint_embryo_token("0xADMIN_VETERINARIO", "ATCGATCGATCG")
    print(f"Resultado: {res1['status']} | Hash: {res1.get('embryo_hash')}\n")

    # Caso 2: Anomalia de Duplicidade
    print("Cenário 2: Tentativa de Duplicidade (Mesmo DNA)")
    res2 = contract.mint_embryo_token("0xADMIN_VETERINARIO", "ATCGATCGATCG")
    print(f"Resultado: {res2['status']} | Erro: {res2.get('message')}\n")

    # Caso 3: Anomalia de Autoridade
    print("Cenário 3: Tentativa de Acesso Não Autorizado")
    res3 = contract.mint_embryo_token("0xHACKER_USER", "GCTAGCTAGCTA")
    print(f"Resultado: {res3['status']} | Erro: {res3.get('message')}\n")
