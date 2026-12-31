/**
 * Données de démonstration — entièrement fictives.
 * Toute ressemblance avec des personnes, sociétés ou affaires réelles est fortuite.
 * Les dates sont calculées par rapport au jour courant pour que la démo reste vivante.
 */
import type {
  Agent, Audience, Avocat, Alerte, Delibere, Dossier, Honoraire,
  Juridiction, JurisprudenceEntry, JournalAuditEntry, Utilisateur,
} from '../models';

/** Date ISO (AAAA-MM-JJ) à `offset` jours d'aujourd'hui. */
function day(offset: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + offset);
  return d.toISOString().slice(0, 10);
}
const at = (offset: number, time: string) => `${day(offset)}T${time}:00Z`;
const year = (offset: number) => day(offset).slice(0, 4);
const ref = (offset: number, n: number) => `LEX-${year(offset)}-${String(n).padStart(5, '0')}`;

export const SEED_UTILISATEURS: Utilisateur[] = [
  { id: 'u-admin', login: 'admin', nomAffichage: 'Alex Morel', email: 'alex.morel@example.com',
    role: 'ADMIN', isActive: true, sourceAuth: 'LOCAL', derniereConnexion: at(0, '08:12') },
  { id: 'u-sup', login: 'supervisor', nomAffichage: 'Camille Laurent', email: 'camille.laurent@example.com',
    role: 'SUPERVISEUR', isActive: true, sourceAuth: 'AD', derniereConnexion: at(-1, '17:40') },
  { id: 'u-jur', login: 'jurist', nomAffichage: 'Samuel Girard', email: 'samuel.girard@example.com',
    role: 'JURISTE', isActive: true, sourceAuth: 'AD', derniereConnexion: at(-1, '09:05') },
  { id: 'u-lect', login: 'reader', nomAffichage: 'Nadia Petit', email: 'nadia.petit@example.com',
    role: 'LECTEUR', isActive: true, sourceAuth: 'AD' },
  { id: 'u-ext', login: 'counsel', nomAffichage: 'Julien Mercier', email: 'julien.mercier@example.com',
    role: 'AVOCAT_EXTERNE', isActive: false, sourceAuth: 'LOCAL' },
];

const court = (
  id: string, libelle: string, typeJuridiction: Juridiction['typeJuridiction'],
  niveau: Juridiction['niveau'], ville: string,
): Juridiction => ({ id, libelle, typeJuridiction, niveau, ville, pays: 'CM', isActive: true });

export const SEED_JURIDICTIONS: Juridiction[] = [
  court('jur-tpi-yde', 'TPI de Yaoundé Centre Administratif', 'TRIBUNAL_PREMIERE_INSTANCE', 'PREMIER_DEGRE', 'Yaoundé'),
  court('jur-tc-dla', 'Tribunal de Commerce de Douala', 'TRIBUNAL_COMMERCE', 'PREMIER_DEGRE', 'Douala'),
  court('jur-ca-yde', "Cour d'Appel de Yaoundé", 'COUR_APPEL', 'APPEL', 'Yaoundé'),
  court('jur-ca-dla', "Cour d'Appel du Littoral", 'COUR_APPEL', 'APPEL', 'Douala'),
  court('jur-cs-yde', 'Cour Suprême du Cameroun', 'COUR_SUPREME', 'CASSATION', 'Yaoundé'),
  court('jur-cph-yde', "Conseil de Prud'hommes de Yaoundé", 'CONSEIL_PRUD_HOMMES', 'PREMIER_DEGRE', 'Yaoundé'),
];

const lawyer = (
  n: number, prenom: string, nom: string, cabinet: string, ville: string,
  specialites: string[], dossiersActifs: number, seuilDossiersMax: number, taux: number, honoraires: number,
): Avocat => ({
  id: `av-00${n}`, nom, prenom, cabinet, ville, specialites, dossiersActifs, seuilDossiersMax, taux, honoraires,
  numeroBarreau: `DEMO-${String(n).padStart(4, '0')}`, barreau: 'Cameroun',
  telephone: `+237 600 00 01 0${n}`, email: `${prenom.toLowerCase()}.${nom.toLowerCase()}@example.com`,
  isActive: true, dateDebutCollaboration: day(-365 * n),
});

