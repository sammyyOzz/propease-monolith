import api from "@/lib/api";
import { urlBuilder } from "@/lib/query-builder";
import { Property } from "@/types/property";
import { useState, useRef, useCallback, useEffect } from "react";

const CLOUDINARY_CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || '';
const CLOUDINARY_UPLOAD_PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || '';

const PROPERTY_TYPES = [
  { value: 'duplex', label: 'Duplex' },
  { value: 'shortlet', label: 'Shortlet' },
  { value: 'warehouse', label: 'Warehouse' },
  { value: 'high-rise-building', label: 'High Rise Building' },
  { value: 'penthouse', label: 'Penthouse' },
  { value: 'estate', label: 'Estate' },
];

const CATEGORIES = [
  { value: 'for-rent', label: 'For Rent' },
  { value: 'for-sale', label: 'For Sale' },
  { value: 'company-owned', label: 'Company Owned' },
  { value: 'third-party', label: 'Third Party' },
];

const AMENITIES_OPTIONS = [
  'Air Conditioning',
  'Water Heater',
  'WiFi',
  'Smart Lock',
  '24/7 Power',
  'CCTV',
  'Elevator',
  'Gym',
  'Swimming Pool',
  'Garden',
  'Parking',
  'Laundry Room',
  'Security',
  'Balcony',
  'Generator',
  'Solar Power',
  'Borehole',
  'Intercom',
  'Fire Alarm',
  'Waste Disposal',
];

