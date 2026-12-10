/**
 * EntityCrud — pre-generated CRUD + overlay plumbing for the dashboard.
 * Compose it; NEVER re-roll dialog state, submit handlers, an overlay stack
 * or a RecordOverlayHost in the page — this file owns all of it.
 *
 * API at a glance:
 *   const data = useDashboardData();
 *   const crud = useEntityCrud(data, {
 *     // optional — the ONE semantic slot on the overlay: the record's next
 *     // workflow step. Return undefined for types without one.
 *     footer: (top) => top.type === 'tiere'
 *       ? { label: …, onClick: () => … }
 *       : undefined,
 *   });
 *
 *   `top.type` is the SAME camelCase key as `crud.<entity>` — one spelling
 *   per entity, everywhere in this API.
 *   …
 *   crud.tiere.openCreate({ …defaults })   // create dialog, prefilled — defaults are
 *                                       // shape-tolerant: bare lookup keys / record ids are fine
 *   crud.tiere.openEdit(record)            // edit dialog (recordId + defaults wired)
 *   crud.tiere.openDetail(record)          // record overlay — pass the RAW record,
 *                                       // enrichment is resolved inside
 *   crud.overlay                         // RecordOverlayStack<OverlayItem> for drills:
 *                                       // push / pop / replace / close
 *   crud.enriched.tiere              // the display-ready array for EVERY entity —
 *                                       // Enriched* where relations exist, the raw array
 *                                       // otherwise. Reuse these; never call enrich*()
 *                                       // in the page, and never guess which entity has
 *                                       // one: they all do.
 *   {crud.surfaces}                      // render ONCE at the end of the page JSX:
 *                                       // all entity dialogs + the overlay host
 *
 * Built in (do NOT re-implement): optimistic update + Rückgängig counter-write
 * on edit, fetchAll-on-error, edit-from-overlay, and per-entity overlay bodies
 * (RecordHeader + <{Entity}Details> with every relation reachable and the
 * contextual "+" prefilled; list-field back-references additionally get a
 * "choose existing" picker that links an EXISTING record — built in, do not
 * re-roll). Drag writes (onEventDrop/onCardMove) stay YOURS:
 * optimistic setter first, PATCH in background, undoToast with counter-write.
 *
 * Overlay content per entity (the host renders these — you never compose
 * Details blocks yourself):
 *   tiere: name, tierart, rasse, geschlecht, alter_geschaetzt, hauptfoto, charakter, vertraeglich_kinder, …  ·  ← adoptionsanfragen (list + contextual +)
 *   adoptionsanfragen: tier, vorname, nachname, telefon, email, wohnart, garten, zur_miete, …  ·  → tiere
 */
import { useState, useMemo, type ReactNode } from 'react';
import type { Tiere, Adoptionsanfragen } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { LivingAppsService, createRecordUrl } from '@/services/livingAppsService';
import { enrichAdoptionsanfragen } from '@/lib/enrich';
import type { EnrichedAdoptionsanfragen } from '@/types/enriched';
import { useDashboardData } from '@/hooks/useDashboardData';
import {
  useRecordOverlayStack, RecordOverlayHost, RecordHeader,
  type RecordOverlayStack,
} from '@/components/widgets/RecordView';
import { TiereDialog, type TiereDialogDefaults } from '@/components/dialogs/TiereDialog';
import { TiereDetails } from '@/components/details/TiereDetails';
import { AdoptionsanfragenDialog, type AdoptionsanfragenDialogDefaults } from '@/components/dialogs/AdoptionsanfragenDialog';
import { AdoptionsanfragenDetails } from '@/components/details/AdoptionsanfragenDetails';
import { AI_PHOTO_SCAN, AI_PHOTO_LOCATION } from '@/config/ai-features';
import { t, appLabel } from '@/i18n';
import { undoToast } from '@/lib/polish';
import { usePermissions } from '@/lib/permissions';
import { toast } from 'sonner';
import { syncDoorsAfterWrite } from '@/lib/publicDoors';
import { displayNameOf } from '@/lib/journey/rules';

// The overlay union — one branch per entity, `record` typed the way the data
// flows: Enriched* where enrichment exists, the raw record type otherwise.
// The host resolves enrichment itself; pages pass raw records everywhere.
export type OverlayItem =
  | { type: 'tiere'; record: Tiere }
  | { type: 'adoptionsanfragen'; record: EnrichedAdoptionsanfragen };

/** The useDashboardData() return — pass it in, never re-fetch inside. */
export type EntityCrudData = ReturnType<typeof useDashboardData>;

