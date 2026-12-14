export interface LocationPreset {
  district: string;
  taluka: string;
  village: string;
  lat: number;
  lng: number;
}

export const MAHARASHTRA_DISTRICTS: Array<{ name: string; lat: number; lng: number; talukas: string[] }> = [
  { name: 'पुणे (Pune)', lat: 18.1512, lng: 74.5777, talukas: ['बारामती (Baramati)', 'इंदापूर (Indapur)', 'शिरूर (Shirur)', 'जुन्नर (Junnar)', 'हवेली (Haveli)'] },
  { name: 'नाशिक (Nashik)', lat: 20.0954, lng: 73.9277, talukas: ['निफाड (Niphad)', 'सिन्नर (Sinnar)', 'दिंडोरी (Dindori)', 'मालेगाव (Malegaon)'] },
  { name: 'कोल्हापूर (Kolhapur)', lat: 16.7364, lng: 74.6075, talukas: ['शिरोळ (Shirol)', 'करवीर (Karveer)', 'हातकणंगले (Hatkanangale)', 'कागल (Kagal)'] },
  { name: 'सातारा (Satara)', lat: 17.9912, lng: 74.4322, talukas: ['फलटण (Phaltan)', 'कराड (Karad)', 'वाई (Wai)', 'कोरेगाव (Koregaon)'] },
  { name: 'अहिल्यानगर (Ahilyanagar)', lat: 19.3924, lng: 74.6487, talukas: ['राहुरी (Rahuri)', 'संगमनेर (Sangamner)', 'कोपरगाव (Kopargaon)', 'नेवासा (Newasa)'] },
  { name: 'सोलापूर (Solapur)', lat: 18.4044, lng: 75.1972, talukas: ['करमाळा (Karmala)', 'माढा (Madha)', 'पंढरपूर (Pandharpur)', 'बार्शी (Barshi)'] },
  { name: 'सांगली (Sangli)', lat: 16.8524, lng: 74.5815, talukas: ['मिरज (Miraj)', 'वाळवा (Walwa)', 'तासगाव (Tasgaon)', 'खानापूर (Khanapur)'] },
  { name: 'छत्रपती संभाजीनगर (Sambhajinagar)', lat: 19.8762, lng: 75.3433, talukas: ['पैठण (Paithan)', 'गंगापूर (Gangapur)', 'सिल्लोड (Sillod)'] },
  { name: 'नागपूर (Nagpur)', lat: 21.1458, lng: 79.0882, talukas: ['काटोल (Katol)', 'सावनेर (Saoner)', 'रामटेक (Ramtek)'] },
  { name: 'अमरावती (Amravati)', lat: 20.932, lng: 77.7523, talukas: ['वरुड (Warud)', 'मोर्शी (Morshi)', 'अचलपूर (Achalpur)'] },
];

export const INDIAN_STATES = [
  'Maharashtra',
  'Karnataka',
  'Madhya Pradesh',
  'Gujarat',
  'Telangana',
  'Andhra Pradesh',
  'Rajasthan',
  'Uttar Pradesh',
  'Punjab',
  'Haryana',
];