const NIGERIA_STATES_LGAS: Record<string, string[]> = {
  "Abia": ["Aba North", "Aba South", "Arochukwu", "Bende", "Ikwuano", "Isiala Ngwa North", "Isiala Ngwa South", "Isuikwuato", "Obi Ngwa", "Ohafia", "Osisioma", "Ugwunagbo", "Ukwa East", "Ukwa West", "Umuahia North", "Umuahia South", "Umu Nneochi"],
  "Adamawa": ["Demsa", "Fufore", "Ganye", "Girei", "Gombi", "Guyuk", "Hong", "Jada", "Lamurde", "Madagali", "Maiha", "Mayo-Belwa", "Michika", "Mubi North", "Mubi South", "Numan", "Shelleng", "Song", "Toungo", "Yola North", "Yola South"],
  "Akwa Ibom": ["Abak", "Eastern Obolo", "Eket", "Esit Eket", "Essien Udim", "Etim Ekpo", "Etinan", "Ibeno", "Ibesikpo Asutan", "Ibiono Ibom", "Ika", "Ikono", "Ikot Abasi", "Ikot Ekpene", "Ini", "Itu", "Mbo", "Mkpat Enin", "Nsit Atai", "Nsit Ibom", "Nsit Ubium", "Obot Akara", "Okobo", "Onna", "Oron", "Oruk Anam", "Udung Uko", "Ukanafun", "Uruan", "Urue-Offong/Oruko", "Uyo"],
  "Anambra": ["Aguata", "Anambra East", "Anambra West", "Anaocha", "Awka North", "Awka South", "Ayamelum", "Dunukofia", "Ekwusigo", "Idemili North", "Idemili South", "Ihiala", "Njikoka", "Nnewi North", "Nnewi South", "Ogbaru", "Onitsha North", "Onitsha South", "Orumba North", "Orumba South", "Oyi"],
  "Bauchi": ["Alkaleri", "Bauchi", "Bogoro", "Damban", "Darazo", "Dass", "Gamawa", "Ganjuwa", "Giade", "Itas/Gadau", "Jama'are", "Katagum", "Kirfi", "Misau", "Ningi", "Shira", "Tafawa Balewa", "Toro", "Warji", "Zaki"],
  "Bayelsa": ["Brass", "Ekeremor", "Kolokuma/Opokuma", "Nembe", "Ogbia", "Sagbama", "Southern Ijaw", "Yenagoa"],
  "Benue": ["Ado", "Agatu", "Apa", "Buruku", "Gboko", "Guma", "Gwer East", "Gwer West", "Katsina-Ala", "Konshisha", "Kwande", "Logo", "Makurdi", "Obi", "Ogbadibo", "Ohimini", "Oju", "Okpokwu", "Otukpo", "Tarka", "Ukum", "Ushongo", "Vandeikya"],
  "Borno": ["Abadam", "Askira/Uba", "Bama", "Bayo", "Biu", "Chibok", "Damboa", "Dikwa", "Gubio", "Guzamala", "Gwoza", "Hawul", "Jere", "Kaga", "Kala/Balge", "Konduga", "Kukawa", "Kwaya Kusar", "Mafa", "Magumeri", "Maiduguri", "Marte", "Mobbar", "Monguno", "Ngala", "Nganzai", "Shani"],
  "Cross River": ["Abi", "Akamkpa", "Akpabuyo", "Bakassi", "Bekwarra", "Biase", "Boki", "Calabar Municipal", "Calabar South", "Etung", "Ikom", "Obanliku", "Obubra", "Obudu", "Odukpani", "Ogoja", "Yakurr", "Yala"],
  "Delta": ["Aniocha North", "Aniocha South", "Bomadi", "Burutu", "Ethiope East", "Ethiope West", "Ika North East", "Ika South", "Isoko North", "Isoko South", "Ndokwa East", "Ndokwa West", "Okpe", "Oshimili North", "Oshimili South", "Patani", "Sapele", "Udu", "Ughelli North", "Ughelli South", "Ukwuani", "Uvwie", "Warri North", "Warri South", "Warri South West"],
  "Ebonyi": ["Abakaliki", "Afikpo North", "Afikpo South", "Ebonyi", "Ezza North", "Ezza South", "Ikwo", "Ishielu", "Ivo", "Izzi", "Ohaukwu", "Onicha"],
  "Edo": ["Akoko-Edo", "Egor", "Esan Central", "Esan North-East", "Esan South-East", "Esan West", "Etsako Central", "Etsako East", "Etsako West", "Igueben", "Ikpoba-Okha", "Oredo", "Orhionmwon", "Ovia North-East", "Ovia South-West", "Owan East", "Owan West", "Uhunmwonde"],
  "Ekiti": ["Ado Ekiti", "Efon", "Ekiti East", "Ekiti South-West", "Ekiti West", "Emure", "Gbonyin", "Ido Osi", "Ijero", "Ikere", "Ikole", "Ilejemeje", "Irepodun/Ifelodun", "Ise/Orun", "Moba", "Oye"],
  "Enugu": ["Aninri", "Awgu", "Enugu East", "Enugu North", "Enugu South", "Ezeagu", "Igbo Etiti", "Igbo Eze North", "Igbo Eze South", "Isi Uzo", "Nkanu East", "Nkanu West", "Nsukka", "Oji River", "Udenu", "Udi", "Uzo Uwani"],
  "FCT": ["Abaji", "Abuja Municipal", "Bwari", "Gwagwalada", "Kuje", "Kwali"],
  "Gombe": ["Akko", "Balanga", "Billiri", "Dukku", "Funakaye", "Gombe", "Kaltungo", "Kwami", "Nafada", "Shongom", "Yamaltu/Deba"],
  "Imo": ["Aboh Mbaise", "Ahiazu Mbaise", "Ehime Mbano", "Ezinihitte", "Ideato North", "Ideato South", "Ihitte/Uboma", "Ikeduru", "Isiala Mbano", "Isu", "Mbaitoli", "Ngor Okpala", "Njaba", "Nkwerre", "Nwangele", "Obowo", "Oguta", "Ohaji/Egbema", "Okigwe", "Onuimo", "Orlu", "Orsu", "Oru East", "Oru West", "Owerri Municipal", "Owerri North", "Owerri West"],
  "Jigawa": ["Auyo", "Babura", "Biriniwa", "Birnin Kudu", "Buji", "Dutse", "Gagarawa", "Gumel", "Guri", "Gwaram", "Gwiwa", "Hadejia", "Jahun", "Kafin Hausa", "Kaugama", "Kazaure", "Kiri Kasama", "Kiyawa", "Maigatari", "Malam Madori", "Miga", "Ringim", "Roni", "Sule Tankarkar", "Taura", "Yankwashi"],
  "Kaduna": ["Birnin Gwari", "Chikun", "Giwa", "Igabi", "Ijuma", "Jaba", "Jema'a", "Kachia", "Kaduna North", "Kaduna South", "Kagarko", "Kajuru", "Kaura", "Kauru", "Kubau", "Kudan", "Lere", "Makarfi", "Sabon Gari", "Sanga", "Soba", "Zangon Kataf", "Zaria"],
  "Kano": ["Ajingi", "Albasu", "Bagwai", "Bebeji", "Bichi", "Bunkure", "Dala", "Dambatta", "Dawakin Kudu", "Dawakin Tofa", "Doguwa", "Fagge", "Gabasawa", "Garko", "Garun Mallam", "Gaya", "Gezawa", "Gwale", "Gwarzo", "Kabo", "Kano Municipal", "Karaye", "Kibiya", "Kiru", "Kumbotso", "Kunchi", "Kura", "Madobi", "Makoda", "Minjibir", "Nasarawa", "Rano", "Rimin Gado", "Rogo", "Shanono", "Sumaila", "Takai", "Tarauni", "Tofa", "Tsanyawa", "Tudun Wada", "Ungogo", "Warawa", "Wudil"],
  "Katsina": ["Bakori", "Batagarawa", "Batsari", "Baure", "Bindawa", "Charanchi", "Dandume", "Danja", "Dan Musa", "Daura", "Dutsi", "Dutsin Ma", "Faskari", "Funtua", "Ingawa", "Jibia", "Kafur", "Kaita", "Kankara", "Kankia", "Katsina", "Kurfi", "Kusada", "Mai'Adua", "Malumfashi", "Mani", "Mashi", "Matazu", "Musawa", "Rimi", "Sabuwa", "Safana", "Sandamu", "Zango"],
  "Kebbi": ["Aleiro", "Arewa Dandi", "Argungu", "Augie", "Bagudo", "Birnin Kebbi", "Bunza", "Dandi", "Fakai", "Gwandu", "Jega", "Kalgo", "Koko/Besse", "Maiyama", "Ngaski", "Sakaba", "Shanga", "Suru", "Wasagu/Danko", "Yauri", "Zuru"],
  "Kogi": ["Adavi", "Ajaokuta", "Ankpa", "Bassa", "Dekina", "Ibaji", "Idah", "Igalamela Odolu", "Ijumu", "Kabba/Bunu", "Kogi", "Lokoja", "Mopa Muro", "Ofu", "Ogori/Magongo", "Okehi", "Okene", "Olamaboro", "Omala", "Yagba East", "Yagba West"],
  "Kwara": ["Asa", "Baruten", "Edu", "Ekiti", "Ifelodun", "Ilorin East", "Ilorin South", "Ilorin West", "Irepodun", "Isin", "Kaiama", "Moro", "Offa", "Oke Ero", "Oyun", "Pategi"],
  "Lagos": ["Agege", "Ajeromi-Ifelodun", "Alimosho", "Amuwo-Odofin", "Apapa", "Badagry", "Epe", "Eti Osa", "Ibeju-Lekki", "Ifako-Ijaiye", "Ikeja", "Ikorodu", "Kosofe", "Lagos Island", "Lagos Mainland", "Mushin", "Ojo", "Oshodi-Isolo", "Shomolu", "Surulere"],
  "Nasarawa": ["Akwanga", "Awe", "Doma", "Karu", "Keana", "Keffi", "Kokona", "Lafia", "Nasarawa", "Nasarawa Eggon", "Obi", "Toto", "Wamba"],
  "Niger": ["Agaie", "Agwara", "Bida", "Borgu", "Bosso", "Chanchaga", "Edati", "Gbako", "Gurara", "Katcha", "Kontagora", "Lapai", "Lavun", "Magama", "Mariga", "Mashegu", "Mokwa", "Moya", "Paikoro", "Rafi", "Rijau", "Shiroro", "Suleja", "Tafa", "Wushishi"],
  "Ogun": ["Abeokuta North", "Abeokuta South", "Ado-Odo/Ota", "Egbado North", "Egbado South", "Ewekoro", "Ifo", "Ijebu East", "Ijebu North", "Ijebu North East", "Ijebu Ode", "Ikenne", "Imeko Afon", "Ipokia", "Obafemi Owode", "Odeda", "Odogbolu", "Ogun Waterside", "Remo North", "Shagamu"],
  "Ondo": ["Akoko North East", "Akoko North West", "Akoko South East", "Akoko South West", "Akure North", "Akure South", "Ese Odo", "Idanre", "Ifedore", "Ilaje", "Ile Oluji/Okeigbo", "Irele", "Odigbo", "Okitipupa", "Ondo East", "Ondo West", "Ose", "Owo"],
  "Osun": ["Aiyedaade", "Aiyedire", "Atakunmosa East", "Atakunmosa West", "Boluwaduro", "Boripe", "Ede North", "Ede South", "Egbedore", "Ejigbo", "Ife Central", "Ife East", "Ife North", "Ife South", "Ifedayo", "Ifelodun", "Ila", "Ilesa East", "Ilesa West", "Irepodun", "Irewole", "Isokan", "Iwo", "Obokun", "Odo Otin", "Ola Oluwa", "Olorunda", "Oriade", "Orolu", "Osogbo"],
  "Oyo": ["Afijio", "Akinyele", "Atiba", "Atisbo", "Egbeda", "Ibadan North", "Ibadan North-East", "Ibadan North-West", "Ibadan South-East", "Ibadan South-West", "Ibarapa Central", "Ibarapa East", "Ibarapa North", "Ido", "Irepo", "Iseyin", "Itesiwaju", "Iwajowa", "Kajola", "Lagelu", "Ogbomosho North", "Ogbomosho South", "Ogo Oluwa", "Olorunsogo", "Oluyole", "Ona Ara", "Orelope", "Ori Ire", "Oyo East", "Oyo West", "Saki East", "Saki West", "Surulere"],
  "Plateau": ["Barkin Ladi", "Bassa", "Bokkos", "Jos East", "Jos North", "Jos South", "Kanam", "Kanke", "Langtang North", "Langtang South", "Mangu", "Mikang", "Pankshin", "Qua'an Pan", "Riyom", "Shendam", "Wase"],
  "Rivers": ["Abua/Odual", "Ahoada East", "Ahoada West", "Akuku Toru", "Andoni", "Asari-Toru", "Bonny", "Degema", "Eleme", "Emohua", "Etche", "Gokana", "Ikwerre", "Khana", "Obio/Akpor", "Ogba/Egbema/Ndoni", "Ogu/Bolo", "Okrika", "Omuma", "Opobo/Nkoro", "Oyigbo", "Port Harcourt", "Tai"],
  "Sokoto": ["Binji", "Bodinga", "Dange Shuni", "Gada", "Goronyo", "Gudu", "Gwadabawa", "Illela", "Isa", "Kebbe", "Kware", "Rabah", "Sabon Birni", "Shagari", "Silame", "Sokoto North", "Sokoto South", "Tambuwal", "Tangaza", "Tureta", "Wamako", "Wurno", "Yabo"],
  "Taraba": ["Ardo Kola", "Bali", "Donga", "Gashaka", "Gassol", "Ibi", "Jalingo", "Karim Lamido", "Kurmi", "Lau", "Sardauna", "Takum", "Ussa", "Wukari", "Yorro", "Zing"],
  "Yobe": ["Bade", "Bursari", "Damaturu", "Fika", "Fune", "Geidam", "Gujba", "Gulani", "Jakusko", "Karasuwa", "Machina", "Nangere", "Nguru", "Potiskum", "Tarmuwa", "Yunusari", "Yusufari"],
  "Zamfara": ["Anka", "Bakura", "Birnin Magaji/Kiyaw", "Bukkuyum", "Bungudu", "Gummi", "Gusau", "Kaura Namoda", "Maradun", "Maru", "Shinkafi", "Talata Mafara", "Tsafe", "Zurmi"],
};

