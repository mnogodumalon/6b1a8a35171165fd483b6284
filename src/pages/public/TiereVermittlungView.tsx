import { IconPaw } from '@tabler/icons-react';
import { Button } from '@/components/ui/button';
import { tx } from '@/i18n';
import { fieldLookup, type JourneyRecord } from '@/lib/journey';
import { useTiereVermittlungPage } from '@/lib/journey/pages/TiereVermittlung';
import { ChoiceGroup } from '@/components/blocks/ChoiceGroup';
import { PublicShell } from '@/components/PublicShell';

const REQUEST_BASE = '#/public/adoptionsanfrage?tier=';

export default function TiereVermittlungView() {
  const page = useTiereVermittlungPage();
  const l = page.list;

  if (page.state === 'loading') return <PublicShell loading />;
  if (page.state === 'missing-link') {
    return (
      <PublicShell>
        <p className="text-sm" role="alert" data-public-link-invalid="">
          {tx('Dieser Link ist unvollständig. Bitte öffne den Link, den du bekommen hast.')}
        </p>
      </PublicShell>
    );
  }
  if (page.state === 'unavailable') {
    return (
      <PublicShell>
        <div className="flex flex-col items-start gap-3" role="alert">
          <p className="text-sm">{tx('Die Seite konnte gerade nicht geladen werden.')}</p>
          <Button type="button" variant="outline" className="min-h-11" onClick={page.retry}>{tx('Erneut versuchen')}</Button>
        </div>
      </PublicShell>
    );
  }

  const isReserved = (r: JourneyRecord) => fieldLookup(r, 'vermittlungsstatus')?.key === 'reserviert';
  const photoOf = (r: JourneyRecord) => {
    const v = l.text(r, 'hauptfoto');
    return /^(https?:|data:image|\/)/.test(v) ? v : '';
  };
  const compat = (r: JourneyRecord) => {
    const rows: Array<[string, string]> = [
      [tx('Kinder'), l.text(r, 'vertraeglich_kinder')],
      [tx('Katzen'), l.text(r, 'vertraeglich_katzen')],
      [tx('Hunde'), l.text(r, 'vertraeglich_hunde')],
    ];
    return rows.filter(([, v]) => v);
  };

  const records = l.records;
  const filterId = 'filter-tierart';

  return (
    <PublicShell
      wide
      head="invitation"
      eyebrow={tx('Tierheim-Vermittlung')}
      title={page.heading}
      description={tx('Diese Tiere suchen ein liebevolles Zuhause. Wähle ein Tier und stelle direkt deine Anfrage.')}
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-1" data-list-filter="tierart">
          <span className="text-sm font-medium" id={`${filterId}-label`}>{tx('Tierart')}</span>
          <ChoiceGroup
            id={filterId}
            aria-labelledby={`${filterId}-label`}
            value={l.chosen['tierart'] ?? null}
            onChange={v => l.choose('tierart', v)}
            options={l.options('tierart')}
            allowClear
          />
        </div>

        {records.length === 0 ? (
          <p className="text-sm text-muted-foreground" data-list-empty="">
            {l.total > 0
              ? tx('Nichts gefunden. Ändere die Auswahl.')
              : tx('Gerade suchen keine Tiere ein Zuhause. Schau bald wieder vorbei.')}
          </p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2" data-list-records="cards">
            {records.map(r => {
              const reserved = isReserved(r);
              const photo = photoOf(r);
              const sub = [l.text(r, 'tierart'), l.text(r, 'rasse')].filter(Boolean).join(' · ');
              const meta = [l.text(r, 'geschlecht'), l.text(r, 'alter_geschaetzt')].filter(Boolean).join(' · ');
              const text = l.text(r, 'charakter');
              return (
                <li key={r.id} className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card" data-list-record={r.id}>
                  <div className="relative aspect-[4/3] w-full bg-muted">
                    {photo ? (
                      <img src={photo} alt={l.text(r, 'name')} className="h-full w-full object-cover" loading="lazy" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-muted-foreground" aria-hidden="true">
                        <IconPaw size={48} stroke={1.5} />
                      </div>
                    )}
                    {reserved ? (
                      <span className="absolute left-3 top-3 rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-800" data-reserved="">
                        {tx('reserviert')}
                      </span>
                    ) : null}
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-2 p-4">
                    <div className="min-w-0">
                      <p className="truncate text-lg font-semibold leading-snug">{l.text(r, 'name') || '—'}</p>
                      {sub ? <p className="text-sm text-muted-foreground">{sub}</p> : null}
                      {meta ? <p className="text-sm text-muted-foreground">{meta}</p> : null}
                    </div>
                    {text ? <p className="line-clamp-3 text-sm">{text}</p> : null}
                    {compat(r).length > 0 ? (
                      <div className="text-sm">
                        <p className="text-muted-foreground">{tx('Verträglich mit')}</p>
                        <dl className="flex flex-wrap gap-x-4 gap-y-1">
                          {compat(r).map(([k, v]) => (
                            <div key={k} className="flex gap-1">
                              <dt className="text-muted-foreground">{k}:</dt>
                              <dd>{v}</dd>
                            </div>
                          ))}
                        </dl>
                      </div>
                    ) : null}
                    {!reserved ? (
                      <Button asChild className="mt-auto min-h-11 w-full">
                        <a href={`${REQUEST_BASE}${r.id}`}>{tx('Anfrage stellen')}</a>
                      </Button>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </PublicShell>
  );
}
