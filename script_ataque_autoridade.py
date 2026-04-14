# script_ataque_autoridade.py
from validador_smart_contracts import BovineChainContract
import json
import time

def executar_ataque_autoridade():
    contract = BovineChainContract(admin_address="0xVETERINARIO_CHEFE")
    logs_anomalias = []

    print("🚀 Iniciando Simulação de Ataque de Autoridade (Acesso Não Autorizado)...\n")

    # Endereço de um atacante (não está na lista authorized_minters)
    hacker_address = "0xHACKER_MALICIOSO_99"
    dna_alvo = "GCTAGCTAGCTA"

    print(f"[!] ATAQUE: Usuário não autorizado tentando realizar MINT")
    print(f"    Origem: {hacker_address}")
    
    res = contract.mint_embryo_token(hacker_address, dna_alvo)
    
    if res['status'] == "ANOMALIA_DETECTADA" and res['error_type'] == "PermissionError":
        print(f"    ✅ BLOQUEIO DE SEGURANÇA: {res['message']}")
        logs_anomalias.append(res)
    else:
        print("    ❌ FALHA CRÍTICA: O Smart Contract permitiu mint por usuário não autorizado!")

    # Exporta log de ataque
    with open("logs_autoridade.json", "w") as f:
        json.dump(logs_anomalias, f, indent=4)

if __name__ == "__main__":
    executar_ataque_autoridade()
