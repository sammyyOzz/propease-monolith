'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, User, Contact, FileText } from 'lucide-react';
import api, { getErrorMessage } from '@/lib/api';
import { urlBuilder } from '@/lib/query-builder';
import { isAuthenticated } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import StepIndicator from '@/components/step-indicator';
import TenantProfileFields, {
  TenantProfileSection,
  TenantProfileValues,
  emptyTenantProfile,
  validateTenantProfile,
} from '@/components/tenant-profile-fields';
import { Property } from '@/types/property';
import { Unit } from '@/types/unit';

const STEPS = [User, Contact, FileText];

export default function ApplyPage() {
  const router = useRouter();
  const params = useParams();
  const propertyId = params.propertyId as string;
  const unitId = params.unitId as string;

  const [property, setProperty] = useState<Property | null>(null);
  const [unit, setUnit] = useState<Unit | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [currentStep, setCurrentStep] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [profile, setProfile] = useState<TenantProfileValues>(emptyTenantProfile);
  const [desiredMoveInDate, setDesiredMoveInDate] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push(`/auth/login?next=${encodeURIComponent(`/apply/${propertyId}/${unitId}`)}`);
      return;
    }

    const load = async () => {
      try {
        const [propertyResponse, unitsResponse] = await Promise.all([
          api.get<{ data: { property: Property } }>(urlBuilder.properties.get(propertyId)),
          api.get<{ data: { units: Unit[] } }>(urlBuilder.units.available({ propertyId })),
        ]);
        setProperty(propertyResponse.data.property);
        setUnit(unitsResponse.data.units.find((u) => u._id === unitId) ?? null);
      } catch (err) {
        setError(getErrorMessage(err, 'Failed to load this unit'));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [propertyId, unitId, router]);

  const clearError = (key: string) => {
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handleFieldChange = (field: string, value: string) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
    clearError(field);
  };

  const handleNestedChange = (section: TenantProfileSection, field: string, value: string) => {
    setProfile((prev) => ({ ...prev, [section]: { ...prev[section], [field]: value } }));
    clearError(`${section}.${field}`);
  };

  const handleNext = () => {
    const step = currentStep === 1 ? 'personal' : 'contact';
    // The email comes from the applicant's account
    const newErrors = validateTenantProfile(step, profile, { requireEmail: false });
    setErrors(newErrors);
    if (Object.keys(newErrors).length === 0) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setError('');

    const applicationProfile: Partial<TenantProfileValues> = {
      ...profile,
      dateOfBirth: new Date(profile.dateOfBirth).toISOString(),
    };
    // The server takes the email from the applicant's account
    delete applicationProfile.email;
    // Drop the optional guarantor unless any of it was filled in
    if (!Object.values(profile.guarantor).some((v) => v.trim())) {
      delete applicationProfile.guarantor;
    }

    try {
      await api.post(urlBuilder.applications.create(), {
        unit: unitId,
        profile: applicationProfile,
        desiredMoveInDate: desiredMoveInDate ? new Date(desiredMoveInDate).toISOString() : undefined,
        message: message || undefined,
      });
      router.push('/dashboard');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to submit application'));
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="p-4 sm:p-6 lg:p-8 text-center py-12">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-400"></div>
        <p className="mt-4 text-gray-400">Loading...</p>
      </div>
    );
  }

  if (!unit) {
    return (
      <div className="p-4 sm:p-6 lg:p-8 text-center py-12">
        <p className="text-gray-400 text-lg">{error || 'This unit is no longer available.'}</p>
        <Link href={`/listings/${propertyId}`} className="text-yellow-400 hover:text-yellow-300 mt-4 inline-block">
          Back to listing
        </Link>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Apply to Rent</h1>
        <p className="text-gray-400 mt-1">
          {property?.title} — {unit.name}
        </p>
      </div>

      <StepIndicator steps={STEPS} currentStep={currentStep} />

      {error && (
        <div className="mb-4 bg-red-500/10 border border-red-500 text-red-500 px-4 py-3 rounded">
          {error}
        </div>
      )}

      <div className="bg-black border border-white/10 rounded-lg p-6">
        {currentStep < 3 ? (
          <TenantProfileFields
            step={currentStep === 1 ? 'personal' : 'contact'}
            value={profile}
            errors={errors}
            onFieldChange={handleFieldChange}
            onNestedChange={handleNestedChange}
            showEmail={false}
          />
        ) : (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-white mb-4">Application Details</h2>
            <div>
              <label className="block text-sm font-medium text-white mb-1">Desired Move-in Date</label>
              <input
                type="date"
                value={desiredMoveInDate}
                onChange={(e) => setDesiredMoveInDate(e.target.value)}
                className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-white mb-1">Message (optional)</label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={4}
                maxLength={1000}
                className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                placeholder="Anything you'd like the PropEase team to know"
              />
            </div>
          </div>
        )}

        <div className="flex gap-4 pt-6">
          {currentStep > 1 && (
            <Button
              type="button"
              onClick={() => setCurrentStep(currentStep - 1)}
              variant="outline"
              className="flex-1 py-3 px-4 border border-white/20 text-white rounded hover:bg-white/5 transition-colors"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          )}
          {currentStep < 3 ? (
            <Button
              type="button"
              onClick={handleNext}
              className="flex-1 py-3 px-4 bg-yellow-400 text-black font-semibold rounded hover:bg-yellow-300 transition-colors"
            >
              Next
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="flex-1 py-3 px-4 bg-yellow-400 text-black font-semibold rounded hover:bg-yellow-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {submitting ? 'Submitting...' : 'Submit Application'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
