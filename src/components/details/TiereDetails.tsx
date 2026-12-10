import type { Tiere, Adoptionsanfragen } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { MediaThumbnail } from '@/components/widgets/MediaViewer';
import { SatelliteSection } from '@/components/SatelliteSection';
import { usePermissions } from '@/lib/permissions';
import { displayNameOf } from '@/lib/journey/rules';

export interface TiereDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Tiere;
  /** 1:N „Adoptionsanfragen" (tier): VOLLE Liste — der Block filtert auf diesen Record. */
  adoptionsanfragenList: Adoptionsanfragen[];
  /** Zeilen-Klick → overlay.push auf das Adoptionsanfragen-Detail (nie der Edit-Dialog). */
  onOpenAdoptionsanfragen: (record: Adoptionsanfragen) => void;
  /** Kontextuelles „+": öffnet den Adoptionsanfragen-Dialog mit diesem Record vorgesetzt. */
  onAddAdoptionsanfragen?: () => void;
}

export function TiereDetails({
  record,
  adoptionsanfragenList,
  onOpenAdoptionsanfragen,
  onAddAdoptionsanfragen,
}: TiereDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('tiere', 'name')} value={record.fields.name} format="text" />
        <RecordField label={fieldLabel('tiere', 'tierart')} value={record.fields.tierart} format="pill" />
        <RecordField label={fieldLabel('tiere', 'rasse')} value={record.fields.rasse} format="text" />
        <RecordField label={fieldLabel('tiere', 'geschlecht')} value={record.fields.geschlecht} format="pill" />
        <RecordField label={fieldLabel('tiere', 'alter_geschaetzt')} value={record.fields.alter_geschaetzt} format="text" />
        <RecordField label={fieldLabel('tiere', 'hauptfoto')} className="md:col-span-2">
          {record.fields.hauptfoto ? (
            <MediaThumbnail src={record.fields.hauptfoto as string} fit="contain" className="max-h-64 w-full rounded-lg" />
          ) : '—'}
        </RecordField>
        <RecordField label={fieldLabel('tiere', 'charakter')} value={record.fields.charakter} format="longtext" className="md:col-span-2" />
        <RecordField label={fieldLabel('tiere', 'vertraeglich_kinder')} value={record.fields.vertraeglich_kinder} format="pill" />
        <RecordField label={fieldLabel('tiere', 'vertraeglich_katzen')} value={record.fields.vertraeglich_katzen} format="pill" />
        <RecordField label={fieldLabel('tiere', 'vertraeglich_hunde')} value={record.fields.vertraeglich_hunde} format="pill" />
        <RecordField label={fieldLabel('tiere', 'vermittlungsstatus')} value={record.fields.vermittlungsstatus} format="pill" />
        <RecordField label={fieldLabel('tiere', 'tierarztbefunde')} value={record.fields.tierarztbefunde} format="longtext" className="md:col-span-2" />
        <RecordField label={fieldLabel('tiere', 'herkunft')} value={record.fields.herkunft} format="pill" />
      </RecordSection>

      <SatelliteSection
        title={appLabel('adoptionsanfragen')}
        items={adoptionsanfragenList.filter(r => extractRecordId(r.fields.tier) === record.record_id)}
        map={r => ({ name: displayNameOf('adoptionsanfragen', r.fields as Record<string, unknown>) || appLabel('adoptionsanfragen'), meta: undefined })}
        onOpen={onOpenAdoptionsanfragen}
        onAdd={onAddAdoptionsanfragen}
        getKey={r => r.record_id}
      />

      <RecordAttachments appId={APP_IDS.TIERE} recordId={record.record_id} readOnly={!perms.canWrite('tiere')} />
    </>
  );
}
