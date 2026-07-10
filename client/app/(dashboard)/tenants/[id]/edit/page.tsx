'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { ArrowLeft, ArrowRight, User, Contact, FileText } from 'lucide-react';
import api from '@/lib/api';
import { urlBuilder } from '@/lib/query-builder';
import { Button } from '@/components/ui/button';
import { NIGERIA_STATES, NIGERIA_STATES_LGAS } from '@/constants/property';

interface Property {
  _id: string;
  title: string;
}

interface Unit {
  _id: string;
  name: string;
  status?: string;
}

interface TenantData {
  _id: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: string;
  nationality: string;
  email: string;
  phone: string;
  residentialAddress: {
    country: string;
    state: string;
    lga: string;
  };
  emergencyContact: {
    firstName: string;
    lastName: string;
    relationship: string;
    phone: string;
    email: string;
  };
  guarantor?: {
    firstName: string;
    lastName: string;
    relationship: string;
    phone: string;
    email: string;
  };
  property: {
    _id: string;
    title: string;
  };
  unit: {
    _id: string;
    name: string;
  };
  leaseStartDate: string;
  leaseEndDate: string;
  moveInDate: string;
}

interface FormErrors {
  [key: string]: string;
}

interface FormData {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: string;
  nationality: string;
  email: string;
  phone: string;
  residentialAddress: {
    country: string;
    state: string;
    lga: string;
  };
  emergencyContact: {
    firstName: string;
    lastName: string;
    relationship: string;
    phone: string;
    email: string;
  };
  guarantor: {
    firstName: string;
    lastName: string;
    relationship: string;
    phone: string;
    email: string;
  };
  property: string;
  unit: string;
  leaseStartDate: string;
  leaseEndDate: string;
  moveInDate: string;
}