export const SEED_AVOCATS: Avocat[] = [
  lawyer(1, 'Julien', 'MERCIER', 'Cabinet Mercier & Associés', 'Douala', ['DROIT_BANCAIRE', 'COMMERCIAL'], 8, 25, 78, 42_000_000),
  lawyer(2, 'Sophie', 'DELMAS', 'SCP Delmas', 'Yaoundé', ['SOCIAL', 'PRUD_HOMMES'], 6, 20, 71, 19_500_000),
  lawyer(3, 'Marc', 'AUBERT', 'Aubert Conseil', 'Douala', ['CIVIL', 'IMMOBILIER'], 17, 15, 64, 27_300_000),
  lawyer(4, 'Inès', 'ROCHE', 'Roche Legal', 'Yaoundé', ['PENAL'], 4, 18, 83, 11_750_000),
];

const agent = (
  n: number, prenom: string, nom: string, poste: string,
  dossiers: number, audiences: number, taux: number,
): Agent => ({
  id: `ag-00${n}`, matricule: `LEX-10${String(n).padStart(2, '0')}`, nom, prenom, poste, fonction: poste,
  direction: 'JUR', telephone: `+237 600 00 02 0${n}`,
  email: `${prenom.toLowerCase()}.${nom.toLowerCase()}@example.com`.normalize('NFD').replace(/[\u0300-\u036f]/g, ''),
  dossiers, audiences, taux, isActive: true, datePriseFonction: day(-400 * n),
});

export const SEED_AGENTS: Agent[] = [
  agent(1, 'Samuel', 'GIRARD', 'Juriste senior', 12, 18, 82),
  agent(2, 'Camille', 'LAURENT', 'Juriste contentieux', 9, 14, 75),
  agent(3, 'Lucas', 'BERNARD', 'Juriste', 6, 9, 68),
];

type Case = Omit<Dossier, 'reference' | 'juridiction' | 'ville' | 'agent' | 'avocat' | 'devise' | 'parties' | 'pieces'>
  & { seq: number; adverse?: [string, string?]; docs?: [string, Dossier['pieces'][number]['typeDocument']][] };

function dossier({ seq, adverse, docs = [], ...c }: Case): Dossier {
  const j = SEED_JURIDICTIONS.find((x) => x.id === c.juridictionId)!;
  const ag = SEED_AGENTS.find((x) => x.id === c.agentId)!;
  const av = SEED_AVOCATS.find((x) => x.id === c.avocatId)!;
  const [nomRaisonSociale, prenom] = adverse ?? [];
  return {
    ...c,
    reference: ref(Math.round((Date.parse(c.dateOuverture) - Date.now()) / 86_400_000), seq),
    juridiction: j.libelle, ville: j.ville, devise: 'XAF',
    agent: `${ag.prenom} ${ag.nom}`, avocat: `${av.prenom} ${av.nom}`,
    parties: nomRaisonSociale
      ? [{ typePartie: prenom ? 'PERSONNE_PHYSIQUE' : 'PERSONNE_MORALE', nomRaisonSociale, prenom,
           qualiteDansDossier: c.typeAction === 'DEMANDEUR' ? 'PARTIE_ADVERSE' : 'DEMANDEUR' }]
      : [],
    pieces: docs.map(([libelle, typeDocument], i) => ({
      id: `${c.id}-p${i + 1}`, libelle, typeDocument, fichierNom: `${c.id}-piece-${i + 1}.pdf`,
      tailleOctets: 240_000 + i * 317_000, estConfidentiel: i > 1,
    })),
    createdAt: `${c.dateOuverture}T09:30:00Z`,
  };
}

