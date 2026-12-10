import type { Adoptionsanfragen, Tiere } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { usePermissions } from '@/lib/permissions';
import { displayNameOf } from '@/lib/journey/rules';

export interface AdoptionsanfragenDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Adoptionsanfragen;
  /** N:1-Ziel „Tiere": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  tiereList: Tiere[];
  /** Klick auf die Tiere-Relation → overlay.push auf dessen Detail. */
  onOpenTiere?: (record: Tiere) => void;
}

export function AdoptionsanfragenDetails({
  record,
  tiereList,
  onOpenTiere,
}: AdoptionsanfragenDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  const tierTarget = tiereList.find(r => r.record_id === extractRecordId(record.fields.tier));
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('adoptionsanfragen', 'vorname')} value={record.fields.vorname} format="text" />
        <RecordField label={fieldLabel('adoptionsanfragen', 'nachname')} value={record.fields.nachname} format="text" />
        <RecordField label={fieldLabel('adoptionsanfragen', 'telefon')} value={record.fields.telefon} format="text" />
        <RecordField label={fieldLabel('adoptionsanfragen', 'email')} value={record.fields.email} format="email" />
        <RecordField label={fieldLabel('adoptionsanfragen', 'wohnart')} value={record.fields.wohnart} format="pill" />
        <RecordField label={fieldLabel('adoptionsanfragen', 'garten')} value={record.fields.garten} format="bool" />
        <RecordField label={fieldLabel('adoptionsanfragen', 'zur_miete')} value={record.fields.zur_miete} format="bool" />
        <RecordField label={fieldLabel('adoptionsanfragen', 'vermieter_erlaubnis')} value={record.fields.vermieter_erlaubnis} format="bool" />
        <RecordField label={fieldLabel('adoptionsanfragen', 'andere_tiere')} value={record.fields.andere_tiere} format="longtext" className="md:col-span-2" />
        <RecordField label={fieldLabel('adoptionsanfragen', 'kinder_im_haushalt')} value={record.fields.kinder_im_haushalt} format="text" />
        <RecordField label={fieldLabel('adoptionsanfragen', 'erfahrung')} value={record.fields.erfahrung} format="longtext" className="md:col-span-2" />
        <RecordField label={fieldLabel('adoptionsanfragen', 'nachricht')} value={record.fields.nachricht} format="longtext" className="md:col-span-2" />
        <RecordField label={fieldLabel('adoptionsanfragen', 'datenschutz')} value={record.fields.datenschutz} format="bool" />
        <RecordField label={fieldLabel('adoptionsanfragen', 'anfragestatus')} value={record.fields.anfragestatus} format="pill" />
      </RecordSection>

      {/* N:1 — verknüpfte Records: IMMER klickbar, nie eine Text-Sackgasse. */}
      <RecordSection title={t('relations')} cols={1}>
        <RecordRelation
          label={fieldLabel('adoptionsanfragen', 'tier')}
          name={tierTarget ? (displayNameOf('tiere', tierTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={[tierTarget?.fields.rasse, tierTarget?.fields.alter_geschaetzt].filter(Boolean).join(' · ') || undefined}
          onClick={tierTarget && onOpenTiere ? () => onOpenTiere!(tierTarget!) : undefined}
        />
      </RecordSection>

      <RecordAttachments appId={APP_IDS.ADOPTIONSANFRAGEN} recordId={record.record_id} readOnly={!perms.canWrite('adoptionsanfragen')} />
    </>
  );
}
