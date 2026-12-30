/**
 * Illustrative Phase 1 Dashboard Preview Data.
 * Clearly labeled as frontend UI previews—no live backend or admin operations are connected.
 */

export const FARMER_DASHBOARD_PREVIEW = {
  farmerName: 'Venkateshwar Rao',
  location: 'Bodhan Mandal, Nizamabad, Telangana',
  verificationLabel: 'Verified Sample Farmer',
  kpis: [
    { label: 'Active Listings', value: '4 Lots', note: 'Sample inventory' },
    { label: 'Pending Direct Orders', value: '7 Orders', note: 'Illustrative queue' },
    { label: 'Available Stock', value: '3,420 kg', note: 'Across 2 storehouses' },
    { label: 'Illustrative Monthly Value', value: '₹1,42,800', note: 'Direct farm-gate estimate' },
  ],
  listings: [
    { id: 'LOT-101', crop: 'Sona Masoori Rice', price: '₹42/kg', stock: '1,850 kg', status: 'Active' },
    { id: 'LOT-102', crop: 'Telangana Sona Brown Rice', price: '₹56/kg', stock: '540 kg', status: 'Active' },
    { id: 'LOT-103', crop: 'Whole Amber Wheat', price: '₹32/kg', stock: '830 kg', status: 'Low Stock' },
    { id: 'LOT-104', crop: 'Aged Paddy (Bulk Lot)', price: '₹39/kg', stock: '200 kg', status: 'Draft' },
  ],
  orders: [
    { id: 'ORD-2409', buyer: 'Ananya Sharma (Hyderabad)', item: 'Sona Masoori Rice · 25 kg', total: '₹1,050', stage: 'Ready for Dispatch' },
    { id: 'ORD-2408', buyer: 'Deccan Spice Kitchens (B2B)', item: 'Sona Masoori Rice · 500 kg', total: '₹19,500', stage: 'Pickup Scheduled' },
    { id: 'ORD-2405', buyer: 'Ramesh Goud (Secunderabad)', item: 'Whole Amber Wheat · 10 kg', total: '₹320', stage: 'Delivered' },
  ],
  earningsBreakdown: [
    { month: 'Aug 2026', directOrders: 18, value: '₹94,200' },
    { month: 'Sep 2026', directOrders: 24, value: '₹1,18,600' },
    { month: 'Oct 2026', directOrders: 29, value: '₹1,36,400' },
    { month: 'Nov 2026', directOrders: 32, value: '₹1,42,800' },
  ],
};

export const CUSTOMER_DASHBOARD_PREVIEW = {
  customerName: 'Ananya Sharma',
  city: 'Jubilee Hills, Hyderabad, Telangana',
  memberSince: 'Preview Profile · Phase 1',
  orders: [
    {
      id: 'DF-8821',
      date: '26 Nov 2026',
      farmer: 'Venkateshwar Rao · Nizamabad',
      items: 'Sona Masoori Rice (25 kg), Toor Dal (5 kg)',
      amount: '₹1,600',
      status: 'In Transit (Sample)',
    },
    {
      id: 'DF-8790',
      date: '14 Nov 2026',
      farmer: 'Padmavathi Devi · Warangal',
      items: 'White Jowar (10 kg), Whole Green Moong (3 kg)',
      amount: '₹674',
      status: 'Delivered (Sample)',
    },
    {
      id: 'DF-8744',
      date: '02 Nov 2026',
      farmer: 'Lakshmi Narayana · Nalgonda',
      items: 'Raw Pod Groundnuts (5 kg)',
      amount: '₹425',
      status: 'Delivered (Sample)',
    },
  ],
  savedProductIds: ['prod-sona-masoori', 'prod-toor-dal-nalgonda', 'prod-jowar-warangal'],
  deliveryAddress: 'Flat 402, Road No. 36, Jubilee Hills, Hyderabad, Telangana 500033',
  phonePlaceholder: '+91 98480 00000 (Sample)',
};

export const BUSINESS_DASHBOARD_PREVIEW = {
  businessName: 'Deccan Spice Kitchens & Provisions',
  businessType: 'Restaurant Group & Regional Retailer',
  location: 'Madhapur, Hyderabad, Telangana',
  kpis: [
    { label: 'Open Bulk Requests', value: '3 RFQs', note: 'Awaiting farmer quotes' },
    { label: 'Active Wholesale Orders', value: '2 Lots', note: '1,250 kg scheduled' },
    { label: 'Direct Farmer Partners', value: '6 Farms', note: 'Across 4 districts' },
    { label: 'Sample Quarter Spend', value: '₹4,86,000', note: 'Illustrative estimate' },
  ],
  bulkRequests: [
    {
      id: 'RFQ-508',
      commodity: 'Aged Sona Masoori Rice',
      quantity: '1,000 kg',
      preferredDistrict: 'Nizamabad',
      targetRate: '₹39/kg',
      status: 'Quotes Reviewing',
    },
    {
      id: 'RFQ-504',
      commodity: 'Unpolished Toor Dal',
      quantity: '400 kg',
      preferredDistrict: 'Nalgonda',
      targetRate: '₹102/kg',
      status: 'Farmer Matched',
    },
    {
      id: 'RFQ-499',
      commodity: 'Sun-Dried Yellow Maize',
      quantity: '2,000 kg',
      preferredDistrict: 'Khammam',
      targetRate: '₹22.50/kg',
      status: 'Pending Review',
    },
  ],
  wholesaleOrders: [
    {
      id: 'WS-912',
      supplier: 'Bodhan Paddy Growers Group',
      commodity: 'Sona Masoori Rice · 750 kg',
      value: '₹29,250',
      dispatch: 'Scheduled · 02 Dec 2026',
    },
    {
      id: 'WS-907',
      supplier: 'Miryalaguda Pulse Growers',
      commodity: 'Unpolished Toor Dal · 500 kg',
      value: '₹51,000',
      dispatch: 'Dispatched · Farm Weighbridge Verified',
    },
  ],
};

export const ADMIN_DASHBOARD_PREVIEW = {
  kpis: [
    { label: 'Sample Registered Users', value: '1,240', note: 'Illustrative preview count' },
    { label: 'Farmer Verifications Pending', value: '14', note: 'Land & identity review queue' },
    { label: 'Active Demo Listings', value: '10', note: 'Across 8 categories' },
    { label: 'Sample Orders Monitored', value: '86', note: 'Retail & wholesale combined' },
  ],
  verificationQueue: [
    { id: 'VER-301', farmer: 'Malleshwar Yadav', district: 'Medak', crops: 'Rice, Maize', submitted: '29 Nov 2026', status: 'Pending Inspection' },
    { id: 'VER-302', farmer: 'Swaroopa Rani', district: 'Adilabad', crops: 'Jowar, Pulses', submitted: '28 Nov 2026', status: 'Documents Uploaded' },
    { id: 'VER-303', farmer: 'Rajender Naik', district: 'Khammam', crops: 'Groundnuts, Fruits', submitted: '27 Nov 2026', status: 'Pending Call Check' },
  ],
  recentUsers: [
    { name: 'Venkateshwar Rao', role: 'Farmer', district: 'Nizamabad', status: 'Verified' },
    { name: 'Deccan Spice Kitchens', role: 'Business', district: 'Hyderabad', status: 'Active' },
    { name: 'Ananya Sharma', role: 'Customer', district: 'Hyderabad', status: 'Active' },
    { name: 'Padmavathi Devi', role: 'Farmer', district: 'Warangal', status: 'Verified' },
  ],
};