export default function EditTenantPage() {
  const router = useRouter();
  const params = useParams();
  const tenantId = params.id as string;

  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [properties, setProperties] = useState<Property[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [errors, setErrors] = useState<FormErrors>({});
  const [currentUnit, setCurrentUnit] = useState<Unit | null>(null);

  const [formData, setFormData] = useState<FormData>({
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    gender: '',
    nationality: '',
    email: '',
    phone: '',
    residentialAddress: {
      country: 'Nigeria',
      state: '',
      lga: '',
    },
    emergencyContact: {
      firstName: '',
      lastName: '',
      relationship: '',
      phone: '',
      email: '',
    },
    guarantor: {
      firstName: '',
      lastName: '',
      relationship: '',
      phone: '',
      email: '',
    },
    property: '',
    unit: '',
    leaseStartDate: '',
    leaseEndDate: '',
    moveInDate: '',
  });

  // Fetch tenant data and properties
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        // Fetch properties
        const propertiesResponse = await api.get<{ success: boolean; data: { data: Property[] } }>(
          urlBuilder.properties.mine()
        );
        setProperties(propertiesResponse.data.data);

        // Fetch tenant data
        const tenantResponse = await api.get<{ success: boolean; data: { tenant: TenantData } }>(
          urlBuilder.tenants.get(tenantId)
        );
        const tenant = tenantResponse.data.tenant;

        // Store current unit for reference
        setCurrentUnit(tenant.unit);

        // Populate form data
        setFormData({
          firstName: tenant.firstName,
          lastName: tenant.lastName,
          dateOfBirth: tenant.dateOfBirth.split('T')[0],
          gender: tenant.gender,
          nationality: tenant.nationality,
          email: tenant.email,
          phone: tenant.phone,
          residentialAddress: tenant.residentialAddress,
          emergencyContact: tenant.emergencyContact,
          guarantor: tenant.guarantor || {
            firstName: '',
            lastName: '',
            relationship: '',
            phone: '',
            email: '',
          },
          property: tenant.property._id,
          unit: tenant.unit._id,
          leaseStartDate: tenant.leaseStartDate.split('T')[0],
          leaseEndDate: tenant.leaseEndDate.split('T')[0],
          moveInDate: tenant.moveInDate.split('T')[0],
        });

        // Fetch vacant units including current unit
        if (tenant.property._id) {
          const unitsResponse = await api.get<{ success: boolean; data: { units: Unit[] } }>(
            urlBuilder.units.vacant({ propertyId: tenant.property._id })
          );
          // Add current unit to the list so it appears in the dropdown
          const vacantUnits = unitsResponse.data.units;
          const currentUnitInList = vacantUnits.find(u => u._id === tenant.unit._id);
          if (!currentUnitInList) {
            setUnits([...vacantUnits, tenant.unit]);
          } else {
            setUnits(vacantUnits);
          }
        }
      } catch (err: any) {
        setError(err.message || 'Failed to load tenant data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [tenantId]);

  // Fetch units when property changes (but exclude current unit from being cleared)
  useEffect(() => {
    if (formData.property && !loading) {
      const fetchUnits = async () => {
        try {
          const response = await api.get<{ success: boolean; data: { units: Unit[] } }>(
            urlBuilder.units.vacant({ propertyId: formData.property })
          );
          // If current unit belongs to this property, include it
          const vacantUnits = response.data.units;
          if (currentUnit && currentUnit._id === formData.unit) {
            const currentUnitInList = vacantUnits.find(u => u._id === currentUnit._id);
            if (!currentUnitInList) {
              setUnits([...vacantUnits, currentUnit]);
              return;
            }
          }
          setUnits(vacantUnits);
        } catch (err: any) {
          setError('Failed to load units');
        }
      };
      fetchUnits();
    } else if (!formData.property) {
      setUnits([]);
    }
  }, [formData.property, loading]);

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

  const handleStateChange = (state: string) => {
    handleNestedChange('residentialAddress', 'state', state);
    handleNestedChange('residentialAddress', 'lga', '');
  };

  const validateStep1 = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    }

    if (!formData.dateOfBirth) {
      newErrors.dateOfBirth = 'Date of birth is required';
    }

    if (!formData.gender) {
      newErrors.gender = 'Gender is required';
    }

    if (!formData.nationality.trim()) {
      newErrors.nationality = 'Nationality is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone is required';
    }

    if (!formData.residentialAddress.state) {
      newErrors['residentialAddress.state'] = 'State is required';
    }

    if (!formData.residentialAddress.lga) {
      newErrors['residentialAddress.lga'] = 'LGA is required';
    }

    if (!formData.emergencyContact.firstName.trim()) {
      newErrors['emergencyContact.firstName'] = 'Emergency contact first name is required';
    }

    if (!formData.emergencyContact.lastName.trim()) {
      newErrors['emergencyContact.lastName'] = 'Emergency contact last name is required';
    }

    if (!formData.emergencyContact.relationship.trim()) {
      newErrors['emergencyContact.relationship'] = 'Relationship is required';
    }

    if (!formData.emergencyContact.phone.trim()) {
      newErrors['emergencyContact.phone'] = 'Emergency contact phone is required';
    }

    if (!formData.emergencyContact.email.trim()) {
      newErrors['emergencyContact.email'] = 'Emergency contact email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.emergencyContact.email)) {
      newErrors['emergencyContact.email'] = 'Please enter a valid email';
    }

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

    setSaving(true);
    setError('');

    try {
      const payload = {
        ...formData,
        dateOfBirth: new Date(formData.dateOfBirth).toISOString(),
        leaseStartDate: new Date(formData.leaseStartDate).toISOString(),
        leaseEndDate: new Date(formData.leaseEndDate).toISOString(),
        moveInDate: new Date(formData.moveInDate).toISOString(),
      };

      await api.put(urlBuilder.tenants.update(tenantId), payload);
      router.push('/tenants');
    } catch (err: any) {
      setError(err.message || 'Failed to update tenant');
      setSaving(false);
    }
  };

  const stepIndicator = (
    <div className="flex items-center gap-4 mb-8">
      <div
        className={`flex items-center gap-2 py-2 px-4 rounded text-sm font-medium transition-colors ${
          currentStep === 1 ? 'bg-yellow-400 text-black' : 'bg-white/10 text-gray-400'
        }`}
      >
        <User className="w-4 h-4" />
        <span>Step 1 of 3</span>
      </div>
      <div
        className={`flex items-center gap-2 py-2 px-4 rounded text-sm font-medium transition-colors ${
          currentStep === 2 ? 'bg-yellow-400 text-black' : 'bg-white/10 text-gray-400'
        }`}
      >
        <Contact className="w-4 h-4" />
        <span>Step 2 of 3</span>
      </div>
      <div
        className={`flex items-center gap-2 py-2 px-4 rounded text-sm font-medium transition-colors ${
          currentStep === 3 ? 'bg-yellow-400 text-black' : 'bg-white/10 text-gray-400'
        }`}
      >
        <FileText className="w-4 h-4" />
        <span>Step 3 of 3</span>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-white">Edit Tenant</h1>
          <p className="text-gray-400 mt-1">Update tenant information</p>
        </div>
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400 mx-auto"></div>
          <p className="text-gray-400 mt-4">Loading tenant data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Edit Tenant</h1>
        <p className="text-gray-400 mt-1">Update tenant information</p>
      </div>

      {stepIndicator}

      {error && (
        <div className="mb-4 bg-red-500/10 border border-red-500 text-red-500 px-4 py-3 rounded">
          {error}
        </div>
      )}

      <div className="bg-black border border-white/10 rounded-lg p-6">
        {currentStep === 1 && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-white mb-4">Personal Information</h2>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-white mb-1">First Name *</label>
                <input
                  type="text"
                  value={formData.firstName}
                  onChange={(e) => handleChange('firstName', e.target.value)}
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                  placeholder="Enter first name"
                />
                {errors.firstName && <p className="text-xs text-red-500 mt-1">{errors.firstName}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-white mb-1">Last Name *</label>
                <input
                  type="text"
                  value={formData.lastName}
                  onChange={(e) => handleChange('lastName', e.target.value)}
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                  placeholder="Enter last name"
                />
                {errors.lastName && <p className="text-xs text-red-500 mt-1">{errors.lastName}</p>}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-white mb-1">Date of Birth *</label>
                <input
                  type="date"
                  value={formData.dateOfBirth}
                  onChange={(e) => handleChange('dateOfBirth', e.target.value)}
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                />
                {errors.dateOfBirth && <p className="text-xs text-red-500 mt-1">{errors.dateOfBirth}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-white mb-1">Gender *</label>
                <select
                  value={formData.gender}
                  onChange={(e) => handleChange('gender', e.target.value)}
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                >
                  <option value="" className="bg-black">Select gender</option>
                  <option value="male" className="bg-black">Male</option>
                  <option value="female" className="bg-black">Female</option>
                  <option value="other" className="bg-black">Other</option>
                </select>
                {errors.gender && <p className="text-xs text-red-500 mt-1">{errors.gender}</p>}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-1">Nationality *</label>
              <input
                type="text"
                value={formData.nationality}
                onChange={(e) => handleChange('nationality', e.target.value)}
                className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                placeholder="Enter nationality"
              />
              {errors.nationality && <p className="text-xs text-red-500 mt-1">{errors.nationality}</p>}
            </div>
          </div>
        )}

        {currentStep === 2 && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-white mb-4">Contact & Emergency Information</h2>

            <div className="space-y-4">
              <h3 className="text-lg font-medium text-white">Contact Information</h3>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-white mb-1">Email *</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    placeholder="Enter email address"
                  />
                  {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-1">Phone *</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => handleChange('phone', e.target.value)}
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    placeholder="Enter phone number"
                  />
                  {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone}</p>}
                </div>
              </div>

              <h4 className="text-sm font-medium text-gray-400 mt-4">Residential Address</h4>

              <div>
                <label className="block text-sm font-medium text-white mb-1">Country</label>
                <input
                  type="text"
                  value={formData.residentialAddress.country}
                  disabled
                  readOnly
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-gray-400 focus:outline-none cursor-not-allowed"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-white mb-1">State *</label>
                  <select
                    value={formData.residentialAddress.state}
                    onChange={(e) => handleStateChange(e.target.value)}
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                  >
                    <option value="" className="bg-black">Select state</option>
                    {NIGERIA_STATES.map((s) => (
                      <option key={s} value={s} className="bg-black">{s}</option>
                    ))}
                  </select>
                  {errors['residentialAddress.state'] && (
                    <p className="text-xs text-red-500 mt-1">{errors['residentialAddress.state']}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-1">LGA *</label>
                  <select
                    value={formData.residentialAddress.lga}
                    onChange={(e) => handleNestedChange('residentialAddress', 'lga', e.target.value)}
                    disabled={!formData.residentialAddress.state}
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400 disabled:text-gray-400 disabled:cursor-not-allowed"
                  >
                    <option value="" className="bg-black">Select LGA</option>
                    {formData.residentialAddress.state &&
                      NIGERIA_STATES_LGAS[formData.residentialAddress.state]?.map((lga) => (
                        <option key={lga} value={lga} className="bg-black">{lga}</option>
                      ))}
                  </select>
                  {errors['residentialAddress.lga'] && (
                    <p className="text-xs text-red-500 mt-1">{errors['residentialAddress.lga']}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-white/10">
              <h3 className="text-lg font-medium text-white">Emergency Contact</h3>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-white mb-1">First Name *</label>
                  <input
                    type="text"
                    value={formData.emergencyContact.firstName}
                    onChange={(e) => handleNestedChange('emergencyContact', 'firstName', e.target.value)}
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    placeholder="Enter first name"
                  />
                  {errors['emergencyContact.firstName'] && (
                    <p className="text-xs text-red-500 mt-1">{errors['emergencyContact.firstName']}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-1">Last Name *</label>
                  <input
                    type="text"
                    value={formData.emergencyContact.lastName}
                    onChange={(e) => handleNestedChange('emergencyContact', 'lastName', e.target.value)}
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    placeholder="Enter last name"
                  />
                  {errors['emergencyContact.lastName'] && (
                    <p className="text-xs text-red-500 mt-1">{errors['emergencyContact.lastName']}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-white mb-1">Relationship *</label>
                <input
                  type="text"
                  value={formData.emergencyContact.relationship}
                  onChange={(e) => handleNestedChange('emergencyContact', 'relationship', e.target.value)}
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                  placeholder="Enter relationship"
                />
                {errors['emergencyContact.relationship'] && (
                  <p className="text-xs text-red-500 mt-1">{errors['emergencyContact.relationship']}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-white mb-1">Phone *</label>
                  <input
                    type="tel"
                    value={formData.emergencyContact.phone}
                    onChange={(e) => handleNestedChange('emergencyContact', 'phone', e.target.value)}
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    placeholder="Enter phone number"
                  />
                  {errors['emergencyContact.phone'] && (
                    <p className="text-xs text-red-500 mt-1">{errors['emergencyContact.phone']}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-1">Email *</label>
                  <input
                    type="email"
                    value={formData.emergencyContact.email}
                    onChange={(e) => handleNestedChange('emergencyContact', 'email', e.target.value)}
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    placeholder="Enter email address"
                  />
                  {errors['emergencyContact.email'] && (
                    <p className="text-xs text-red-500 mt-1">{errors['emergencyContact.email']}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-white/10">
              <h3 className="text-lg font-medium text-white">Guarantor <span className="text-gray-400 text-sm">(Optional)</span></h3>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-white mb-1">First Name</label>
                  <input
                    type="text"
                    value={formData.guarantor.firstName}
                    onChange={(e) => handleNestedChange('guarantor', 'firstName', e.target.value)}
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    placeholder="Enter first name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-1">Last Name</label>
                  <input
                    type="text"
                    value={formData.guarantor.lastName}
                    onChange={(e) => handleNestedChange('guarantor', 'lastName', e.target.value)}
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    placeholder="Enter last name"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-white mb-1">Relationship</label>
                <input
                  type="text"
                  value={formData.guarantor.relationship}
                  onChange={(e) => handleNestedChange('guarantor', 'relationship', e.target.value)}
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                  placeholder="Enter relationship"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-white mb-1">Phone</label>
                  <input
                    type="tel"
                    value={formData.guarantor.phone}
                    onChange={(e) => handleNestedChange('guarantor', 'phone', e.target.value)}
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    placeholder="Enter phone number"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-1">Email</label>
                  <input
                    type="email"
                    value={formData.guarantor.email}
                    onChange={(e) => handleNestedChange('guarantor', 'email', e.target.value)}
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    placeholder="Enter email address"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {currentStep === 3 && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-white mb-4">Lease Information</h2>

            <div className="grid grid-cols-2 gap-4">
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

            <div className="grid grid-cols-2 gap-4">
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
              disabled={saving}
              className="flex-1 py-3 px-4 bg-yellow-400 text-black font-semibold rounded hover:bg-yellow-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {saving ? 'Saving...' : 'Update Tenant'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
