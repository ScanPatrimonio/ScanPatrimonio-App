
import Dexie, { type Table } from 'dexie';
import type { Asset, ImageData, User } from '@/types';

// Define interfaces for our specific lookup tables
export interface Organograma {
  id?: number;
  nome: string;
  nomeNormalized: string;
}

export interface Localizacao {
  id?: number;
  nome: string;
  nomeNormalized: string;
}

// Subclass Dexie to define our database schema
class ScanPatrimonioDB extends Dexie {
  patrimonios!: Table<Asset, string>; // Key is string (id)
  organogramas!: Table<Organograma, number>;
  localizacoes!: Table<Localizacao, number>;
  imagens!: Table<ImageData, string>; // Key is string (id)
  users!: Table<User, number>; // Key is number (id)

  constructor() {
    super('ScanPatrimonioDB_v3'); // DB name
    this.version(2).stores({ // Increased version for schema change
      patrimonios: 'id, patrimonio, descricao, localizacao, organograma, updatedAt',
      organogramas: '++id, &nomeNormalized', // Unique index on normalized name
      localizacoes: '++id, &nomeNormalized', // Unique index on normalized name
      imagens: 'id', // Primary key is the asset id
      users: '&id' // Primary key is a number, should be unique.
    });
    // For version 1, we must redefine it to allow Dexie to upgrade from it
     this.version(1).stores({
      patrimonios: 'id, patrimonio, descricao, localizacao, organograma, updatedAt',
      organogramas: '++id, &nomeNormalized', // Unique index on normalized name
      localizacoes: '++id, &nomeNormalized', // Unique index on normalized name
      imagens: 'id' // Primary key is the asset id
    });
  }
}

const db = new ScanPatrimonioDB();

// --- Normalization Helper ---
const normalizeString = (str: string): string => {
  if (!str) return "";
  return str.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
};

// --- Logic to check for and perform a database reset ---
const MIGRATION_KEY = 'dexie_migration_done_v3';
const RESET_FLAG_KEY = 'perform_db_reset';

export async function performFullReset() {
  console.log("Starting full database reset...");
  try {
    // Fecha todas as conexões primeiro
    db.close();
    
    // Aguarda um ciclo de evento para garantir que todas as conexões foram fechadas
    await new Promise(resolve => setTimeout(resolve, 100));
    
    await db.delete();
    console.log("Database successfully deleted.");
    
    // Limpa todos os storages
    localStorage.clear();
    sessionStorage.clear();
    
  } catch (error) {
    console.error("Failed to delete database:", error);
    throw error; // Propaga o erro para tratamento superior
  }
}

// --- Migration Logic ---
export async function runMigration() {
  if (typeof window === 'undefined' || window.localStorage.getItem(MIGRATION_KEY) === 'true') {
    return;
  }

  console.log("Iniciando migração de LocalStorage para IndexedDB...");

  try {
    const ASSETS_STORAGE_KEY = 'scanpatrimonio-assets';
    const storedAssets = window.localStorage.getItem(ASSETS_STORAGE_KEY);
    
    if (storedAssets) {
      const assets: Asset[] = JSON.parse(storedAssets);
      const organogramas = new Set<string>();
      const localizacoes = new Set<string>();

      assets.forEach(asset => {
        if (asset.organograma) organogramas.add(asset.organograma);
        if (asset.localizacao) localizacoes.add(asset.localizacao);
      });

      // Bulk add to Dexie, which handles deduplication on unique indexes
      await db.transaction('rw', db.organogramas, db.localizacoes, db.patrimonios, async () => {
        
        await db.organogramas.bulkPut(
          Array.from(organogramas).map(nome => ({ nome, nomeNormalized: normalizeString(nome) }))
        ).catch(Dexie.BulkError, (e) => console.warn("Alguns organogramas já existiam, o que é esperado.", e.failures.length));

        await db.localizacoes.bulkPut(
          Array.from(localizacoes).map(nome => ({ nome, nomeNormalized: normalizeString(nome) }))
        ).catch(Dexie.BulkError, (e) => console.warn("Algumas localizações já existiam, o que é esperado.", e.failures.length));
        
        // Ensure every asset has an ID before putting it into the DB
        const assetsWithIds = assets.map(a => ({ ...a, id: a.id || `migrated-${Math.random()}` }));
        await db.patrimonios.bulkPut(assetsWithIds);
      });

      console.log(`Migração de ${assets.length} patrimônios concluída com sucesso.`);
    }

    // Seed initial data only if stores are completely empty after potential migration
    await seedInitialData();

    window.localStorage.setItem(MIGRATION_KEY, 'true');
    console.log("Flag de migração definida. A migração não será executada novamente.");
    // Optional: remove old localStorage data after successful migration
    // window.localStorage.removeItem(ASSETS_STORAGE_KEY);

  } catch (error) {
    console.error("Falha na migração de dados:", error);
  }
}

// --- Seeding Logic ---
async function seedInitialData() {
  await db.transaction('rw', db.organogramas, db.localizacoes, async () => {
    const orgCount = await db.organogramas.count();
    if (orgCount === 0) {
      console.log("Seeding initial organogramas...");
      const initialOrganogramas = ["DIRETORIA", "FINANCEIRO", "RECURSOS HUMANOS", "TI", "OPERAÇÕES"];
      await db.organogramas.bulkAdd(
        initialOrganogramas.map(nome => ({ nome, nomeNormalized: normalizeString(nome) }))
      );
    }
    const locCount = await db.localizacoes.count();
    if (locCount === 0) {
      console.log("Seeding initial localizacoes...");
      const initialLocalizacoes = ["SEDE - ANDAR 1", "SEDE - ANDAR 2", "ALMOXARIFADO", "FILIAL-SP", "FILIAL-RJ"];
      await db.localizacoes.bulkAdd(
        initialLocalizacoes.map(nome => ({ nome, nomeNormalized: normalizeString(nome) }))
      );
    }
  });
}

export { db, normalizeString };