const NIGERIA_STATES = Object.keys(NIGERIA_STATES_LGAS).sort();

interface ImagePreview {
  id: string;
  file?: File;
  url: string;
  isExisting: boolean;
}

interface FormErrors {
  [key: string]: string;
}

function PropertyForm({
  property,
  onSuccess,
  onCancel
}: {
  property: Property | null;
  onSuccess: () => void;
  onCancel: () => void;
}) {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    title: property?.title || '',
    description: property?.description || '',
    price: property?.price?.toString() || '',
    propertyType: property?.propertyType || '',
    category: property?.category || '',
    country: property?.country || 'Nigeria',
    state: property?.state || '',
    lga: property?.lga || '',
    size: property?.size?.toString() || '',
    totalUnits: property?.totalUnits?.toString() || '',
    occupiedUnits: property?.occupiedUnits?.toString() || '',
    isAvailable: property?.isAvailable ?? true,
    amenities: property?.amenities || [],
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [imagePreviews, setImagePreviews] = useState<ImagePreview[]>(() => {
    if (property?.images && property.images.length > 0) {
      return property.images.map((url, index) => ({
        id: `existing-${index}-${Date.now()}`,
        url,
        isExisting: true,
      }));
    }
    return [];
  });
  const [removedExistingImages, setRemovedExistingImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-set totalUnits and occupiedUnits for single-unit property types
  useEffect(() => {
    const singleUnitTypes = ['shortlet', 'penthouse', 'warehouse'];
    if (singleUnitTypes.includes(formData.propertyType)) {
      setFormData((prev) => ({
        ...prev,
        totalUnits: '1',
        occupiedUnits: '0',
      }));
    }
  }, [formData.propertyType]);

  const handleChange = (field: string, value: string | boolean | string[]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error for this field when user changes it
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleStateChange = (state: string) => {
    setFormData((prev) => ({ ...prev, state, lga: '' }));
    if (errors.state || errors.lga) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.state;
        delete next.lga;
        return next;
      });
    }
  };

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newPreviews: ImagePreview[] = [];
    Array.from(files).forEach((file) => {
      const id = `new-${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
      newPreviews.push({
        id,
        file,
        url: URL.createObjectURL(file),
        isExisting: false,
      });
    });

    setImagePreviews((prev) => [...prev, ...newPreviews]);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, []);

  const removeImagePreview = useCallback((id: string) => {
    setImagePreviews((prev) => {
      const image = prev.find((img) => img.id === id);
      if (image) {
        if (image.isExisting) {
          setRemovedExistingImages((removed) => [...removed, image.url]);
        } else if (image.url.startsWith('blob:')) {
          URL.revokeObjectURL(image.url);
        }
      }
      return prev.filter((img) => img.id !== id);
    });
  }, []);

  const uploadImagesToCloudinary = async (files: File[]): Promise<string[]> => {
    const uploadPromises = files.map(async (file) => {
      const data = new FormData();
      data.append('file', file);
      data.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
        {
          method: 'POST',
          body: data,
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to upload image: ${file.name}`);
      }

      const result = await response.json();
      return result.secure_url as string;
    });

    return Promise.all(uploadPromises);
  };

  const validateStep1 = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    } else if (formData.title.trim().length < 3) {
      newErrors.title = 'Title must be at least 3 characters';
    }

    if (!formData.propertyType) {
      newErrors.propertyType = 'Property type is required';
    }

    if (!formData.category) {
      newErrors.category = 'Category is required';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    } else if (formData.description.trim().length < 10) {
      newErrors.description = 'Description must be at least 10 characters';
    }

    const singleUnitTypes = ['shortlet', 'penthouse', 'warehouse'];
    if (!singleUnitTypes.includes(formData.propertyType)) {
      if (formData.totalUnits.trim() && (isNaN(parseInt(formData.totalUnits, 10)) || parseInt(formData.totalUnits, 10) < 0)) {
        newErrors.totalUnits = 'Total units must be a valid number';
      }
      if (formData.occupiedUnits.trim() && (isNaN(parseInt(formData.occupiedUnits, 10)) || parseInt(formData.occupiedUnits, 10) < 0)) {
        newErrors.occupiedUnits = 'Occupied units must be a valid number';
      }
    }

    if (!formData.state) {
      newErrors.state = 'State is required';
    }

    if (!formData.lga) {
      newErrors.lga = 'LGA is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.size.trim()) {
      newErrors.size = 'Size is required';
    } else if (isNaN(parseFloat(formData.size)) || parseFloat(formData.size) < 0) {
      newErrors.size = 'Size must be a valid number';
    }

    if (!formData.price.trim()) {
      newErrors.price = 'Price is required';
    } else if (isNaN(parseFloat(formData.price)) || parseFloat(formData.price) < 0) {
      newErrors.price = 'Price must be a valid number';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep1()) {
      setCurrentStep(2);
    }
  };

  const handleBack = () => {
    setCurrentStep(1);
    setErrors({});
  };

  const addAmenity = (amenity: string) => {
    if (amenity && !formData.amenities.includes(amenity)) {
      handleChange('amenities', [...formData.amenities, amenity]);
    }
  };

  const removeAmenity = (amenity: string) => {
    handleChange('amenities', formData.amenities.filter((a) => a !== amenity));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validateStep2()) return;

    setError('');
    setLoading(true);

    try {
      let newImageUrls: string[] = [];

      const newFiles = imagePreviews
        .filter((img) => !img.isExisting && img.file)
        .map((img) => img.file!);

      if (newFiles.length > 0) {
        setUploadLoading(true);
        newImageUrls = await uploadImagesToCloudinary(newFiles);
        setUploadLoading(false);
      }

      const existingUrls = imagePreviews
        .filter((img) => img.isExisting)
        .map((img) => img.url);

      const allImageUrls = [...existingUrls, ...newImageUrls];

      const payload = {
        title: formData.title,
        description: formData.description,
        price: parseFloat(formData.price),
        propertyType: formData.propertyType,
        category: formData.category,
        country: formData.country,
        state: formData.state,
        lga: formData.lga,
        size: parseFloat(formData.size),
        totalUnits: formData.totalUnits ? parseInt(formData.totalUnits, 10) : undefined,
        occupiedUnits: formData.occupiedUnits ? parseInt(formData.occupiedUnits, 10) : undefined,
        amenities: formData.amenities,
        isAvailable: formData.isAvailable,
        images: allImageUrls.length > 0 ? allImageUrls : undefined,
        removedImages: removedExistingImages.length > 0 ? removedExistingImages : undefined,
      };

      if (property) {
        await api.put(urlBuilder.properties.update(property._id), payload);
      } else {
        await api.post(urlBuilder.properties.create(), payload);
      }

      onSuccess();
    } catch (err: any) {
      setError(err.message || 'Failed to save property');
    } finally {
      setLoading(false);
      setUploadLoading(false);
    }
  };

  const singleUnitTypes = ['shortlet', 'penthouse', 'warehouse'];
  const isSingleUnit = singleUnitTypes.includes(formData.propertyType);

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
      <div className="bg-black border border-white/10 rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-white">
              {property ? 'Edit Property' : 'Add New Property'}
            </h2>
            <button onClick={onCancel} className="text-gray-400 hover:text-white text-2xl leading-none">
              ×
            </button>
          </div>

          {/* Step indicator */}
          <div className="flex items-center gap-4 mb-6">
            <div className={`flex-1 py-2 px-3 rounded text-center text-sm font-medium transition-colors ${
              currentStep === 1 ? 'bg-yellow-400 text-black' : 'bg-white/10 text-gray-400'
            }`}>
              Step 1 of 2
            </div>
            <div className={`flex-1 py-2 px-3 rounded text-center text-sm font-medium transition-colors ${
              currentStep === 2 ? 'bg-yellow-400 text-black' : 'bg-white/10 text-gray-400'
            }`}>
              Step 2 of 2
            </div>
          </div>

          {error && (
            <div className="mb-4 bg-red-500/10 border border-red-500 text-red-500 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {currentStep === 1 && (
              <>
                <div>
                  <label className="block text-sm font-medium text-white mb-1">Title</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => handleChange('title', e.target.value)}
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    placeholder="Enter property title"
                  />
                  {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-white mb-1">Property Type</label>
                    <select
                      value={formData.propertyType}
                      onChange={(e) => handleChange('propertyType', e.target.value)}
                      className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    >
                      <option value="" className="bg-black">Select type</option>
                      {PROPERTY_TYPES.map((t) => (
                        <option key={t.value} value={t.value} className="bg-black">{t.label}</option>
                      ))}
                    </select>
                    {errors.propertyType && <p className="text-xs text-red-500 mt-1">{errors.propertyType}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-white mb-1">Category</label>
                    <select
                      value={formData.category}
                      onChange={(e) => handleChange('category', e.target.value)}
                      className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    >
                      <option value="" className="bg-black">Select category</option>
                      {CATEGORIES.map((c) => (
                        <option key={c.value} value={c.value} className="bg-black">{c.label}</option>
                      ))}
                    </select>
                    {errors.category && <p className="text-xs text-red-500 mt-1">{errors.category}</p>}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-1">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => handleChange('description', e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    placeholder="Describe the property"
                  />
                  {errors.description && <p className="text-xs text-red-500 mt-1">{errors.description}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-white mb-1">Total Units</label>
                    <input
                      type="number"
                      value={formData.totalUnits}
                      onChange={(e) => handleChange('totalUnits', e.target.value)}
                      min="0"
                      disabled={isSingleUnit}
                      readOnly={isSingleUnit}
                      className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400 disabled:text-gray-400 disabled:cursor-not-allowed"
                      placeholder={isSingleUnit ? '1' : 'Enter total units'}
                    />
                    {isSingleUnit && (
                      <p className="text-xs text-gray-500 mt-1">Not applicable</p>
                    )}
                    {errors.totalUnits && <p className="text-xs text-red-500 mt-1">{errors.totalUnits}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-white mb-1">Units Occupied</label>
                    <input
                      type="number"
                      value={formData.occupiedUnits}
                      onChange={(e) => handleChange('occupiedUnits', e.target.value)}
                      min="0"
                      disabled={isSingleUnit}
                      readOnly={isSingleUnit}
                      className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400 disabled:text-gray-400 disabled:cursor-not-allowed"
                      placeholder={isSingleUnit ? '0' : 'Enter occupied units'}
                    />
                    {isSingleUnit && (
                      <p className="text-xs text-gray-500 mt-1">Not applicable</p>
                    )}
                    {errors.occupiedUnits && <p className="text-xs text-red-500 mt-1">{errors.occupiedUnits}</p>}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-1">Country</label>
                  <input
                    type="text"
                    value={formData.country}
                    disabled
                    readOnly
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-gray-400 focus:outline-none cursor-not-allowed"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-white mb-1">State</label>
                    <select
                      value={formData.state}
                      onChange={(e) => handleStateChange(e.target.value)}
                      className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    >
                      <option value="" className="bg-black">Select state</option>
                      {NIGERIA_STATES.map((s) => (
                        <option key={s} value={s} className="bg-black">{s}</option>
                      ))}
                    </select>
                    {errors.state && <p className="text-xs text-red-500 mt-1">{errors.state}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-white mb-1">LGA</label>
                    <select
                      value={formData.lga}
                      onChange={(e) => handleChange('lga', e.target.value)}
                      disabled={!formData.state}
                      className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400 disabled:text-gray-400 disabled:cursor-not-allowed"
                    >
                      <option value="" className="bg-black">Select LGA</option>
                      {formData.state && NIGERIA_STATES_LGAS[formData.state]?.map((lga) => (
                        <option key={lga} value={lga} className="bg-black">{lga}</option>
                      ))}
                    </select>
                    {errors.lga && <p className="text-xs text-red-500 mt-1">{errors.lga}</p>}
                  </div>
                </div>

                <div className="flex items-center pt-2">
                  <input
                    type="checkbox"
                    id="isAvailable"
                    checked={formData.isAvailable}
                    onChange={(e) => handleChange('isAvailable', e.target.checked)}
                    className="h-4 w-4 text-yellow-400 focus:ring-yellow-400 border-white/10 rounded"
                  />
                  <label htmlFor="isAvailable" className="ml-2 text-sm text-white">
                    Available for rent/sale
                  </label>
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    type="button"
                    onClick={onCancel}
                    className="flex-1 py-3 px-4 border border-white/20 text-white rounded hover:bg-white/5 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="flex-1 py-3 px-4 bg-yellow-400 text-black font-semibold rounded hover:bg-yellow-300 transition-colors"
                  >
                    Next
                  </button>
                </div>
              </>
            )}

            {currentStep === 2 && (
              <>
                <div>
                  <label className="block text-sm font-medium text-white mb-1">Size (sqm)</label>
                  <input
                    type="number"
                    value={formData.size}
                    onChange={(e) => handleChange('size', e.target.value)}
                    min="0"
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    placeholder="Enter size in square meters"
                  />
                  {errors.size && <p className="text-xs text-red-500 mt-1">{errors.size}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-1">Price</label>
                  <input
                    type="number"
                    value={formData.price}
                    onChange={(e) => handleChange('price', e.target.value)}
                    min="0"
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    placeholder="Enter price"
                  />
                  {errors.price && <p className="text-xs text-red-500 mt-1">{errors.price}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-1">Amenities & Facilities</label>
                  <select
                    value=""
                    onChange={(e) => {
                      addAmenity(e.target.value);
                      e.target.value = '';
                    }}
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                  >
                    <option value="" className="bg-black">Select an amenity</option>
                    {AMENITIES_OPTIONS.map((a) => (
                      <option key={a} value={a} className="bg-black">{a}</option>
                    ))}
                  </select>

                  {formData.amenities.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {formData.amenities.map((amenity) => (
                        <span
                          key={amenity}
                          className="inline-flex items-center gap-1 px-2.5 py-1 bg-yellow-400/20 text-yellow-400 text-sm rounded-full"
                        >
                          {amenity}
                          <button
                            type="button"
                            onClick={() => removeAmenity(amenity)}
                            className="text-yellow-400 hover:text-white font-bold ml-1"
                            aria-label={`Remove ${amenity}`}
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-1">Images</label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-yellow-400 file:text-black hover:file:bg-yellow-300"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {property ? 'Select images to add to existing ones' : 'Select one or more images'}
                  </p>

                  {imagePreviews.length > 0 && (
                    <div className="mt-4 grid grid-cols-3 sm:grid-cols-4 gap-3">
                      {imagePreviews.map((image) => (
                        <div key={image.id} className="relative aspect-square group">
                          <img
                            src={image.url}
                            alt={image.isExisting ? 'Existing property image' : 'New image preview'}
                            className="w-full h-full object-cover rounded-lg border border-white/10"
                          />
                          <button
                            type="button"
                            onClick={() => removeImagePreview(image.id)}
                            className="absolute top-1 right-1 w-6 h-6 bg-black/70 hover:bg-red-500 text-white rounded-full flex items-center justify-center text-sm font-bold transition-colors"
                            aria-label="Remove image"
                          >
                            ×
                          </button>
                          {image.isExisting && (
                            <span className="absolute bottom-1 left-1 px-1.5 py-0.5 bg-black/60 text-xs text-white rounded">
                              Saved
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    type="button"
                    onClick={handleBack}
                    className="flex-1 py-3 px-4 border border-white/20 text-white rounded hover:bg-white/5 transition-colors"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={loading || uploadLoading}
                    className="flex-1 py-3 px-4 bg-yellow-400 text-black font-semibold rounded hover:bg-yellow-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {uploadLoading ? 'Uploading Images...' : loading ? 'Saving...' : (property ? 'Update Property' : 'Create Property')}
                  </button>
                </div>
              </>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}

export default PropertyForm;
