import { useMemo, useState } from 'react';
import { format } from 'date-fns';
import { IconInbox, IconPaw, IconPlus, IconHeartHandshake, IconClockHour4 } from '@tabler/icons-react';
import type { DashboardData } from '@/hooks/useDashboardData';
import { useEntityCrud } from '@/components/EntityCrud';
import { flowActionFor, countOf } from '@/config/plan';
import type { Tiere, Adoptionsanfragen } from '@/types/app';
import { appLabel, tx } from '@/i18n';
import { formatDate, lookupKey } from '@/lib/formatters';
import { useClock, gruss, namen } from '@/lib/polish';
import { extractRecordId } from '@/services/livingAppsService';
import { DashboardGrid } from '@/components/DashboardGrid';
import { HeroBanner } from '@/components/HeroBanner';
import { WorkList } from '@/components/WorkList';
import { StatStrip, StatStripItem } from '@/components/StatCard';
import { Button } from '@/components/ui/button';
import { ChartWidget, type ChartRow } from '@/components/widgets/ChartWidget';
import { RecordDoorLink } from '@/components/widgets/RecordDoorLink';

const OPEN_STATES = ['neu', 'in_bearbeitung', 'besuch_vereinbart'];

export default function DashboardOverview({ data }: { data: DashboardData }) {
  const { tiere, adoptionsanfragen, tiereMap } = data;
  const clock = useClock();
  const [filter, setFilter] = useState<'offen' | 'reserviert' | null>(null);

  // The advance step belongs to the flow „Anfrage annehmen“ — it is opened, never written here.
  const annehmen = (r: Adoptionsanfragen) => {
    const st = lookupKey(r.fields.anfragestatus);
    if (st === 'angenommen' || st === 'abgelehnt') return null;
    return flowActionFor('adoptionsanfragen', 'anfragestatus', r.record_id, 'angenommen');
  };

  const crud = useEntityCrud(data, {
    footer: (top) => {
      if (top.type !== 'adoptionsanfragen') return undefined;
      const go = annehmen(top.record);
      return go ? { label: tx('Anfrage annehmen & Tier reservieren'), onClick: go } : undefined;
    },
  });

  const tierOf = (a: Adoptionsanfragen): Tiere | undefined => {
    const id = extractRecordId(a.fields.tier);
    return id ? tiereMap.get(id) : undefined;
  };
  const isOpen = (a: Adoptionsanfragen) => OPEN_STATES.includes(lookupKey(a.fields.anfragestatus) ?? 'neu');
  const personOf = (a: Adoptionsanfragen) => [a.fields.vorname, a.fields.nachname].filter(Boolean).join(' ') || tx('Unbekannt');

  const neue = useMemo(
    () => adoptionsanfragen.filter(a => lookupKey(a.fields.anfragestatus) === 'neu')
      .sort((a, b) => (b.createdat ?? "").localeCompare(a.createdat ?? "")),
    [adoptionsanfragen],
  );
  const offene = useMemo(() => adoptionsanfragen.filter(isOpen), [adoptionsanfragen]);

  // Anfragen pro Tier — neue zuerst
  const groups = useMemo(() => {
    const map = new Map<string, { tier: Tiere; anfragen: Adoptionsanfragen[] }>();
    for (const a of adoptionsanfragen) {
      const t = tierOf(a);
      if (!t) continue;
      const g = map.get(t.record_id) ?? { tier: t, anfragen: [] };
      g.anfragen.push(a);
      map.set(t.record_id, g);
    }
    const rank = (a: Adoptionsanfragen) => (lookupKey(a.fields.anfragestatus) === 'neu' ? 0 : isOpen(a) ? 1 : 2);
    const list = [...map.values()];
    for (const g of list) g.anfragen.sort((a, b) => rank(a) - rank(b) || (b.createdat ?? "").localeCompare(a.createdat ?? ""));
    return list.sort((a, b) => {
      const na = a.anfragen.filter(x => rank(x) === 0).length;
      const nb = b.anfragen.filter(x => rank(x) === 0).length;
      return nb - na || b.anfragen.length - a.anfragen.length;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adoptionsanfragen, tiereMap]);

  const reserviertOffen = groups.filter(g =>
    lookupKey(g.tier.fields.vermittlungsstatus) === 'reserviert' && g.anfragen.some(isOpen));
  const vermittelbar = tiere.filter(t => lookupKey(t.fields.vermittlungsstatus) === 'vermittelbar');

  const shown = groups.filter(g => {
    if (filter === 'offen') return g.anfragen.some(isOpen);
    if (filter === 'reserviert') return reserviertOffen.includes(g);
    return true;
  });

  const chartRows = useMemo<ChartRow<Tiere>[]>(
    () => tiere.map(t => ({ id: `tiere:${t.record_id}`, data: t })),
    [tiere],
  );

  const firstNeu = neue[0];
  const firstGo = firstNeu ? annehmen(firstNeu) : null;
  const tierNamen = namen(neue.map(a => tierOf(a)?.fields.name ?? ''));

  const context = neue.length > 0
    ? tx`${tierNamen} ${neue.length === 1 ? 'hat' : 'haben'} neue Anfragen — ${personOf(firstNeu)} hat zuletzt geschrieben.`
    : reserviertOffen.length > 0
      ? tx`Keine neuen Anfragen. Bei ${namen(reserviertOffen.map(g => g.tier.fields.name ?? ''))} sind noch Anfragen offen.`
      : tx`Keine neuen Anfragen — ${countOf('tiere', vermittelbar.length, appLabel('tiere'))} warten auf ein Zuhause.`;

  const statusWord = (key: string | undefined, label: string | undefined) => {
    const cls = key === 'neu' ? 'text-primary' : key === 'angenommen' ? 'text-emerald-600'
      : key === 'abgelehnt' ? 'text-muted-foreground' : 'text-amber-600';
    return <span className={`font-medium ${cls}`}>{label ?? '—'}</span>;
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight">{gruss(clock)}</h1>
          <p className="text-sm text-muted-foreground">{context}</p>
          <p className="text-xs text-muted-foreground">{format(clock, 'dd.MM.yyyy')}</p>
        </div>
        {crud.tiere.canWrite && (
          <Button onClick={() => crud.tiere.openCreate({ vermittlungsstatus: 'in_pflege' })}>
            <IconPlus size={16} className="shrink-0" />
            <span className="ml-1">{tx('Neues Tier')}</span>
          </Button>
        )}
      </div>

      <DashboardGrid
        variant="wide"
        hero={neue.length > 0 && firstNeu && (
          <HeroBanner
            icon={<IconInbox size={18} />}
            action={firstGo
              ? { label: tx('Anfrage annehmen'), onClick: firstGo }
              : { label: tx('Anfrage öffnen'), onClick: () => crud.adoptionsanfragen.openDetail(firstNeu) }}
          >
            <b>{countOf('adoptionsanfragen', neue.length, appLabel('adoptionsanfragen'))}</b>{' '}
            {tx('neu')} — {tx('zuletzt')} <b>{personOf(firstNeu)}</b> {tx('für')} <b>{tierOf(firstNeu)?.fields.name ?? '—'}</b> ({formatDate((firstNeu.createdat ?? "").slice(0, 10))}).
          </HeroBanner>
        )}
        kpis={
          <StatStrip>
            <StatStripItem
              title={tx('Offene Anfragen')}
              value={offene.length}
              icon={<IconClockHour4 size={16} className="text-muted-foreground" />}
              onClick={() => setFilter(f => (f === 'offen' ? null : 'offen'))}
              active={filter === 'offen'}
            />
            <StatStripItem
              title={tx('Reserviert mit offenen Anfragen')}
              value={reserviertOffen.length}
              icon={<IconHeartHandshake size={16} className="text-muted-foreground" />}
              tone={reserviertOffen.length > 0 ? 'warning' : 'default'}
              onClick={() => setFilter(f => (f === 'reserviert' ? null : 'reserviert'))}
              active={filter === 'reserviert'}
            />
            <StatStripItem
              title={tx('Vermittelbar')}
              value={vermittelbar.length}
              icon={<IconPaw size={16} className="text-muted-foreground" />}
            />
          </StatStrip>
        }
        primary={
          <section className="rounded-[27px] bg-card p-5 shadow-lg overflow-hidden space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold">{tx('Anfragen pro Tier')}</h2>
              {filter && (
                <Button variant="outline" size="sm" onClick={() => setFilter(null)}>{tx('Filter zurücksetzen')}</Button>
              )}
            </div>
            {shown.length === 0 ? (
              <div className="py-10 text-center space-y-3">
                <IconInbox size={48} className="mx-auto text-muted-foreground" stroke={1.5} />
                <p className="text-sm text-muted-foreground">
                  {adoptionsanfragen.length === 0
                    ? tx('Noch keine Adoptionsanfragen — sie erscheinen hier, sobald jemand über die Webseite oder den QR-Code am Zwinger anfragt.')
                    : tx('Keine Tiere für diesen Filter.')}
                </p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {shown.map(({ tier, anfragen }) => {
                  const nNeu = anfragen.filter(a => lookupKey(a.fields.anfragestatus) === 'neu').length;
                  const foto = tier.fields.hauptfoto;
                  return (
                    <div key={tier.record_id} className="rounded-2xl border border-border bg-background overflow-hidden flex flex-col min-w-0">
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => crud.tiere.openDetail(tier)}
                        onKeyDown={e => { if (e.key === 'Enter') crud.tiere.openDetail(tier); }}
                        className="flex items-center gap-3 p-3 cursor-pointer hover:bg-muted/50"
                      >
                        <div className="h-14 w-14 shrink-0 rounded-xl bg-muted overflow-hidden flex items-center justify-center">
                          {foto ? <img src={foto} alt="" className="h-full w-full object-cover" /> : <IconPaw size={24} className="text-muted-foreground" />}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="font-semibold truncate">{tier.fields.name ?? '—'}</div>
                          <div className="text-xs text-muted-foreground truncate">
                            {[tier.fields.tierart?.label, tier.fields.rasse].filter(Boolean).join(' · ')}
                          </div>
                          <div className="text-xs mt-0.5">
                            {statusWord(lookupKey(tier.fields.vermittlungsstatus) === 'reserviert' ? 'neu' : undefined, tier.fields.vermittlungsstatus?.label)}
                            {nNeu > 0 && <span className="text-muted-foreground"> · {tx`${nNeu} neu`}</span>}
                          </div>
                        </div>
                      </div>
                      <ul className="border-t border-border divide-y divide-border">
                        {anfragen.slice(0, 4).map(a => {
                          const go = annehmen(a);
                          return (
                            <li key={a.record_id} className="flex items-center gap-2 px-3 py-2 min-w-0">
                              <div
                                role="button"
                                tabIndex={0}
                                onClick={() => crud.adoptionsanfragen.openDetail(a)}
                                onKeyDown={e => { if (e.key === 'Enter') crud.adoptionsanfragen.openDetail(a); }}
                                className="min-w-0 flex-1 cursor-pointer"
                              >
                                <div className="text-sm truncate">{personOf(a)}</div>
                                <div className="text-xs truncate">
                                  {statusWord(lookupKey(a.fields.anfragestatus), a.fields.anfragestatus?.label)}
                                  <span className="text-muted-foreground"> · {formatDate((a.createdat ?? "").slice(0, 10))}</span>
                                </div>
                              </div>
                              {go && (
                                <Button size="sm" variant="outline" className="shrink-0" onClick={go}>{tx('Annehmen')}</Button>
                              )}
                            </li>
                          );
                        })}
                        {anfragen.length > 4 && (
                          <li className="px-3 py-2 text-xs text-muted-foreground">{tx`+${anfragen.length - 4} weitere`}</li>
                        )}
                      </ul>
                      <div className="border-t border-border p-2 mt-auto">
                        <RecordDoorLink page="adoptionsanfrage" recordId={tier.record_id} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        }
        aside={
          <>
            <ChartWidget<Tiere>
              title={tx('Tiere nach Vermittlungsstatus')}
              rows={chartRows}
              dimension={{ kind: 'category', accessor: r => r.data.fields.vermittlungsstatus, label: tx('Status'), mark: 'donut' }}
            />
            <WorkList
              title={tx('Reservierte Tiere mit offenen Anfragen')}
              items={reserviertOffen.map(g => ({
                id: g.tier.record_id,
                title: g.tier.fields.name ?? '—',
                secondLine: <span className="text-muted-foreground">{countOf('adoptionsanfragen', g.anfragen.filter(isOpen).length, appLabel('adoptionsanfragen'))}</span>,
              }))}
              onItemClick={id => { const g = reserviertOffen.find(x => x.tier.record_id === id); if (g) crud.tiere.openDetail(g.tier); }}
              empty={{ text: tx('Keine offenen Anfragen bei reservierten Tieren.') }}
            />
          </>
        }
      />
      {crud.surfaces}
    </div>
  );
}
