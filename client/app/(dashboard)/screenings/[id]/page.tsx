'use client';

import { useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import api, { getErrorMessage } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { urlBuilder } from '@/lib/query-builder';
import { uploadFilesToCloudinary } from '@/lib/upload';
import { formatDate } from '@/lib/format';
import { CheckStatus, IdentityIdType, ManualCheck, Screening } from '@/types/screening';
import StatusBadge from '@/components/status-badge';
import MediaGallery from '@/components/media-gallery';
import MediaPicker, { MediaPreview, previewFromMedia } from '@/components/media-picker';
import { Button } from '@/components/ui/button';

const MANUAL_CHECKS: { key: ManualCheck; label: string }[] = [
  { key: 'employment', label: 'Employment' },
  { key: 'previousLandlord', label: 'Previous landlord' },
  { key: 'guarantor', label: 'Guarantor' },
];

const CHECK_STATUSES: { value: CheckStatus; label: string }[] = [
  { value: 'pending', label: 'Pending' },
  { value: 'passed', label: 'Passed' },
  { value: 'failed', label: 'Failed' },
  { value: 'not_applicable', label: 'Not applicable' },
];

const FIELD_LABELS = { first_name: 'First name', last_name: 'Last name', date_of_birth: 'Date of birth' };

const inputClass =
  'w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400';
const card = 'bg-black rounded-lg border border-white/10 p-6 mt-6';

type ChecksForm = Record<ManualCheck, { status: CheckStatus; note: string }>;

const toChecksForm = (screening: Screening): ChecksForm =>
  Object.fromEntries(
    MANUAL_CHECKS.map(({ key }) => [key, { status: screening[key].status, note: screening[key].note ?? '' }])
  ) as ChecksForm;

/**
 * Background screening of an applicant or tenant. Admins run the identity
 * check, record manual checks and decide; landlords see it read-only.
 */
export default function ScreeningPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [screening, setScreening] = useState<Screening | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [identity, setIdentity] = useState({ idType: 'nin' as IdentityIdType, idNumber: '' });
  const [checks, setChecks] = useState<ChecksForm | null>(null);
  const [documents, setDocuments] = useState<MediaPreview[]>([]);
  const [adminNotes, setAdminNotes] = useState('');
  const [decisionNote, setDecisionNote] = useState('');

  const load = useCallback((data: Screening) => {
    setScreening(data);
    setChecks(toChecksForm(data));
    setDocuments(data.documents.map(previewFromMedia));
    setAdminNotes(data.adminNotes ?? '');
  }, []);

  useEffect(() => {
    api
      .get<{ data: { screening: Screening } }>(urlBuilder.screenings.get(id))
      .then((response) => load(response.data.screening))
      .catch((err) => setError(getErrorMessage(err, 'Failed to load screening')));
  }, [id, load]);

  const run = async (request: () => Promise<{ data: { screening: Screening } }>, failure: string) => {
    setBusy(true);
    setError('');
    try {
      load((await request()).data.screening);
    } catch (err) {
      setError(getErrorMessage(err, failure));
    } finally {
      setBusy(false);
    }
  };

  const handleIdentityCheck = () => {
    if (!/^\d{11}$/.test(identity.idNumber)) {
      setError('Enter the 11-digit NIN or BVN');
      return;
    }
    run(async () => {
      const response = await api.post<{ data: { screening: Screening } }>(
        urlBuilder.screenings.identityCheck(id),
        identity
      );
      setIdentity((prev) => ({ ...prev, idNumber: '' }));
      return response;
    }, 'Identity check failed');
  };

  const handleSaveChecks = () =>
    run(async () => {
      const uploaded = await uploadFilesToCloudinary(documents.filter((d) => d.file).map((d) => d.file!));
      const kept = documents.filter((d) => d.media).map((d) => d.media!);
      return api.put<{ data: { screening: Screening } }>(urlBuilder.screenings.update(id), {
        ...checks,
        documents: [...kept, ...uploaded],
        adminNotes,
      });
    }, 'Failed to save checks');

  const handleDecide = (result: 'passed' | 'failed') =>
    run(
      () =>
        api.post<{ data: { screening: Screening } }>(urlBuilder.screenings.decide(id), {
          result,
          note: decisionNote || undefined,
        }),
      'Failed to save decision'
    );

  if (!screening) {
    return <p className="p-4 sm:p-6 lg:p-8 text-gray-400">{error || 'Loading screening...'}</p>;
  }

  const editable = isAdmin && screening.status === 'in_progress';

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl">
      <button
        onClick={() => router.back()}
        className="inline-flex items-center text-gray-400 hover:text-white transition-colors mb-4"
      >
        <ArrowLeft size={16} className="mr-2" />
        Back
      </button>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Screening: {screening.subject.firstName} {screening.subject.lastName}
          </h1>
          <p className="text-gray-400 mt-1">
            {screening.property?.title} · {screening.application ? 'Applicant' : 'Tenant'} · {screening.subject.email}
            {screening.subject.dateOfBirth && ` · Born ${formatDate(screening.subject.dateOfBirth)}`}
          </p>
        </div>
        <StatusBadge status={screening.status} />
      </div>

      {error && <p className="text-red-500 mt-4">{error}</p>}

      {/* Identity */}
      <section className={card}>
        <h2 className="text-lg font-semibold text-white mb-4">Identity check</h2>
        {screening.identityChecks.length === 0 ? (
          <p className="text-gray-400 text-sm mb-4">No identity check has been run yet.</p>
        ) : (
          <div className="space-y-3 mb-4">
            {screening.identityChecks
              .slice()
              .reverse()
              .map((check) => (
                <div key={check.checkedAt} className="border border-white/10 rounded p-3 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-white">
                      {check.idType.toUpperCase()} ••••{check.idNumberLast4}
                      <span className="text-gray-500"> · {formatDate(check.checkedAt)} · via {check.provider}</span>
                    </p>
                    <StatusBadge status={check.status} />
                  </div>
                  {check.checks.length > 0 && (
                    <p className="text-gray-400 mt-1">
                      {check.checks
                        .map(
                          (c) =>
                            `${FIELD_LABELS[c.field]}: ${c.matched ? '✓ match' : '✗ no match'}${
                              c.confidence !== undefined ? ` (${c.confidence}%)` : ''
                            }`
                        )
                        .join(' · ')}
                    </p>
                  )}
                </div>
              ))}
          </div>
        )}
        {editable && (
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label className="block text-sm font-medium text-white mb-1">ID type</label>
              <select
                value={identity.idType}
                onChange={(e) => setIdentity((prev) => ({ ...prev, idType: e.target.value as IdentityIdType }))}
                className={inputClass}
              >
                <option value="nin" className="bg-black">
                  NIN
                </option>
                <option value="bvn" className="bg-black">
                  BVN
                </option>
              </select>
            </div>
            <div className="flex-1 min-w-48">
              <label className="block text-sm font-medium text-white mb-1">Number (11 digits)</label>
              <input
                value={identity.idNumber}
                onChange={(e) => setIdentity((prev) => ({ ...prev, idNumber: e.target.value.replace(/\D/g, '') }))}
                maxLength={11}
                inputMode="numeric"
                className={inputClass}
              />
            </div>
            <Button onClick={handleIdentityCheck} disabled={busy}>
              Run identity check
            </Button>
            <p className="w-full text-xs text-gray-500">
              Compares the name and date of birth above with the official record. Each check may be charged by the provider;
              only the last 4 digits are saved.
            </p>
          </div>
        )}
      </section>

      {/* Manual checks */}
      <section className={card}>
        <h2 className="text-lg font-semibold text-white mb-4">Background checks</h2>
        <div className="space-y-4">
          {MANUAL_CHECKS.map(({ key, label }) => (
            <div key={key} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-start">
              <p className="text-white text-sm pt-2">{label}</p>
              {editable && checks ? (
                <>
                  <select
                    value={checks[key].status}
                    onChange={(e) =>
                      setChecks({ ...checks, [key]: { ...checks[key], status: e.target.value as CheckStatus } })
                    }
                    className={inputClass}
                  >
                    {CHECK_STATUSES.map((status) => (
                      <option key={status.value} value={status.value} className="bg-black">
                        {status.label}
                      </option>
                    ))}
                  </select>
                  <input
                    value={checks[key].note}
                    onChange={(e) => setChecks({ ...checks, [key]: { ...checks[key], note: e.target.value } })}
                    className={`${inputClass} md:col-span-2`}
                    placeholder="Note (who you spoke to, what you saw)"
                  />
                </>
              ) : (
                <div className="md:col-span-3 text-sm text-gray-300 pt-2">
                  <StatusBadge status={screening[key].status} />
                  {screening[key].note && <span className="ml-2">{screening[key].note}</span>}
                </div>
              )}
            </div>
          ))}

          <div>
            <p className="text-white text-sm mb-2">Documents</p>
            {editable ? (
              <MediaPicker items={documents} onChange={setDocuments} accept="image/*,application/pdf" />
            ) : screening.documents.length === 0 ? (
              <p className="text-gray-400 text-sm">No documents.</p>
            ) : (
              <MediaGallery items={screening.documents.map(previewFromMedia)} />
            )}
          </div>

          <div>
            <p className="text-white text-sm mb-2">Notes</p>
            {editable ? (
              <textarea
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                rows={3}
                maxLength={5000}
                className={inputClass}
              />
            ) : (
              <p className="text-gray-300 text-sm whitespace-pre-wrap">{screening.adminNotes || '—'}</p>
            )}
          </div>

          {editable && (
            <Button onClick={handleSaveChecks} disabled={busy}>
              {busy ? 'Saving...' : 'Save checks'}
            </Button>
          )}
        </div>
      </section>

      {/* Decision */}
      <section className={card}>
        <h2 className="text-lg font-semibold text-white mb-4">Decision</h2>
        {screening.status !== 'in_progress' ? (
          <p className="text-gray-300 text-sm">
            <StatusBadge status={screening.status} />
            <span className="ml-2">
              {screening.decidedAt && formatDate(screening.decidedAt)}
              {screening.decisionNote && ` · ${screening.decisionNote}`}
            </span>
          </p>
        ) : editable ? (
          <div className="space-y-3">
            <textarea
              value={decisionNote}
              onChange={(e) => setDecisionNote(e.target.value)}
              rows={2}
              maxLength={2000}
              className={inputClass}
              placeholder="Reason (optional)"
            />
            <div className="flex gap-3">
              <Button onClick={() => handleDecide('passed')} disabled={busy}>
                Pass
              </Button>
              <Button variant="destructive" onClick={() => handleDecide('failed')} disabled={busy}>
                Fail
              </Button>
            </div>
            <p className="text-xs text-gray-500">Save your checks first. A decision can&apos;t be changed.</p>
          </div>
        ) : (
          <p className="text-gray-400 text-sm">PropEase is still screening.</p>
        )}
      </section>
    </div>
  );
}