export interface EntityCrudOptions {
  /** Per-type overlay footer — the record's next workflow step. */
  /** The action may return a sentence — the reason the step was NOT taken; the overlay shows it under the button. */
  footer?: (top: OverlayItem) => ReactNode | { label: ReactNode; onClick: () => void | string | Promise<void | string> } | undefined;
  placement?: 'side' | 'center';
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export interface EntityCrudApi<TRecord, TDefaults> {
  /** Open the create dialog, optionally prefilled (shape-tolerant defaults). */
  openCreate: (defaults?: TDefaults) => void;
  /** Open the edit dialog for a record (recordId + defaults are wired). */
  openEdit: (record: TRecord) => void;
  /** Open the record overlay (raw record is fine — enrichment resolved inside). */
  openDetail: (record: TRecord) => void;
  /** May the signed-in user create/change records of this list? (the
   *  platform's rights — show a „+ Neu“ only when true; openCreate/openEdit
   *  refuse with a notice otherwise). */
  canWrite: boolean;
}

export interface EntityCrud {
  /** The overlay stack for drills: push / pop / replace / close. */
  overlay: RecordOverlayStack<OverlayItem>;
  /** Render ONCE at the end of the page JSX — all dialogs + the overlay host. */
  surfaces: ReactNode;
  tiere: EntityCrudApi<Tiere, TiereDialogDefaults>;
  adoptionsanfragen: EntityCrudApi<Adoptionsanfragen, AdoptionsanfragenDialogDefaults>;
  /** The display-ready array per entity: Enriched* where an enrich function
   *  exists, the raw array otherwise. One key per entity so no page has to
   *  know which is which. Reuse these; never re-enrich in the page. */
  enriched: { tiere: Tiere[]; adoptionsanfragen: EnrichedAdoptionsanfragen[] };
}

export function useEntityCrud(data: EntityCrudData, options?: EntityCrudOptions): EntityCrud {
  const overlay = useRecordOverlayStack<OverlayItem>();
  // the platform's rights of the signed-in user (lib/permissions.ts) — unknown = allowed
  const perms = usePermissions();
  const refuse = () => { toast.error(t('perm_denied_title'), { description: t('perm_denied_desc') }); };
  const [tiereDialog, setTiereDialog] = useState<{ defaults?: TiereDialogDefaults; editing?: Tiere } | null>(null);
  const [adoptionsanfragenDialog, setAdoptionsanfragenDialog] = useState<{ defaults?: AdoptionsanfragenDialogDefaults; editing?: Adoptionsanfragen } | null>(null);
  const enrichedAdoptionsanfragen = useMemo(() => enrichAdoptionsanfragen(data.adoptionsanfragen, { tiereMap: data.tiereMap }), [data.adoptionsanfragen, data.tiereMap]);

  function detailTiere(record: Tiere, push = false) {
    const item: OverlayItem = { type: 'tiere', record };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitTiere(fields: Tiere['fields']) {
    const editing = tiereDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setTiere(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updateTiereEntry(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('tiere')} — ${t('crud_updated')}`, async () => {
        data.setTiere(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updateTiereEntry(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
      void syncDoorsAfterWrite('tiere', editing.record_id, fields as Record<string, unknown>);
    } else {
      const made = await LivingAppsService.createTiereEntry(fields);
      undoToast(`${appLabel('tiere')} — ${t('crud_created')}`);
      // EF-51: a new parent record gets its pair of doors right away (the record's own link)
      const madeId = (made as { id?: string; record_id?: string } | undefined)?.id ?? (made as { record_id?: string } | undefined)?.record_id;
      if (madeId) void syncDoorsAfterWrite('tiere', madeId, fields as Record<string, unknown>).then(r => { if (!r.ok) toast.error(r.message ? `${t('door_failed')}: ${r.message}` : t('door_failed_later')); });
      data.fetchAll();
    }
  }

  function detailAdoptionsanfragen(record: Adoptionsanfragen, push = false) {
    const rec = enrichedAdoptionsanfragen.find(r => r.record_id === record.record_id);
    if (!rec) return;
    const item: OverlayItem = { type: 'adoptionsanfragen', record: rec };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitAdoptionsanfragen(fields: Adoptionsanfragen['fields']) {
    const editing = adoptionsanfragenDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setAdoptionsanfragen(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updateAdoptionsanfragenEntry(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('adoptionsanfragen')} — ${t('crud_updated')}`, async () => {
        data.setAdoptionsanfragen(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updateAdoptionsanfragenEntry(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
      void syncDoorsAfterWrite('adoptionsanfragen', editing.record_id, fields as Record<string, unknown>);
    } else {
      const made = await LivingAppsService.createAdoptionsanfragenEntry(fields);
      undoToast(`${appLabel('adoptionsanfragen')} — ${t('crud_created')}`);
      // EF-51: a new parent record gets its pair of doors right away (the record's own link)
      const madeId = (made as { id?: string; record_id?: string } | undefined)?.id ?? (made as { record_id?: string } | undefined)?.record_id;
      if (madeId) void syncDoorsAfterWrite('adoptionsanfragen', madeId, fields as Record<string, unknown>).then(r => { if (!r.ok) toast.error(r.message ? `${t('door_failed')}: ${r.message}` : t('door_failed_later')); });
      data.fetchAll();
    }
  }

  const surfaces = (
    <>
      <TiereDialog
        open={tiereDialog !== null}
        onClose={() => setTiereDialog(null)}
        onSubmit={submitTiere}
        defaultValues={tiereDialog?.defaults}
        recordId={tiereDialog?.editing?.record_id}
        enablePhotoScan={AI_PHOTO_SCAN['Tiere']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Tiere']}
      />
      <AdoptionsanfragenDialog
        open={adoptionsanfragenDialog !== null}
        onClose={() => setAdoptionsanfragenDialog(null)}
        onSubmit={submitAdoptionsanfragen}
        defaultValues={adoptionsanfragenDialog?.defaults}
        recordId={adoptionsanfragenDialog?.editing?.record_id}
        tiereList={data.tiere}
        enablePhotoScan={AI_PHOTO_SCAN['Adoptionsanfragen']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Adoptionsanfragen']}
      />
      <RecordOverlayHost
        overlay={overlay}
        placement={options?.placement}
        size={options?.size}
        footer={options?.footer}
        render={(top) => {
          if (top.type === 'tiere') {
            return (
              <>
                <RecordHeader title={displayNameOf('tiere', top.record.fields as Record<string, unknown>) || appLabel('tiere')} subtitle={undefined} />
                <TiereDetails
                  record={top.record}
                  adoptionsanfragenList={data.adoptionsanfragen}
                  onOpenAdoptionsanfragen={(r) => detailAdoptionsanfragen(r, true)}
                  onAddAdoptionsanfragen={perms.canWrite('adoptionsanfragen') ? () => setAdoptionsanfragenDialog({ defaults: { tier: createRecordUrl(APP_IDS.TIERE, top.record.record_id) } }) : undefined}
                />
              </>
            );
          }
          if (top.type === 'adoptionsanfragen') {
            return (
              <>
                <RecordHeader title={displayNameOf('adoptionsanfragen', top.record.fields as Record<string, unknown>) || appLabel('adoptionsanfragen')} subtitle={undefined} />
                <AdoptionsanfragenDetails
                  record={top.record}
                  tiereList={data.tiere}
                  onOpenTiere={(r) => detailTiere(r, true)}
                />
              </>
            );
          }
          return null;
        }}
        canEdit={(top) => {
          if (top.type === 'tiere') return perms.canWrite('tiere');
          if (top.type === 'adoptionsanfragen') return perms.canWrite('adoptionsanfragen');
          return true;
        }}
        onEdit={(top) => {
          overlay.close();
          if (top.type === 'tiere') setTiereDialog({ editing: top.record, defaults: top.record.fields });
          if (top.type === 'adoptionsanfragen') setAdoptionsanfragenDialog({ editing: top.record, defaults: top.record.fields });
        }}
      />
    </>
  );

  return {
    overlay,
    surfaces,
    tiere: {
      openCreate: (defaults?: TiereDialogDefaults) => (perms.canWrite('tiere') ? setTiereDialog({ defaults }) : refuse()),
      openEdit: (record: Tiere) => (perms.canWrite('tiere') ? setTiereDialog({ editing: record, defaults: record.fields }) : refuse()),
      openDetail: (record: Tiere) => detailTiere(record, false),
      canWrite: perms.canWrite('tiere'),
    },
    adoptionsanfragen: {
      openCreate: (defaults?: AdoptionsanfragenDialogDefaults) => (perms.canWrite('adoptionsanfragen') ? setAdoptionsanfragenDialog({ defaults }) : refuse()),
      openEdit: (record: Adoptionsanfragen) => (perms.canWrite('adoptionsanfragen') ? setAdoptionsanfragenDialog({ editing: record, defaults: record.fields }) : refuse()),
      openDetail: (record: Adoptionsanfragen) => detailAdoptionsanfragen(record, false),
      canWrite: perms.canWrite('adoptionsanfragen'),
    },
    enriched: { tiere: data.tiere, adoptionsanfragen: enrichedAdoptionsanfragen },
  };
}