export const SEED_DOSSIERS: Dossier[] = [
  dossier({ id: 'd-001', seq: 231, intitule: 'Meridian c/ Atlas Négoce — Recouvrement crédit garanti',
    nature: 'COMMERCIALE', sousNature: "Inexécution d'obligations contractuelles", typeAction: 'DEMANDEUR',
    juridictionId: 'jur-tc-dla', agentId: 'ag-001', avocatId: 'av-001', montantEnJeu: 425_000_000,
    statut: 'EN_COURS', dateOuverture: day(-260), prochaineEcheance: day(1), progress: 55, risque: 'ELEVE',
    resumeFaits: 'Défaut de remboursement sur une ouverture de crédit revolving. Garantie hypothécaire sur des entrepôts.',
    adverse: ['ATLAS NEGOCE SARL'],
    docs: [['Mise en demeure', 'CORRESPONDANCE'], ['Assignation', 'ASSIGNATION'], ['Conclusions en demande', 'CONCLUSIONS']] }),
  dossier({ id: 'd-002', seq: 198, intitule: 'Meridian c/ Claire Dumont — Saisie immobilière',
    nature: 'CIVILE', sousNature: 'Exécution forcée', typeAction: 'DEMANDEUR',
    juridictionId: 'jur-tpi-yde', agentId: 'ag-002', avocatId: 'av-003', montantEnJeu: 78_500_000,
    statut: 'DELIBERE', dateOuverture: day(-400), prochaineEcheance: day(4), progress: 80, risque: 'MOYEN',
    adverse: ['DUMONT', 'Claire'], docs: [['Commandement de payer', 'ACTE_HUISSIER']] }),
  dossier({ id: 'd-003', seq: 12, intitule: 'Hugo Lambert c/ Meridian — Contestation de prélèvement',
    nature: 'CIVILE', sousNature: 'Action en restitution', typeAction: 'DEFENSEUR',
    juridictionId: 'jur-tpi-yde', agentId: 'ag-001', avocatId: 'av-001', montantEnJeu: 12_400_000,
    statut: 'OUVERT', dateOuverture: day(-120), prochaineEcheance: day(3), progress: 15, risque: 'FAIBLE',
    adverse: ['LAMBERT', 'Hugo'], docs: [['Requête introductive', 'REQUETE']] }),
  dossier({ id: 'd-004', seq: 472, intitule: 'Élodie Faure c/ Meridian — Licenciement abusif',
    nature: 'SOCIALE', sousNature: 'Indemnités', typeAction: 'DEFENSEUR',
    juridictionId: 'jur-cph-yde', agentId: 'ag-002', avocatId: 'av-002', montantEnJeu: 18_750_000,
    statut: 'CLOTURE', dateOuverture: day(-540), dateCloture: day(-45), prochaineEcheance: day(-45),
    progress: 100, risque: 'MOYEN', adverse: ['FAURE', 'Élodie'], docs: [['Jugement', 'JUGEMENT']] }),
  dossier({ id: 'd-005', seq: 21, intitule: 'Meridian c/ Paul Renard — Compte débiteur',
    nature: 'COMMERCIALE', sousNature: 'Recouvrement amiable échoué', typeAction: 'DEMANDEUR',
    juridictionId: 'jur-tc-dla', agentId: 'ag-001', avocatId: 'av-001', montantEnJeu: 4_580_000,
    statut: 'OUVERT', dateOuverture: day(-90), prochaineEcheance: day(7), progress: 25, risque: 'FAIBLE',
    adverse: ['RENARD', 'Paul'] }),
  dossier({ id: 'd-006', seq: 37, intitule: 'Ministère public c/ X — Faux en écritures de commerce',
    nature: 'PENALE', sousNature: 'Faux et usage de faux', typeAction: 'DEMANDEUR',
    juridictionId: 'jur-tpi-yde', agentId: 'ag-003', avocatId: 'av-004', montantEnJeu: 56_200_000,
    statut: 'EN_COURS', dateOuverture: day(-75), prochaineEcheance: day(12), progress: 35, risque: 'ELEVE',
    docs: [['Plainte avec constitution de partie civile', 'REQUETE']] }),
  dossier({ id: 'd-007', seq: 305, intitule: 'Orion Logistics c/ Meridian — Rupture de ligne de crédit',
    nature: 'ARBITRALE', sousNature: 'Responsabilité contractuelle', typeAction: 'DEFENSEUR',
    juridictionId: 'jur-ca-dla', agentId: 'ag-002', avocatId: 'av-003', montantEnJeu: 210_000_000,
    statut: 'EN_COURS', dateOuverture: day(-300), prochaineEcheance: day(18), progress: 60, risque: 'ELEVE',
    adverse: ['ORION LOGISTICS SA'], docs: [['Convention de crédit', 'AUTRE'], ['Mémoire en réponse', 'CONCLUSIONS']] }),
  dossier({ id: 'd-008', seq: 318, intitule: 'Meridian c/ Coopérative Horizon — Résiliation de bail',
    nature: 'COMMERCIALE', sousNature: 'Bail commercial', typeAction: 'DEMANDEUR',
    juridictionId: 'jur-tc-dla', agentId: 'ag-003', avocatId: 'av-003', montantEnJeu: 33_900_000,
    statut: 'EN_COURS', dateOuverture: day(-210), prochaineEcheance: day(26), progress: 45, risque: 'MOYEN',
    adverse: ['COOPERATIVE HORIZON'] }),
  dossier({ id: 'd-009', seq: 144, intitule: 'Thomas Leroy c/ Meridian — Rappel de salaires',
    nature: 'SOCIALE', sousNature: 'Salaires et primes', typeAction: 'DEFENSEUR',
    juridictionId: 'jur-cph-yde', agentId: 'ag-002', avocatId: 'av-002', montantEnJeu: 7_850_000,
    statut: 'DELIBERE', dateOuverture: day(-330), prochaineEcheance: day(-2), progress: 85, risque: 'FAIBLE',
    adverse: ['LEROY', 'Thomas'] }),
  dossier({ id: 'd-010', seq: 87, intitule: 'Meridian c/ Nova BTP — Exécution de garantie',
    nature: 'COMMERCIALE', sousNature: 'Garantie à première demande', typeAction: 'DEMANDEUR',
    juridictionId: 'jur-ca-yde', agentId: 'ag-001', avocatId: 'av-001', montantEnJeu: 142_000_000,
    statut: 'DELIBERE', dateOuverture: day(-500), prochaineEcheance: day(9), progress: 90, risque: 'MOYEN',
    adverse: ['NOVA BTP SARL'], docs: [['Acte de garantie', 'AUTRE']] }),
  dossier({ id: 'd-011', seq: 52, intitule: 'Sarah Colin c/ Meridian — Opposition à saisie-attribution',
    nature: 'CIVILE', sousNature: "Voies d'exécution", typeAction: 'DEFENSEUR',
    juridictionId: 'jur-tpi-yde', agentId: 'ag-003', avocatId: 'av-003', montantEnJeu: 3_200_000,
    statut: 'OUVERT', dateOuverture: day(-40), prochaineEcheance: day(33), progress: 10, risque: 'FAIBLE',
    adverse: ['COLIN', 'Sarah'] }),
  dossier({ id: 'd-012', seq: 9, intitule: 'Meridian c/ Delta Agro — Cession de créance contestée',
    nature: 'COMMERCIALE', sousNature: 'Cession de créance', typeAction: 'DEMANDEUR',
    juridictionId: 'jur-cs-yde', agentId: 'ag-001', avocatId: 'av-001', montantEnJeu: 96_400_000,
    statut: 'ARCHIVE', dateOuverture: day(-900), dateCloture: day(-200), dateArchivage: day(-150),
    prochaineEcheance: day(-200), progress: 100, risque: 'MOYEN', adverse: ['DELTA AGRO SA'] }),
];

