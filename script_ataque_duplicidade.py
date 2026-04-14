# script_ataque_duplicidade.py
from validador_smart_contracts import BovineChainContract
import json

def executar_simulacao_ataque():
    # Inicializa o contrato com um administrador legítimo
    contract = BovineChainContract(admin_address="0xVETERINARIO_CHEFE")
    logs_anomalias = []

    print("🚀 Iniciando Simulação de Ataque de Duplicidade e Integridade...\n")

    # 1. Registro Legítimo (O "Alvo")
    dna_original = "ATCGATCGATCG"
    print(f"[*] Passo 1: Registrando embrião legítimo (DNA: {dna_original})")
    res1 = contract.mint_embryo_token("0xVETERINARIO_CHEFE", dna_original)
    print(f"    Status: {res1['status']}\n")

    # 2. ATAQUE: Tentativa de Duplicidade (Reuso de DNA)
    print(f"[!] ATAQUE 1: Tentativa de Duplicidade (Mesmo DNA)")
    res2 = contract.mint_embryo_token("0xVETERINARIO_CHEFE", dna_original)
    if res2['status'] == "ANOMALIA_DETECTADA":
        print(f"    ✅ SUCESSO NA DETECÇÃO: {res2['message']}")
        logs_anomalias.append(res2)
    else:
        print("    ❌ FALHA: O sistema permitiu a duplicidade!")

    # 3. ATAQUE: Injeção de Dados Inválidos (DNA Corrompido)
    dna_corrompido = "ATCG_HACK_123"
    print(f"\n[!] ATAQUE 2: Tentativa de Injeção de DNA Inválido ({dna_corrompido})")
    res3 = contract.mint_embryo_token("0xVETERINARIO_CHEFE", dna_corrompido)
    if res3['status'] == "ANOMALIA_DETECTADA":
        print(f"    ✅ SUCESSO NA DETECÇÃO: {res3['message']}")
        logs_anomalias.append(res3)
    
    # Salva os logs para análise posterior (simulando persistência)
    with open("logs_ataque.json", "w") as f:
        json.dump(logs_anomalias, f, indent=4)
    
    print(f"\n--- Simulação concluída. {len(logs_anomalias)} anomalias capturadas e logadas. ---")

if __name__ == "__main__":
    executar_simulacao_ataque()
