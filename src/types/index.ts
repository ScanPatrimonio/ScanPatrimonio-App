

export interface Asset {
  id: string; // UUID ou ID do Firestore. Para itens locais, pode ser `local-${timestamp}`
  patrimonio: string;
  descricao: string;
  localizacao: string;
  organograma: string;
  condicao: string;
  situacao: string;
  hasPhoto?: boolean;
  observacaoDescricao?: string;
  observacaoOrganograma?: string;
  observacaoLocalizacao?: string;
  observacaoCondicao?: string;
  plaquetaVerificada?: 'Sim' | 'Não';
  isVerified?: boolean;
  dataAquisicao?: string;
  valorLiquido?: number;
  isTemporary?: boolean;
  updatedAt?: Date; // Para controle de sincronização
  isSynced?: boolean; // Para controle de sincronização
  lastModifiedBy?: string;
}

export interface ImageData {
  id: string; // Corresponde ao `id` do Asset
  fotoUrl?: string; // base64 ou URL da imagem processada
  fotoOriginalUrl?: string; // base64 da imagem original
}

export interface User {
    id: number; // Simple ID, e.g., 1, since there's only one user
    name: string;
    password?: string; // Storing password locally. NOT FOR PRODUCTION in a web context.
}
