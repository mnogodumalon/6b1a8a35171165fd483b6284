/**
 * Anfrage annehmen — 3-Schritt-Wizard.
 * Steps: 1) Offene Adoptionsanfrage wählen → 2) Angaben und Tier prüfen → 3) Annehmen bestätigen.
 * Reads: adoptionsanfragen, tiere. Writes: adoptionsanfragen (anfragestatus → angenommen), tiere (vermittlungsstatus → reserviert).
 * Composes: IntentWizardShell, EntitySelectStep, StepNav, SummaryStep, SuccessStep.
 */
import { useState } from 'react';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { fieldText, fieldLookup, fieldRef } from '@/lib/journey';
import { useAnfrageAnnehmenFlow } from '@/lib/journey/flows/AnfrageAnnehmen';
import { tx } from '@/i18n';

export default function AnfrageAnnehmenPage() {
  const [step, setStep] = useState(1);
  const flow = useAnfrageAnnehmenFlow({
    steps: { adoptionsanfragen: 1, tiere: 2 },
    items: {
      adoptionsanfragen: (r, ctx) => ({
        id: r.id,
        title: `${fieldText(r, 'vorname')} ${fieldText(r, 'nachname')}`.trim(),
        subtitle: [ctx.ref('tier'), fieldLookup(r, 'anfragestatus')?.label].filter(Boolean).join(' · '),
      }),
      tiere: r => ({
        id: r.id,
        title: fieldText(r, 'name'),
        subtitle: fieldLookup(r, 'tierart')?.label,
      }),
    },
    where: {
      adoptionsanfragen: r => {
        const k = fieldLookup(r, 'anfragestatus')?.key;
        return k !== 'angenommen' && k !== 'abgelehnt';
      },
    },
  });

  const anfragePick = flow.pick('adoptionsanfragen');
  const tierPick = flow.pick('tiere');
  const anfrage = anfragePick.selectedId ? flow.picks.adoptionsanfragen.recordOf(anfragePick.selectedId) : undefined;
  const tierRecord = tierPick.selectedId ? flow.picks.tiere.recordOf(tierPick.selectedId) : undefined;

  const onPickAnfrage = (id: string) => {
    anfragePick.onSelect(id);
    const rec = flow.picks.adoptionsanfragen.recordOf(id);
    const tierId = rec ? fieldRef(rec, 'tier') : null;
    if (tierId) tierPick.onSelect(tierId);
  };

  const row = (label: string, value: string) => (
    <div className="flex flex-wrap justify-between gap-2 py-2 border-b border-border last:border-0">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-medium text-foreground min-w-0 break-words">{value || '—'}</span>
    </div>
  );

  return (
    <IntentWizardShell
      title={tx('Anfrage annehmen')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Eine Adoptionsanfrage annehmen und das Tier gleichzeitig reservieren.'),
        needs: [tx('Eine offene Adoptionsanfrage')],
      }}
    >
      <WizardStep label={tx('Anfrage')} description={tx('Welche offene Adoptionsanfrage möchtest du annehmen?')}>
        <EntitySelectStep
          {...flow.picks.adoptionsanfragen.select}
          selectedId={anfragePick.selectedId}
          onSelect={onPickAnfrage}
          searchPlaceholder={tx('Name suchen …')}
          emptyText={tx('Es gibt keine offenen Adoptionsanfragen.')}
        />
      </WizardStep>

      <WizardStep label={tx('Prüfen')} description={tx('Schau dir die Angaben der Anfrage und das Tier noch einmal an.')} needs={['adoptionsanfragen']}>
        <div className="space-y-4">
          {anfrage && (
            <div className="rounded-2xl border border-border bg-card p-4 overflow-hidden">
              <h3 className="font-semibold text-foreground mb-2">{tx('Interessent')}</h3>
              {row(tx('Name'), `${fieldText(anfrage, 'vorname')} ${fieldText(anfrage, 'nachname')}`.trim())}
              {row(tx('Telefon'), fieldText(anfrage, 'telefon'))}
              {row(tx('E-Mail'), fieldText(anfrage, 'email'))}
              {row(tx('Wohnart'), fieldLookup(anfrage, 'wohnart')?.label ?? '')}
              {row(tx('Status der Anfrage'), fieldLookup(anfrage, 'anfragestatus')?.label ?? '')}
            </div>
          )}
          {tierPick.selectedId ? (
            <div className="rounded-2xl border border-border bg-card p-4 overflow-hidden">
              <h3 className="font-semibold text-foreground mb-2">{tx('Tier')}</h3>
              {row(tx('Name'), tierRecord ? fieldText(tierRecord, 'name') : (flow.picks.tiere.labelOf(tierPick.selectedId) ?? ''))}
              {tierRecord && row(tx('Tierart'), fieldLookup(tierRecord, 'tierart')?.label ?? '')}
              {tierRecord && row(tx('Vermittlungsstatus'), fieldLookup(tierRecord, 'vermittlungsstatus')?.label ?? '')}
            </div>
          ) : (
            <EntitySelectStep
              {...flow.picks.tiere.select}
              {...tierPick}
              searchPlaceholder={tx('Tier suchen …')}
            />
          )}
          <StepNav
            onBack={() => setStep(1)}
            onNext={() => flow.validateStep(2)}
            nextStepLabel={tx('Bestätigen')}
          />
        </div>
      </WizardStep>

      <WizardStep label={tx('Bestätigen')}>
        {!flow.submit.done && (
          <SummaryStep
            forms={flow.formList}
            submit={flow.submit}
            items={[
              { key: 'anfragestatus', label: tx('Neuer Status der Anfrage'), value: tx('Angenommen') },
              { key: 'vermittlungsstatus', label: tx('Neuer Status des Tieres'), value: tx('Reserviert') },
            ]}
            whatHappensNext={tx('Das Tier erscheint auf der Webseite als reserviert.')}
          />
        )}
      </WizardStep>

      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          actions={{ copy: false, print: false }}
          next={[{ label: tx('Zum Dashboard'), href: '#/' }]}
        />
      )}
    </IntentWizardShell>
  );
}