const hearing = (
  id: string, dossierId: string, offset: number, heure: string, typeAudience: Audience['typeAudience'],
  statut: Audience['statut'], objet: string, extra: Partial<Audience> = {},
): Audience => {
  const d = SEED_DOSSIERS.find((x) => x.id === dossierId)!;
  return {
    id, dossierId, date: day(offset), heure, typeAudience, statut, objet,
    juridiction: d.juridiction, agent: d.agent, rappelEnvoye: offset < 0,
    numeroRole: `R-${year(offset)}-${1000 + Number(id.slice(2)) * 37}`, ...extra,
  };
};

export const SEED_AUDIENCES: Audience[] = [
  hearing('a-001', 'd-001', 1, '09:00', 'PLAIDOIRIE', 'PLANIFIEE', 'Plaidoiries au fond', { salleAudience: 'Salle B12' }),
  hearing('a-002', 'd-002', -20, '10:30', 'FOND', 'EN_ATTENTE_DELIBERE', 'Saisie immobilière — clôture des débats', { issueAudience: 'MIS_EN_DELIBERE' }),
  hearing('a-003', 'd-003', 3, '14:00', 'MISE_EN_ETAT', 'PLANIFIEE', 'Communication des pièces'),
  hearing('a-004', 'd-005', 7, '09:30', 'FOND', 'PLANIFIEE', 'Compte débiteur — première audience'),
  hearing('a-005', 'd-006', 12, '11:00', 'AUTRE', 'PLANIFIEE', 'Audition des témoins', { salleAudience: 'Salle 3' }),
  hearing('a-006', 'd-007', 18, '08:30', 'PLAIDOIRIE', 'PLANIFIEE', 'Plaidoiries sur la responsabilité'),
  hearing('a-007', 'd-008', 26, '10:00', 'CONCILIATION', 'PLANIFIEE', 'Tentative de conciliation'),
  hearing('a-008', 'd-009', -30, '09:00', 'FOND', 'EN_ATTENTE_DELIBERE', 'Débats au fond', { issueAudience: 'MIS_EN_DELIBERE' }),
  hearing('a-009', 'd-010', -15, '15:00', 'PLAIDOIRIE', 'EN_ATTENTE_DELIBERE', 'Plaidoiries en appel', { issueAudience: 'MIS_EN_DELIBERE' }),
  hearing('a-010', 'd-011', 33, '09:00', 'REFERE', 'PLANIFIEE', 'Référé — mainlevée de saisie'),
  hearing('a-011', 'd-001', -35, '09:00', 'MISE_EN_ETAT', 'TENUE', 'Échange des conclusions', { compteRendu: 'Renvoi pour plaidoiries.', issueAudience: 'RENVOYE' }),
  hearing('a-012', 'd-007', -8, '08:30', 'MISE_EN_ETAT', 'REPORTEE', 'Dépôt du mémoire', { dateRenvoi: day(18) }),
  hearing('a-013', 'd-006', 2, '10:30', 'MISE_EN_ETAT', 'PLANIFIEE', 'Dépôt du rapport d\'expertise'),
  hearing('a-014', 'd-007', 5, '09:00', 'REFERE', 'PLANIFIEE', 'Référé provision'),
  hearing('a-015', 'd-009', 6, '14:30', 'CONCILIATION', 'PLANIFIEE', 'Conciliation sur les rappels de salaires'),
  hearing('a-016', 'd-010', 9, '11:30', 'PLAIDOIRIE', 'PLANIFIEE', 'Plaidoiries complémentaires'),
];

