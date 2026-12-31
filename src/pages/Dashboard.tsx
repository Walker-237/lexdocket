import { useMemo } from 'react';
import successArt from '../assets/images/success.webp';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Plus } from 'lucide-react';
import { useStore } from '../data/store';
import { formatMontantCourt, formatDate, LBL_NATURE, LBL_STATUT_DOSSIER, LBL_TYPE_AUDIENCE } from '../labels';
import { NATURE_PROCEDURE, STATUT_DOSSIER, type TypeAudience } from '../models';
import { useAuth } from '../auth';

const DAYS = 14;
const TONES = ['#7C5CF5', '#0E9F6E', '#2F5BEA', '#D9660B', '#D6336C', '#6E727D'];
const EVENT_GROUPS = [
  { tone: 'tone-a', color: '#8667F8', label: 'Plaidoirie', types: ['PLAIDOIRIE'] },
  { tone: 'tone-b', color: '#17AF7C', label: 'Conciliation / référé', types: ['CONCILIATION', 'REFERE'] },
  { tone: 'tone-c', color: '#4370F5', label: 'Fond', types: ['FOND'] },
  { tone: 'tone-d', color: '#E6781C', label: 'Mise en état / autre', types: ['MISE_EN_ETAT', 'AUTRE'] },
];
const toneOf = (type: TypeAudience) => EVENT_GROUPS.find((g) => g.types.includes(type))?.tone ?? 'tone-d';

const jour = new Intl.DateTimeFormat('fr-FR', { weekday: 'short', timeZone: 'UTC' });
const mois = new Intl.DateTimeFormat('fr-FR', { month: 'short', timeZone: 'UTC' });
const initiales = (prenom?: string, nom?: string) => `${prenom?.[0] ?? ''}${nom?.[0] ?? ''}`;

