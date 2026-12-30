/**
 * Génère un fichier CSV par entité à partir de src/data/seed.ts. Sortie dans ./csv/.
 *
 * Usage : npm run export-csv
 *
 * UTF-8 avec BOM, séparateur virgule, listes séparées par « ; ».
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as seed from '../src/data/seed';

const OUT_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'csv');
mkdirSync(OUT_DIR, { recursive: true });

function escape(v: unknown): string {
  if (v === null || v === undefined) return '';
  if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
  const s = Array.isArray(v) ? v.join(';') : String(v);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function writeCsv(name: string, rows: object[]) {
  const records = rows as Record<string, unknown>[];
  const columns = [...new Set(records.flatMap((r) => Object.keys(r)))]
    .filter((c) => c !== 'parties' && c !== 'pieces');
  const body = records.map((r) => columns.map((c) => escape(r[c])).join(',')).join('\n');
  writeFileSync(resolve(OUT_DIR, name), `\uFEFF${columns.join(',')}\n${body}\n`, 'utf8');
  console.log(`  ${name} (${rows.length})`);
}

writeCsv('utilisateurs.csv', seed.SEED_UTILISATEURS);
writeCsv('juridictions.csv', seed.SEED_JURIDICTIONS);
writeCsv('avocats.csv', seed.SEED_AVOCATS);
writeCsv('agents.csv', seed.SEED_AGENTS);
writeCsv('dossiers.csv', seed.SEED_DOSSIERS);
writeCsv('parties.csv', seed.SEED_DOSSIERS.flatMap((d) => d.parties.map((p) => ({ dossierId: d.id, ...p }))));
writeCsv('pieces.csv', seed.SEED_DOSSIERS.flatMap((d) => d.pieces.map((p) => ({ dossierId: d.id, ...p }))));
writeCsv('audiences.csv', seed.SEED_AUDIENCES);
writeCsv('deliberes.csv', seed.SEED_DELIBERES);
writeCsv('honoraires.csv', seed.SEED_HONORAIRES);
writeCsv('jurisprudence.csv', seed.SEED_JURISPRUDENCE);
writeCsv('alertes.csv', seed.SEED_ALERTES);
writeCsv('audit.csv', seed.SEED_AUDIT);