export const SEED_DELIBERES: Delibere[] = [
  { id: 'de-001', dossierId: 'd-002', audienceOrigineId: 'a-002', dateDelibere: day(4), statut: 'EN_ATTENTE',
    voiesRecours: ['APPEL', 'POURVOI_CASSATION'], recoursExerce: false, grosseLevee: false },
  { id: 'de-002', dossierId: 'd-004', dateDelibere: day(-45), dateDelibereEffectif: day(-45), statut: 'RENDU',
    resultat: 'FAVORABLE', dispositif: 'Demande rejetée. La société est confirmée dans ses droits.',
    decision: 'Demande rejetée.', voiesRecours: ['APPEL'], dateLimiteRecours: day(-15),
    recoursExerce: false, grosseLevee: true, dateLeveeGrosse: day(-10) },
  { id: 'de-003', dossierId: 'd-009', audienceOrigineId: 'a-008', dateDelibere: day(-2), statut: 'EN_ATTENTE',
    voiesRecours: ['APPEL'], recoursExerce: false, grosseLevee: false },
  { id: 'de-004', dossierId: 'd-010', audienceOrigineId: 'a-009', dateDelibere: day(9), statut: 'EN_ATTENTE',
    voiesRecours: ['POURVOI_CASSATION'], recoursExerce: false, grosseLevee: false },
  { id: 'de-005', dossierId: 'd-001', dateDelibere: day(-25), dateDelibereEffectif: day(-25), statut: 'RENDU',
    resultat: 'PARTIEL', dispositif: 'Exception d\'incompétence rejetée.', decision: 'Exception rejetée.',
    voiesRecours: ['APPEL'], dateLimiteRecours: day(5), recoursExerce: false, grosseLevee: false },
  { id: 'de-006', dossierId: 'd-012', dateDelibere: day(-200), dateDelibereEffectif: day(-200), statut: 'RENDU',
    resultat: 'DEFAVORABLE', dispositif: 'Pourvoi rejeté.', decision: 'Pourvoi rejeté.',
    voiesRecours: ['AUCUNE'], recoursExerce: false, grosseLevee: true, dateLeveeGrosse: day(-180) },
];

const fee = (
  n: number, dossierId: string, typeFrais: Honoraire['typeFrais'], montantFacture: number,
  montantPaye: number, statutPaiement: Honoraire['statutPaiement'], offset: number,
): Honoraire => {
  const d = SEED_DOSSIERS.find((x) => x.id === dossierId)!;
  return {
    id: `h-00${n}`, dossierId, avocatId: d.avocatId!, typeFrais, montantFacture, montantPaye, statutPaiement,
    referenceFacture: `FAC-${year(offset)}-${String(n).padStart(3, '0')}`, dateFacture: day(offset),
    ...(statutPaiement === 'PAYE' ? { datePaiement: day(offset + 15) } : {}),
  };
};

