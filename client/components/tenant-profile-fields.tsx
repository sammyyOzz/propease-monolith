import { NIGERIA_STATES, NIGERIA_STATES_LGAS } from '@/constants/property';

/**
 * Personal and contact details shared by tenant records and rental
 * applications (mirrors the server's tenant profile).
 */
export interface TenantProfileValues {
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
}

export type TenantProfileSection = 'residentialAddress' | 'emergencyContact' | 'guarantor';

/** "personal" = name, DOB, gender, nationality; "contact" = contact, address, emergency contact, guarantor */
export type TenantProfileStep = 'personal' | 'contact';

export const emptyTenantProfile: TenantProfileValues = {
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
};

export function validateTenantProfile(
  step: TenantProfileStep,
  value: TenantProfileValues,
  { requireEmail = true }: { requireEmail?: boolean } = {}
): Record<string, string> {
  const newErrors: Record<string, string> = {};

  if (step === 'personal') {
    if (!value.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }

    if (!value.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    }

    if (!value.dateOfBirth) {
      newErrors.dateOfBirth = 'Date of birth is required';
    }

    if (!value.gender) {
      newErrors.gender = 'Gender is required';
    }

    if (!value.nationality.trim()) {
      newErrors.nationality = 'Nationality is required';
    }
  } else {
    if (requireEmail) {
      if (!value.email.trim()) {
        newErrors.email = 'Email is required';
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email)) {
        newErrors.email = 'Please enter a valid email';
      }
    }

    if (!value.phone.trim()) {
      newErrors.phone = 'Phone is required';
    }

    if (!value.residentialAddress.state) {
      newErrors['residentialAddress.state'] = 'State is required';
    }

    if (!value.residentialAddress.lga) {
      newErrors['residentialAddress.lga'] = 'LGA is required';
    }

    if (!value.emergencyContact.firstName.trim()) {
      newErrors['emergencyContact.firstName'] = 'Emergency contact first name is required';
    }

    if (!value.emergencyContact.lastName.trim()) {
      newErrors['emergencyContact.lastName'] = 'Emergency contact last name is required';
    }

    if (!value.emergencyContact.relationship.trim()) {
      newErrors['emergencyContact.relationship'] = 'Relationship is required';
    }

    if (!value.emergencyContact.phone.trim()) {
      newErrors['emergencyContact.phone'] = 'Emergency contact phone is required';
    }

    if (!value.emergencyContact.email.trim()) {
      newErrors['emergencyContact.email'] = 'Emergency contact email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.emergencyContact.email)) {
      newErrors['emergencyContact.email'] = 'Please enter a valid email';
    }
  }

  return newErrors;
}