/** Tableau de bord — vue d'ensemble pour le rôle courant. */
export function Dashboard() {
  const { dossiers, audiences, deliberes, alertes, agents, avocats } = useStore();
  const { user, can } = useAuth();

  const stats = useMemo(() => {
    const actifs = dossiers.filter((d) => d.statut !== 'CLOTURE' && d.statut !== 'ARCHIVE');
    const natures = NATURE_PROCEDURE
      .map((n) => ({
        key: n,
        montant: actifs.filter((d) => d.nature === n).reduce((s, d) => s + d.montantEnJeu, 0),
      }))
      .filter((n) => n.montant > 0)
      .sort((a, b) => b.montant - a.montant);
    const stages = STATUT_DOSSIER.map((s) => ({ key: s, count: dossiers.filter((d) => d.statut === s).length }));
    const rendus = deliberes.filter((d) => d.statut === 'RENDU');
    const favorables = rendus.filter((d) => d.resultat === 'FAVORABLE' || d.resultat === 'PARTIEL').length;
    return {
      actifs, natures, stages,
      montant: actifs.reduce((s, d) => s + d.montantEnJeu, 0),
      rendus: rendus.length,
      favorables,
      taux: rendus.length ? Math.round((favorables / rendus.length) * 100) : 0,
    };
  }, [dossiers, deliberes]);

  // Planning : de l'avant-veille à J+11.
  const days = Array.from({ length: DAYS }, (_, i) => {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() + i - 2);
    const iso = d.toISOString().slice(0, 10);
    return { iso, date: d, past: i < 2, today: i === 2, weekend: d.getUTCDay() === 0 || d.getUTCDay() === 6 };
  });
  const dayClass = (d: (typeof days)[number]) => `${d.weekend ? ' weekend' : ''}${d.today ? ' today' : ''}${d.past ? ' past' : ''}`;
  const dossierOf = (id: string) => dossiers.find((d) => d.id === id);
  const maxStage = Math.max(1, ...stats.stages.map((s) => s.count));
  const echeances = [...alertes].sort((a, b) => a.due.localeCompare(b.due)).filter((a) => a.due >= days[0].iso).slice(0, 4);

  return (
    <>
      <div className="page-header">
        <div>
          <div className="page-title">Vue d'ensemble</div>
          <div className="page-subtitle">
            Bonjour {user.nomAffichage.split(' ')[0] || user.login}, voici l'activité contentieuse en cours.
          </div>
        </div>
        {can('creerDossier') && (
          <Link to="/dossiers/nouveau" className="btn btn-primary"><Plus size={16} /> Nouveau dossier</Link>
        )}
      </div>

      <div className="bento">
        <section className="card span-8">
          <div className="card-head">
            <div className="card-title">Parcours des dossiers</div>
            <Link to="/dossiers" className="round-link" aria-label="Voir les dossiers"><ArrowUpRight size={17} /></Link>
          </div>
          <div className="pipeline">
            {stats.stages.map((s) => (
              <Link to="/dossiers" className="stage" key={s.key} title={`${LBL_STATUT_DOSSIER[s.key]} : ${s.count} dossier(s)`}>
                <span className="stage-label">{LBL_STATUT_DOSSIER[s.key]}</span>
                <span className="stage-value">{s.count}</span>
                <span className="stage-plot"><span className="stage-bar" style={{ height: `${(s.count / maxStage) * 100}%` }} /></span>
              </Link>
            ))}
          </div>
        </section>

        <section className="card span-4">
          <div className="card-title">Montant en jeu</div>
          <div className="bignum">{formatMontantCourt(stats.montant).replace(' XAF', '')}<small>XAF</small></div>
          <div className="meters">
            {stats.natures.slice(0, 4).map((n, i) => (
              <div key={n.key}>
                <div className="meter-label"><span>{LBL_NATURE[n.key]}</span><b>{formatMontantCourt(n.montant)}</b></div>
                <div className="meter">
                  <span style={{ width: `${Math.max(4, (n.montant / stats.montant) * 100)}%`, backgroundColor: TONES[i] }} />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="card span-12">
          <div className="card-head">
            <div className="card-title">Planning des audiences</div>
            <Link to="/audiences" className="round-link" aria-label="Voir les audiences"><ArrowUpRight size={17} /></Link>
          </div>
          <div className="planner-scroll">
            <div className="planner">
              <div />
              {days.map((d) => (
                <div key={d.iso} className={`day${dayClass(d)}`}>
                  {jour.format(d.date)}<b>{d.iso.slice(8)}</b>
                </div>
              ))}
              {agents.map((ag) => {
                const name = `${ag.prenom} ${ag.nom}`;
                return (
                  <div key={ag.id} style={{ display: 'contents' }}>
                    <div className="who-cell">
                      <span className="avatar">{initiales(ag.prenom, ag.nom)}</span>
                      <span style={{ minWidth: 0 }}><b>{name}</b><small>{ag.poste}</small></span>
                    </div>
                    {days.map((d) => (
                      <div key={d.iso} className={`slot${dayClass(d)}`}>
                        {audiences.filter((a) => a.date === d.iso && a.agent === name).map((a) => (
                          <Link key={a.id} to={`/dossiers/${a.dossierId}`} className={`event ${toneOf(a.typeAudience)}`}
                            title={`${LBL_TYPE_AUDIENCE[a.typeAudience]} · ${a.objet} · ${dossierOf(a.dossierId)?.reference ?? ''}`}>
                            <b>{a.heure}</b>n° {dossierOf(a.dossierId)?.reference.slice(-3)}
                          </Link>
                        ))}
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
          <div className="legend">
            {EVENT_GROUPS.map((g) => <span key={g.tone}><i style={{ background: g.color }} />{g.label}</span>)}
          </div>
        </section>

        <section className="card ink span-4">
          <div className="card-title">Charge des avocats</div>
          <div className="bignum">{stats.actifs.length}<small>dossiers actifs</small></div>
          <div className="columns">
            {avocats.slice(0, 5).map((av) => {
              const count = stats.actifs.filter((d) => d.avocatId === av.id).length;
              return (
                <div key={av.id} className="column" title={`${av.prenom} ${av.nom} : ${count} dossier(s) actif(s)`}>
                  <span>{count}</span>
                  {Array.from({ length: count }, (_, i) => <i key={i} />)}
                  <span className="avatar">{initiales(av.prenom, av.nom)}</span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="card span-4">
          <div className="card-head">
            <div className="card-title">Prochaines échéances</div>
            <Link to="/alertes" className="round-link" aria-label="Voir les alertes"><ArrowUpRight size={17} /></Link>
          </div>
          {echeances.length === 0 ? <div className="empty">Aucune échéance.</div> : echeances.map((a) => (
            <Link key={a.key ?? a.id} to={a.dossierId ? `/dossiers/${a.dossierId}` : '/alertes'} className="deadline">
              <div className="date-chip"><small>{mois.format(new Date(a.due))}</small><b>{a.due.slice(8)}</b></div>
              <div className="feed-body">
                <div className="feed-title">{a.title}</div>
                <div className="feed-sub">{a.dossier} · {formatDate(a.due)}</div>
              </div>
              <span className={`sev ${a.severity}`} />
            </Link>
          ))}
        </section>

        <section className="card insight span-4">
          <img className="insight-art" src={successArt} alt="" />
          <div className="card-title">Décisions favorables</div>
          <div className="bignum">{stats.taux}%</div>
          <p>{stats.favorables} décision(s) favorable(s) ou partielle(s) sur {stats.rendus} rendue(s).</p>
        </section>
      </div>

      <div className="card">
        <div className="card-head">
          <div className="card-title">Dossiers récents</div>
          <Link to="/dossiers" className="round-link" aria-label="Voir les dossiers"><ArrowUpRight size={17} /></Link>
        </div>
        <table className="data">
          <thead><tr><th>Référence</th><th>Intitulé</th><th>Statut</th><th>Montant</th></tr></thead>
          <tbody>
            {dossiers.slice(0, 5).map((d) => (
              <tr key={d.id}>
                <td><Link to={`/dossiers/${d.id}`} className="row-link">{d.reference}</Link></td>
                <td className="muted">{d.intitule}</td>
                <td><span className="pill">{LBL_STATUT_DOSSIER[d.statut]}</span></td>
                <td>{formatMontantCourt(d.montantEnJeu, d.devise)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