export const SEED_HONORAIRES: Honoraire[] = [
  fee(1, 'd-001', 'HONORAIRES', 4_500_000, 2_500_000, 'PARTIEL', -60),
  fee(2, 'd-002', 'HONORAIRES', 2_800_000, 2_800_000, 'PAYE', -80),
  fee(3, 'd-007', 'FRAIS_EXPERTISE', 1_650_000, 0, 'EN_ATTENTE', -12),
  fee(4, 'd-006', 'FRAIS_DE_CONSIGNATION', 500_000, 500_000, 'PAYE', -70),
  fee(5, 'd-010', 'HONORAIRES', 6_200_000, 0, 'VALIDE', -25),
  fee(6, 'd-008', 'FRAIS_HUISSIER', 185_000, 185_000, 'PAYE', -100),
  fee(7, 'd-009', 'HONORAIRES', 950_000, 0, 'EN_ATTENTE', -40),
];

const caseLaw = (
  n: number, juridiction: string, matiere: JurisprudenceEntry['matiere'],
  titre: string, resume: string, motsCles: string[], offset: number,
): JurisprudenceEntry => ({
  id: `jp-00${n}`, reference: `DEMO-${year(offset)}-${100 + n * 17}`, date: day(offset),
  juridiction, matiere, titre, resume, motsCles, isPubliable: true,
});

export const SEED_JURISPRUDENCE: JurisprudenceEntry[] = [
  caseLaw(1, 'Cour Suprême du Cameroun', 'COMMERCIALE', "Inopposabilité d'une cession de créance non notifiée",
    "Exemple fictif : une cession de créance non notifiée au débiteur cédé lui est inopposable.", ['cession', 'créance', 'notification'], -420),
  caseLaw(2, "Cour d'Appel du Littoral", 'COMMERCIALE', 'Rupture abusive de concours',
    "Exemple fictif : la rupture d'une ligne de crédit sans préavis engage la responsabilité du prêteur.", ['crédit', 'préavis'], -300),
  caseLaw(3, "Cour d'Appel de Yaoundé", 'SOCIALE', 'Charge de la preuve du motif de licenciement',
    "Exemple fictif : il appartient à l'employeur d'établir la réalité du motif invoqué.", ['licenciement', 'preuve'], -210),
  caseLaw(4, 'Cour Suprême du Cameroun', 'CIVILE', 'Régularité du commandement de saisie',
    "Exemple fictif : l'omission d'une mention obligatoire entraîne la nullité du commandement.", ['saisie', 'nullité'], -130),
];

export const SEED_ALERTES: Alerte[] = [
  { id: 1, typeAlerte: 'RAPPEL_AUDIENCE', severity: 'high', title: 'Audience demain : Meridian c/ Atlas Négoce',
    dossier: SEED_DOSSIERS[0].reference, dossierId: 'd-001', audienceId: 'a-001',
    message: 'Plaidoiries au fond — Salle B12', desc: 'Plaidoiries au fond — Salle B12',
    due: day(1), canaux: ['EMAIL', 'NOTIFICATION_PUSH'], statut: 'EN_ATTENTE', nbTentatives: 0 },
];

const log = (
  id: number, user: Utilisateur, action: JournalAuditEntry['action'],
  entiteCible: string, idEntiteCible: string, offset: number, time: string,
): JournalAuditEntry => ({
  id, utilisateurId: user.id, utilisateurLogin: user.login, action, entiteCible, idEntiteCible,
  timestamp: at(offset, time), ipAdresse: `192.0.2.${10 + id}`,
});
const [admin, supervisor, jurist] = SEED_UTILISATEURS;

export const SEED_AUDIT: JournalAuditEntry[] = [
  log(1, admin, 'LOGIN', 'SESSION', 'sess-001', -6, '08:12'),
  log(2, jurist, 'CREATE', 'DOSSIER_JUDICIAIRE', 'd-011', -5, '09:48'),
  log(3, jurist, 'UPDATE', 'AUDIENCE', 'a-012', -4, '11:20'),
  log(4, supervisor, 'EXPORT', 'RAPPORT', 'provisions', -3, '15:02'),
  log(5, supervisor, 'UPDATE', 'HONORAIRE', 'h-005', -2, '10:15'),
  log(6, admin, 'UPDATE', 'UTILISATEUR', 'u-ext', -1, '16:40'),
  log(7, admin, 'LOGIN', 'SESSION', 'sess-002', 0, '08:12'),
];