export default function TenantProfileFields({
  step,
  value,
  errors,
  onFieldChange,
  onNestedChange,
  showEmail = true,
}: {
  step: TenantProfileStep;
  value: TenantProfileValues;
  errors: Record<string, string>;
  onFieldChange: (field: string, value: string) => void;
  onNestedChange: (section: TenantProfileSection, field: string, value: string) => void;
  /** Hide when the email comes from the user's account (e.g. rental applications) */
  showEmail?: boolean;
}) {
  if (step === 'personal') {
    return (
      <div className="space-y-6">
        <h2 className="text-xl font-semibold text-white mb-4">Personal Information</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-white mb-1">First Name *</label>
            <input
              type="text"
              value={value.firstName}
              onChange={(e) => onFieldChange('firstName', e.target.value)}
              className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
              placeholder="Enter first name"
            />
            {errors.firstName && <p className="text-xs text-red-500 mt-1">{errors.firstName}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-white mb-1">Last Name *</label>
            <input
              type="text"
              value={value.lastName}
              onChange={(e) => onFieldChange('lastName', e.target.value)}
              className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
              placeholder="Enter last name"
            />
            {errors.lastName && <p className="text-xs text-red-500 mt-1">{errors.lastName}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-white mb-1">Date of Birth *</label>
            <input
              type="date"
              value={value.dateOfBirth}
              onChange={(e) => onFieldChange('dateOfBirth', e.target.value)}
              className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
            />
            {errors.dateOfBirth && <p className="text-xs text-red-500 mt-1">{errors.dateOfBirth}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-white mb-1">Gender *</label>
            <select
              value={value.gender}
              onChange={(e) => onFieldChange('gender', e.target.value)}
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
            value={value.nationality}
            onChange={(e) => onFieldChange('nationality', e.target.value)}
            className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
            placeholder="Enter nationality"
          />
          {errors.nationality && <p className="text-xs text-red-500 mt-1">{errors.nationality}</p>}
        </div>
      </div>
    );
  }

  return (
      <div className="space-y-6">
        <h2 className="text-xl font-semibold text-white mb-4">Contact & Emergency Information</h2>

        <div className="space-y-4">
          <h3 className="text-lg font-medium text-white">Contact Information</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {showEmail && (
              <div>
                <label className="block text-sm font-medium text-white mb-1">Email *</label>
                <input
                  type="email"
                  value={value.email}
                  onChange={(e) => onFieldChange('email', e.target.value)}
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                  placeholder="Enter email address"
                />
                {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-white mb-1">Phone *</label>
              <input
                type="tel"
                value={value.phone}
                onChange={(e) => onFieldChange('phone', e.target.value)}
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
              value={value.residentialAddress.country}
              disabled
              readOnly
              className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-gray-400 focus:outline-none cursor-not-allowed"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-white mb-1">State *</label>
              <select
                value={value.residentialAddress.state}
                onChange={(e) => {
                  onNestedChange('residentialAddress', 'state', e.target.value);
                  onNestedChange('residentialAddress', 'lga', '');
                }}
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
                value={value.residentialAddress.lga}
                onChange={(e) => onNestedChange('residentialAddress', 'lga', e.target.value)}
                disabled={!value.residentialAddress.state}
                className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400 disabled:text-gray-400 disabled:cursor-not-allowed"
              >
                <option value="" className="bg-black">Select LGA</option>
                {value.residentialAddress.state &&
                  NIGERIA_STATES_LGAS[value.residentialAddress.state]?.map((lga) => (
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-white mb-1">First Name *</label>
              <input
                type="text"
                value={value.emergencyContact.firstName}
                onChange={(e) => onNestedChange('emergencyContact', 'firstName', e.target.value)}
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
                value={value.emergencyContact.lastName}
                onChange={(e) => onNestedChange('emergencyContact', 'lastName', e.target.value)}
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
              value={value.emergencyContact.relationship}
              onChange={(e) => onNestedChange('emergencyContact', 'relationship', e.target.value)}
              className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
              placeholder="Enter relationship"
            />
            {errors['emergencyContact.relationship'] && (
              <p className="text-xs text-red-500 mt-1">{errors['emergencyContact.relationship']}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-white mb-1">Phone *</label>
              <input
                type="tel"
                value={value.emergencyContact.phone}
                onChange={(e) => onNestedChange('emergencyContact', 'phone', e.target.value)}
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
                value={value.emergencyContact.email}
                onChange={(e) => onNestedChange('emergencyContact', 'email', e.target.value)}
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-white mb-1">First Name</label>
              <input
                type="text"
                value={value.guarantor.firstName}
                onChange={(e) => onNestedChange('guarantor', 'firstName', e.target.value)}
                className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                placeholder="Enter first name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-1">Last Name</label>
              <input
                type="text"
                value={value.guarantor.lastName}
                onChange={(e) => onNestedChange('guarantor', 'lastName', e.target.value)}
                className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                placeholder="Enter last name"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-white mb-1">Relationship</label>
            <input
              type="text"
              value={value.guarantor.relationship}
              onChange={(e) => onNestedChange('guarantor', 'relationship', e.target.value)}
              className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
              placeholder="Enter relationship"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-white mb-1">Phone</label>
              <input
                type="tel"
                value={value.guarantor.phone}
                onChange={(e) => onNestedChange('guarantor', 'phone', e.target.value)}
                className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                placeholder="Enter phone number"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-1">Email</label>
              <input
                type="email"
                value={value.guarantor.email}
                onChange={(e) => onNestedChange('guarantor', 'email', e.target.value)}
                className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                placeholder="Enter email address"
              />
            </div>
          </div>
        </div>
      </div>
  );
}
