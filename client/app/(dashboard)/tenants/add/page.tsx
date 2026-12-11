'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, User, Contact, FileText } from 'lucide-react';
import api from '@/lib/api';
import { urlBuilder } from '@/lib/query-builder';
import { Button } from '@/components/ui/button';
import StepIndicator from '@/components/step-indicator';
import TenantProfileFields, {
  TenantProfileValues,
  emptyTenantProfile,
  validateTenantProfile,
} from '@/components/tenant-profile-fields';

interface Property {
  _id: string;
  title: string;
}

interface Unit {
  _id: string;
  name: string;
}

interface FormErrors {
  [key: string]: string;
}

interface FormData extends TenantProfileValues {
  property: string;
  unit: string;
  leaseStartDate: string;
  leaseEndDate: string;
  moveInDate: string;
}

export default function AddTenantPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [properties, setProperties] = useState<Property[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [errors, setErrors] = useState<FormErrors>({});

  const [formData, setFormData] = useState<FormData>({
    ...emptyTenantProfile,
    property: '',
    unit: '',
    leaseStartDate: '',
    leaseEndDate: '',
    moveInDate: '',
  });

  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const response = await api.get<{ success: boolean; data: { data: Property[] } }>(
          urlBuilder.properties.mine()
        );
        setProperties(response.data.data);
      } catch (err: any) {
        setError('Failed to load properties');
      }
    };
    fetchProperties();
  }, []);

  useEffect(() => {
    if (formData.property) {
      const fetchUnits = async () => {
        try {
          const response = await api.get<{ success: boolean; data: { units: Unit[] } }>(
            urlBuilder.units.vacant({ propertyId: formData.property })
          );
          setUnits(response.data.units);
        } catch (err: any) {
          setError('Failed to load units');
        }
      };
      fetchUnits();
    } else {
      setUnits([]);
    }
  }, [formData.property]);

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleNestedChange = (section: keyof FormData, field: string, value: string) => {
    setFormData((prev) => {
      const sectionData = prev[section] as Record<string, string>;
      return {
        ...prev,
        [section]: { ...sectionData, [field]: value },
      };
    });
    if (errors[`${section}.${field}`]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[`${section}.${field}`];
        return next;
      });
    }
  };

  const validateStep1 = (): boolean => {
    const newErrors = validateTenantProfile('personal', formData);
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = (): boolean => {
    const newErrors = validateTenantProfile('contact', formData);
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep3 = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.property) {
      newErrors.property = 'Property is required';
    }

    if (!formData.unit) {
      newErrors.unit = 'Unit is required';
    }

    if (!formData.leaseStartDate) {
      newErrors.leaseStartDate = 'Lease start date is required';
    }

    if (!formData.leaseEndDate) {
      newErrors.leaseEndDate = 'Lease end date is required';
    } else if (formData.leaseStartDate && formData.leaseEndDate) {
      const start = new Date(formData.leaseStartDate);
      const end = new Date(formData.leaseEndDate);
      if (end <= start) {
        newErrors.leaseEndDate = 'Lease end date must be after start date';
      }
    }

    if (!formData.moveInDate) {
      newErrors.moveInDate = 'Move in date is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (currentStep === 1 && validateStep1()) {
      setCurrentStep(2);
    } else if (currentStep === 2 && validateStep2()) {
      setCurrentStep(3);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    if (!validateStep3()) return;

    setLoading(true);
    setError('');

    try {
      const payload = {
        ...formData,
        dateOfBirth: new Date(formData.dateOfBirth).toISOString(),
        leaseStartDate: new Date(formData.leaseStartDate).toISOString(),
        leaseEndDate: new Date(formData.leaseEndDate).toISOString(),
        moveInDate: new Date(formData.moveInDate).toISOString(),
      };

      await api.post(urlBuilder.tenants.create(), payload);
      router.push('/tenants');
    } catch (err: any) {
      setError(err.message || 'Failed to create tenant');
      setLoading(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Add Tenant</h1>
        <p className="text-gray-400 mt-1">Create a new tenant record</p>
      </div>

      <StepIndicator steps={[User, Contact, FileText]} currentStep={currentStep} />

      {error && (
        <div className="mb-4 bg-red-500/10 border border-red-500 text-red-500 px-4 py-3 rounded">
          {error}
        </div>
      )}

      <div className="bg-black border border-white/10 rounded-lg p-6">
        {currentStep === 1 && (
          <TenantProfileFields
            step="personal"
            value={formData}
            errors={errors}
            onFieldChange={handleChange}
            onNestedChange={handleNestedChange}
          />
        )}

        {currentStep === 2 && (
          <TenantProfileFields
            step="contact"
            value={formData}
            errors={errors}
            onFieldChange={handleChange}
            onNestedChange={handleNestedChange}
          />
        )}

        {currentStep === 3 && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-white mb-4">Lease Information</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-white mb-1">Property *</label>
                <select
                  value={formData.property}
                  onChange={(e) => handleChange('property', e.target.value)}
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                >
                  <option value="" className="bg-black">Select property</option>
                  {properties.map((p) => (
                    <option key={p._id} value={p._id} className="bg-black">{p.title}</option>
                  ))}
                  {properties.length === 0 && (
                    <option disabled className="bg-black">No properties available</option>
                  )}
                </select>
                {errors.property && <p className="text-xs text-red-500 mt-1">{errors.property}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-white mb-1">Unit *</label>
                <select
                  value={formData.unit}
                  onChange={(e) => handleChange('unit', e.target.value)}
                  disabled={!formData.property || units.length === 0}
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400 disabled:text-gray-400 disabled:cursor-not-allowed"
                >
                  <option value="" className="bg-black">Select unit</option>
                  {units.map((u) => (
                    <option key={u._id} value={u._id} className="bg-black">{u.name}</option>
                  ))}
                </select>
                {errors.unit && <p className="text-xs text-red-500 mt-1">{errors.unit}</p>}
                {!formData.property && (
                  <p className="text-xs text-gray-500 mt-1">Select a property first</p>
                )}
                {formData.property && units.length === 0 && (
                  <p className="text-xs text-gray-500 mt-1">No vacant units available</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-white mb-1">Lease Start Date *</label>
                <input
                  type="date"
                  value={formData.leaseStartDate}
                  onChange={(e) => handleChange('leaseStartDate', e.target.value)}
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                />
                {errors.leaseStartDate && <p className="text-xs text-red-500 mt-1">{errors.leaseStartDate}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-white mb-1">Lease End Date *</label>
                <input
                  type="date"
                  value={formData.leaseEndDate}
                  onChange={(e) => handleChange('leaseEndDate', e.target.value)}
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                />
                {errors.leaseEndDate && <p className="text-xs text-red-500 mt-1">{errors.leaseEndDate}</p>}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-1">Move In Date *</label>
              <input
                type="date"
                value={formData.moveInDate}
                onChange={(e) => handleChange('moveInDate', e.target.value)}
                className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
              {errors.moveInDate && <p className="text-xs text-red-500 mt-1">{errors.moveInDate}</p>}
            </div>
          </div>
        )}

        <div className="flex gap-4 pt-6 border-t border-white/10 mt-6">
          {currentStep > 1 && (
            <Button
              type="button"
              onClick={handleBack}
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
              disabled={loading}
              className="flex-1 py-3 px-4 bg-yellow-400 text-black font-semibold rounded hover:bg-yellow-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Submitting...' : 'Submit'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
