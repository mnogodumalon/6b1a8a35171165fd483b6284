import { useEffect, useRef } from 'react';
import { IconArrowLeft, IconLoader2, IconPaw } from '@tabler/icons-react';
import { Button } from '@/components/ui/button';
import { tx } from '@/i18n';
import { useAdoptionsanfragePage } from '@/lib/journey/pages/Adoptionsanfrage';
import { Bound } from '@/components/blocks/Bound';
import { FieldErrorSummary } from '@/components/blocks/FieldErrorSummary';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessCard } from '@/components/blocks/SuccessStep';
import { PublicShell } from '@/components/PublicShell';
import { CustomSlot } from '@/components/public/CustomSlot';

export default function AdoptionsanfrageView() {
  const page = useAdoptionsanfragePage();
  const e = page.entry;
  const thanksRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (page.state === 'sent') thanksRef.current?.focus?.();
  }, [page.state]);

  if (page.state === 'loading') return <PublicShell loading />;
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
  if (page.state === 'missing-link') {
    return (
      <PublicShell>
        <p className="text-sm" role="alert" data-public-link-invalid="">
          {page.base.linkedId
            ? tx('Dieser Link ist nicht mehr gültig. Bitte den aktuellen Link oder QR-Code verwenden.')
            : tx('Dieser Link ist unvollständig. Bitte öffne den Link, den du bekommen hast.')}
        </p>
      </PublicShell>
    );
  }

  const photo = page.record?.fields.hauptfoto;
  const photoSrc = typeof photo === 'string' && /^(https?:|data:|\/)/.test(photo) ? photo : null;
  const hero = (
    <div className="flex items-center gap-4 overflow-hidden rounded-2xl border border-border bg-card p-3 sm:p-4" data-adoption-animal="">
      {photoSrc ? (
        <img src={photoSrc} alt={page.heading} className="h-24 w-24 shrink-0 rounded-xl object-cover sm:h-28 sm:w-28" />
      ) : (
        <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl bg-muted sm:h-28 sm:w-28" aria-hidden="true">
          <IconPaw size={40} stroke={1.5} className="text-muted-foreground" />
        </div>
      )}
      <div className="min-w-0">
        <p className="truncate text-lg font-semibold leading-snug">{page.heading}</p>
        {page.facts.length > 0 ? (
          <p className="text-sm text-muted-foreground">{page.facts.map(f => f.text).join(' · ')}</p>
        ) : null}
      </div>
    </div>
  );

  const W = e.wizard;
  let body = null;

  if (page.state === 'empty') {
    body = (
      <div className="flex flex-col items-start gap-3" data-entry-state="empty">
        <p className="text-sm text-muted-foreground">{tx('Für dieses Tier ist gerade keine Anfrage möglich.')}</p>
        <Button type="button" variant="outline" className="min-h-11" onClick={page.retry}>{tx('Neu laden')}</Button>
      </div>
    );
  } else if (page.state === 'sent') {
    body = (
      <div className="flex flex-col gap-4" data-entry-state="done">
        <SuccessCard focusRef={thanksRef} tabIndex={-1} className="outline-none" role="status"
          heading={tx('Danke für deine Anfrage! Wir melden uns bald bei dir.')}
          rows={e.sent.map(row => ({ key: row.key, label: row.label, value: row.value }))} rowsProps={{ 'data-entry-sent': '' }}
          actions={(
            <Button type="button" variant="outline" className="min-h-11" onClick={e.another} data-journey-again="">
              {tx('Noch eine Anfrage stellen')}
            </Button>
          )} />
      </div>
    );
  } else if (W) {
    const sendState = e.submit.error ? (
      <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive">{e.submit.error.message}</p>
    ) : e.blocked ? (
      <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive" data-entry-blocked="">{e.blocked}</p>
    ) : null;
    const fieldsOf = (keys: string[]) => (
      <div className="grid gap-3 sm:grid-cols-2" data-entry-fields="">
        {keys.filter(k => e.fields.includes(k)).map(k => {
          const fb = e.fieldBlock(k);
          const kind = e.form.rules[k]?.kind;
          const wide = kind === 'textarea' || kind === 'lookup' || kind === 'bool';
          const drawn = <Bound key={k} form={e.form} name={k} className={wide ? 'sm:col-span-2' : undefined} rows={4} />;
          return fb ? <div key={k} className="sm:col-span-2"><CustomSlot slot={`adoptionsanfrage/${fb.id}`} contract={fb} fallback={drawn} /></div> : drawn;
        })}
      </div>
    );
    body = (
      <div className="flex flex-col gap-5">
        {hero}
        {e.displayBlocks.filter(b => b.place === 'before').map(b => (
          <CustomSlot key={b.contract.id} slot={`adoptionsanfrage/${b.contract.id}`} contract={b.contract} fallback={null} />
        ))}
        <p className="text-base font-medium">{tx('Deine Adoptionsanfrage')}</p>
        <IntentWizardShell currentStep={W.step} onStepChange={W.go} forms={[e.form]} draftKey={W.draftKey} back={false} surface="plain">
          {W.steps.map((keys, i) => {
            const n = i + 1;
            const last = n === W.steps.length && !W.review;
            return (
              <WizardStep key={`step-${n}`} label={page.stepTitles[i] || tx('Deine Angaben')}>
                <form
                  onSubmit={ev => {
                    if (last) { void e.send(ev); return; }
                    ev.preventDefault();
                    ev.currentTarget.querySelector<HTMLButtonElement>('[data-journey-next]')?.click();
                  }}
                  noValidate
                  className="flex flex-col gap-4"
                  data-entry-state="form"
                  data-entry-step={n}
                >
                  {fieldsOf(keys)}
                  {last ? (
                    <>
                      {e.tried ? <FieldErrorSummary forms={[e.form]} /> : null}
                      {sendState}
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                        <Button type="button" variant="ghost" className="min-h-11 gap-1.5" onClick={() => W.go(n - 1)} data-journey-back="">
                          <IconArrowLeft size={16} aria-hidden="true" />{tx('Zurück')}
                        </Button>
                        <Button type="submit" disabled={e.submit.submitting} className="min-h-11 w-full sm:w-auto" data-journey-confirm="">
                          {e.submit.submitting ? <IconLoader2 size={16} stroke={1.5} className="mr-2 animate-spin" aria-hidden="true" /> : null}
                          {e.submit.submitting ? tx('Wird gesendet …') : tx('Anfrage abschicken')}
                        </Button>
                      </div>
                    </>
                  ) : (
                    <StepNav onNext={W.check} nextStepLabel={page.stepTitles[i + 1] || (n === W.steps.length ? tx('Prüfen') : undefined)} />
                  )}
                </form>
              </WizardStep>
            );
          })}
          {W.review ? (
            <WizardStep key="review" label={tx('Prüfen')}>
              <div className="flex flex-col gap-4">
                <SummaryStep
                  forms={[e.form]}
                  submit={e.submit}
                  confirmLabel={tx('Anfrage abschicken')}
                  variants={[{ id: 'send', label: tx('Anfrage abschicken'), confirm: () => e.send() }]}
                />
                {sendState}
              </div>
            </WizardStep>
          ) : null}
        </IntentWizardShell>
        {e.displayBlocks.filter(b => b.place === 'after').map(b => (
          <CustomSlot key={b.contract.id} slot={`adoptionsanfrage/${b.contract.id}`} contract={b.contract} fallback={null} />
        ))}
      </div>
    );
  }

  return (
    <PublicShell title={page.heading} description={page.lead || tx('Erzähl uns kurz, wer du bist und wie du wohnst – wir melden uns bei dir.')}>
      {body}
    </PublicShell>
  );
}
