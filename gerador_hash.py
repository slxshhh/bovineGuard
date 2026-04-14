import hashlib
import re

class EmbryoIdentity:
    """
    Classe responsável por gerar a Identidade Única (PK) de um embrião bovino
    a partir de sua sequência de DNA Fingerprint.
    """
    
    def __init__(self, dna_sequence: str):
        self.dna_sequence = dna_sequence.upper().strip()
        self._validate_dna()
        self.hash_id = self._generate_sha256()

    def _validate_dna(self):
        """
        Valida se a sequência contém apenas as bases nitrogenadas A, T, C, G.
        Previne anomalias de entrada de dados e garante a integridade da origem.
        """
        if not self.dna_sequence:
            raise ValueError("Erro: Sequência de DNA não pode estar vazia.")
            
        # Regex para permitir apenas A, T, C, G
        pattern = re.compile(r'^[ATCG]+$')
        if not pattern.match(self.dna_sequence):
            invalid_chars = set(re.sub(r'[ATCG]', '', self.dna_sequence))
            raise ValueError(f"Anomalia de Entrada: Caracteres inválidos detectados: {invalid_chars}. "
                             f"Apenas A, T, C e G são permitidos.")

    def _generate_sha256(self) -> str:
        """
        Gera o Hash SHA-256 da sequência de DNA.
        Este hash atuará como a Chave Primária (PK) imutável no Ledger da Blockchain.
        """
        return hashlib.sha256(self.dna_sequence.encode('utf-8')).hexdigest()

    def __repr__(self):
        return f"EmbryoIdentity(Hash='{self.hash_id[:10]}...', DNA='{self.dna_sequence[:10]}...')"

# Exemplo de Uso e Validação do Problema de Pesquisa
if __name__ == "__main__":
    print("--- Sistema de Identificação de Embriões Bovinos (BovineChain) ---\n")
    
    # 3 Sequências de DNA diferentes para teste
    sequencias_teste = [
        "ATCGATCGATCGATCG",  # Embrião A
        "GCTAGCTAGCTAGCTA",  # Embrião B
        "AAAAATTTTTCCCCGG"   # Embrião C
    ]
    
    try:
        for i, seq in enumerate(sequencias_teste, 1):
            embryo = EmbryoIdentity(seq)
            print(f"Embrião {i}:")
            print(f"  DNA: {seq}")
            print(f"  PK (SHA-256): {embryo.hash_id}")
            print("-" * 50)
            
        # Teste de Validação de Erro (Input Validation)
        print("\nTestando Input Validation (Erro proposital):")
        invalid_seq = "ATCG_INVALID_123"
        embryo_error = EmbryoIdentity(invalid_seq)
        
    except ValueError as e:
        print(f"ALERTA DE SEGURANÇA: {e}")
