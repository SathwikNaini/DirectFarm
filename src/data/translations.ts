import type { LanguageCode } from '../types';

export interface TranslationDictionary {
  nav: {
    home: string;
    marketplace: string;
    forFarmers: string;
    forBusinesses: string;
    aboutUs: string;
    login: string;
    getStarted: string;
    cart: string;
  };
  hero: {
    eyebrow: string;
    headline: string;
    subheadline: string;
    primaryCta: string;
    secondaryCta: string;
    tagline: string;
    trustFarmers: string;
    trustPricing: string;
    trustDelivery: string;
    imageCaptionTitle: string;
    imageCaptionDistricts: string;
  };
  sections: {
    categoriesEyebrow: string;
    categoriesTitle: string;
    featuredProductsTitle: string;
    featuredProductsLiveEyebrow: string;
    featuredProductsFallbackBanner: string;
    featuredProductsExploreCta: string;
    portalsEyebrow: string;
    portalsTitle: string;
    howItWorksEyebrow: string;
    howItWorksTitle: string;
    howItWorksSubtitle: string;
    featuredFarmersEyebrow: string;
    featuredFarmersTitle: string;
    featuredFarmersCta: string;
    wholesaleTitle: string;
    testimonialsTitle: string;
  };
  portals: {
    farmer: {
      eyebrow: string;
      title: string;
      description: string;
      highlights: [string, string, string];
      cta: string;
      loginLabel: string;
    };
    customer: {
      eyebrow: string;
      title: string;
      description: string;
      highlights: [string, string, string];
      cta: string;
      loginLabel: string;
    };
    business: {
      eyebrow: string;
      title: string;
      description: string;
      highlights: [string, string, string];
      cta: string;
      loginLabel: string;
    };
  };
  howItWorks: {
    steps: [
      { number: string; title: string; description: string },
      { number: string; title: string; description: string },
      { number: string; title: string; description: string },
    ];
  };
  finalCta: {
    eyebrow: string;
    title: string;
    description: string;
    primaryCta: string;
    secondaryCta: string;
  };
  common: {
    viewAll: string;
    addToCart: string;
    addedToCart: string;
    verifiedFarmer: string;
    demoDataNotice: string;
    searchPlaceholder: string;
  };
  marketplace: {
    liveEyebrow: string;
    title: string;
    description: string;
    loadingHarvests: string;
    showingCount: string;
    fallbackNotice: string;
    filtersButton: string;
    filterOptions: string;
    close: string;
    filterHeading: string;
    reset: string;
    cropCategory: string;
    allCategories: string;
    districtLabel: string;
    allDistricts: string;
    maxPriceLabel: string;
    upToPrice: string;
    inStockOnly: string;
    inStockOnlyHint: string;
    priceNote: string;
    sortNewest: string;
    sortPriceAsc: string;
    sortPriceDesc: string;
    emptyTitle: string;
    emptyDescription: string;
    resetAllFilters: string;
    previous: string;
    next: string;
    pageSummary: string;
    outOfStock: string;
    unavailable: string;
    availablePrefix: string;
    minPrefix: string;
    samplePrice: string;
    farmGatePrice: string;
  };
  productDetail: {
    loading: string;
    notFoundTitle: string;
    notFoundDescription: string;
    serverErrorTitle: string;
    serverErrorDescription: string;
    backToMarketplace: string;
    sampleListing: string;
    liveCatalog: string;
    perKg: string;
    perQuintal: string;
    quintalNote: string;
    availableStock: string;
    minOrder: string;
    outOfStockNotice: string;
    belowMoqNotice: string;
    selectQuantity: string;
    estimatedTotal: string;
    addToCartQty: string;
    insufficientStockForMoq: string;
    wholesaleCta: string;
    harvestDetailsTitle: string;
    origin: string;
    harvestAndVariety: string;
    farmingPractice: string;
    packaging: string;
    quintalEquivalent: string;
    source: string;
    sourceDemo: string;
    sourceLive: string;
    directFromGrower: string;
    relatedTitle: string;
    relatedFallbackNote: string;
    viewAllListings: string;
    thumbnailAria: string;
  };
  forFarmers: {
    eyebrow: string;
    title: string;
    description: string;
    primaryCta: string;
    secondaryCta: string;
    trustItems: [string, string, string];
    imageCaptionTitle: string;
    imageCaptionSub: string;
    guaranteesEyebrow: string;
    guaranteesTitle: string;
    guarantees: Array<{ title: string; detail: string }>;
    onboardingEyebrow: string;
    onboardingTitle: string;
    steps: Array<{ step: string; title: string; description: string }>;
    ctaTitle: string;
    ctaDescription: string;
    ctaButton: string;
    ctaLoginLink: string;
  };
  forBusinesses: {
    eyebrow: string;
    title: string;
    description: string;
    primaryCta: string;
    secondaryCta: string;
    trustItems: [string, string, string];
    imageCaptionTitle: string;
    imageCaptionSub: string;
    mechanics: Array<{ tag: string; title: string; description: string }>;
    tableEyebrow: string;
    tableTitle: string;
    tableNote: string;
    tableNoticeBanner: string;
    colCommodity: string;
    colOrigin: string;
    colRate: string;
    colMoq: string;
    colStock: string;
    colDispatch: string;
    colAction: string;
    selectLot: string;
    rfqEyebrow: string;
    rfqTitle: string;
    rfqDescription: string;
    rfqValidatedTitle: string;
    rfqValidatedBody: string;
    fieldBusinessName: string;
    fieldBusinessPlaceholder: string;
    fieldContactName: string;
    fieldContactPlaceholder: string;
    fieldPhone: string;
    fieldPhonePlaceholder: string;
    fieldQty: string;
    fieldDistrict: string;
    fieldCommodity: string;
    fieldNotes: string;
    fieldNotesPlaceholder: string;
    errBusinessName: string;
    errContactName: string;
    errPhone: string;
    errQty: string;
    rfqDisclaimer: string;
    rfqSubmit: string;
    moqLabel: string;
  };
  about: {
    eyebrow: string;
    title: string;
    description: string;
    ctaMarketplace: string;
    ctaFarmer: string;
    ctaBusiness: string;
    imageCaptionTitle: string;
    imageCaptionSub: string;
    missionEyebrow: string;
    missionSectionTitle: string;
    missionLabel: string;
    missionText: string;
    visionLabel: string;
    visionText: string;
    corridorLabel: string;
    corridorDistricts: string;
    corridorNote: string;
    trustEyebrow: string;
    trustTitle: string;
    trustSubtitle: string;
    trustCards: Array<{ title: string; points: string[] }>;
    statusEyebrow: string;
    statusTitle: string;
    liveHeading: string;
    liveItems: string[];
    plannedHeading: string;
    plannedItems: string[];
    entryEyebrow: string;
    entryTitle: string;
    entryCustomer: {
      title: string;
      description: string;
      primaryCta: string;
      secondaryCta: string;
    };
    entryFarmer: {
      title: string;
      description: string;
      primaryCta: string;
      secondaryCta: string;
    };
    entryBusiness: {
      title: string;
      description: string;
      primaryCta: string;
      secondaryCta: string;
    };
  };
  footer: {
    taglineNote: string;
    corridorTag: string;
    marketplaceHeading: string;
    browseAllCrops: string;
    sonaMasooriRice: string;
    unpolishedPulses: string;
    wholesaleBulkLots: string;
    shoppingCart: string;
    companyHeading: string;
    sellAsFarmer: string;
    businessBuyers: string;
    aboutDirectFarm: string;
    createAccount: string;
    accountLogin: string;
    dashboardsHeading: string;
    farmerDashboard: string;
    customerDashboard: string;
    businessDashboard: string;
    officeHeading: string;
    officeHub: string;
    officeCorridor: string;
    copyright: string;
    footerNote: string;
  };
  categories: Record<string, { subtitle: string; keyDistricts: string }>;
  farmerCard: {
    verified: string;
    acres: string;
    yearsFarming: string;
    grows: string;
    viewDistrictLots: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, TranslationDictionary> = {
  en: {
    nav: {
      home: 'Home',
      marketplace: 'Marketplace',
      forFarmers: 'For Farmers',
      forBusinesses: 'For Businesses',
      aboutUs: 'About Us',
      login: 'Login',
      getStarted: 'Get Started',
      cart: 'Cart',
    },
    hero: {
      eyebrow: 'Telangana Direct Agricultural Marketplace',
      headline: 'From Farmers to Your Table.',
      subheadline:
        'Discover fresh, locally grown produce directly from verified Telangana farmers. Fair prices, transparent sourcing, and stronger connections.',
      primaryCta: 'Explore Marketplace',
      secondaryCta: 'Start Selling',
      tagline: 'From Farmers to Customers. Fair Prices. Direct Connections.',
      trustFarmers: 'Direct from verified farmers',
      trustPricing: 'Transparent per-kg pricing',
      trustDelivery: 'Delivery across Telangana',
      imageCaptionTitle: 'Telangana’s Agricultural Heartland',
      imageCaptionDistricts: 'Nizamabad · Karimnagar · Warangal · Khammam · Nalgonda',
    },
    sections: {
      categoriesEyebrow: 'Explore Categories',
      categoriesTitle: 'Shop by Harvest Category',
      featuredProductsTitle: 'Featured Telangana Harvests',
      featuredProductsLiveEyebrow: 'Live Marketplace Listings',
      featuredProductsFallbackBanner:
        'Showing sample products right now because no live inventory was returned from the server.',
      featuredProductsExploreCta: 'Explore Marketplace',
      portalsEyebrow: 'Built For Everyone In The Chain',
      portalsTitle: 'Three Dedicated DirectFarm Portals',
      howItWorksEyebrow: 'How DirectFarm Works',
      howItWorksTitle: 'How DirectFarm Works',
      howItWorksSubtitle:
        'A simple, transparent three-step process connecting Telangana farms directly to buyers.',
      featuredFarmersEyebrow: 'Sample Grower Directory · Telangana',
      featuredFarmersTitle: 'Meet Sample Telangana Growers',
      featuredFarmersCta: 'Learn about selling on DirectFarm',
      wholesaleTitle: 'Direct Wholesale for Businesses & Kitchens',
      testimonialsTitle: 'Voices from the Harvest Chain',
    },
    portals: {
      farmer: {
        eyebrow: 'For Farmers',
        title: 'Your Farm. Your Market. Your Growth.',
        description:
          'Publish your crops, manage live stock quantities, and accept orders directly from households and businesses.',
        highlights: [
          'Set your own harvest prices without middlemen deductions',
          'Add, edit, and manage live stock quantities anytime',
          'Receive and fulfill incoming orders directly from your dashboard',
        ],
        cta: 'Join as Farmer',
        loginLabel: 'Farmer Login',
      },
      customer: {
        eyebrow: 'For Customers',
        title: 'Fresh Food. Fair Prices. Direct Connections.',
        description:
          'Buy staples, pulses, millets, vegetables, and fruits directly from local growers with full village provenance.',
        highlights: [
          'Know the exact Telangana village, district, and harvest date',
          'Buy unpolished pulses, single-polish rice, and dryland millets',
          'Track every order live from Pending to Delivered',
        ],
        cta: 'Start Shopping',
        loginLabel: 'Customer Login',
      },
      business: {
        eyebrow: 'For Businesses',
        title: 'Smarter Sourcing for Your Business.',
        description:
          'Bulk procurement and direct farmer connections for restaurants, kirana stores, wholesalers, and institutional kitchens.',
        highlights: [
          'Source consistent bulk lots directly from regional growers',
          'Dedicated business buyer profile with optional GSTIN support',
          'Streamlined procurement across Nizamabad, Warangal, Khammam & Nalgonda',
        ],
        cta: 'Join as Business',
        loginLabel: 'Business Login',
      },
    },
    howItWorks: {
      steps: [
        {
          number: '01',
          title: 'Farmers list their produce',
          description:
            'Telangana growers publish fresh harvests, available quantities in kg, harvest dates, and direct farm-gate prices.',
        },
        {
          number: '02',
          title: 'Customers and businesses discover products',
          description:
            'Households, restaurants, and wholesalers filter by crop category, district origin, and price with clear minimum order quantities.',
        },
        {
          number: '03',
          title: 'Orders connect buyers directly with farmers',
          description:
            'Every order goes straight to the grower to accept, pack, ship, and deliver—keeping trade transparent and fair.',
        },
      ],
    },
    finalCta: {
      eyebrow: 'DirectFarm Telangana',
      title: 'Ready to build fairer agricultural trade together?',
      description:
        'Browse verified farm listings, place direct orders with transparent per-kg pricing, or register your farm or business account today.',
      primaryCta: 'Explore Marketplace',
      secondaryCta: 'Get Started',
    },
    common: {
      viewAll: 'View full marketplace',
      addToCart: 'Add to cart',
      addedToCart: 'Added to cart',
      verifiedFarmer: 'Verified Farmer',
      demoDataNotice: 'Sample Products — Illustrative demo listings & prices',
      searchPlaceholder: 'Search Sona Masoori, Jowar, Toor Dal, Nizamabad...',
    },
    marketplace: {
      liveEyebrow: 'DirectFarm Live Catalog · Telangana Harvests',
      title: 'Telangana Harvest Marketplace',
      description:
        'Browse direct farm listings across Rice, Jowar, Wheat, Maize, Pulses, Groundnuts, Vegetables, and Fruits with per-kilogram pricing and Telangana district provenance.',
      loadingHarvests: 'Loading harvests...',
      showingCount: 'Showing {shown} of {total} harvests',
      fallbackNotice:
        'Showing sample products right now because the live database could not be reached. Sample listings cannot be checked out.',
      filtersButton: 'Filters',
      filterOptions: 'Filter Options',
      close: 'Close',
      filterHeading: 'Filter Harvests',
      reset: 'Reset',
      cropCategory: 'Crop Category',
      allCategories: 'All Categories',
      districtLabel: 'Telangana District',
      allDistricts: 'All Telangana Districts',
      maxPriceLabel: 'Max Price per kg',
      upToPrice: 'Up to ₹{price}/kg',
      inStockOnly: 'In stock only',
      inStockOnlyHint: 'Hide zero-stock listings',
      priceNote: 'Direct farm-gate prices set by Telangana growers.',
      sortNewest: 'Sort: Newest Harvests',
      sortPriceAsc: 'Sort: Price Low to High',
      sortPriceDesc: 'Sort: Price High to Low',
      emptyTitle: 'No matching harvests found',
      emptyDescription:
        'Try broadening your district, category, or price ceiling to view available listings from Telangana farmers.',
      resetAllFilters: 'Reset all filters',
      previous: 'Previous',
      next: 'Next',
      pageSummary: 'Page {page} of {totalPages} ({total} listings)',
      outOfStock: 'Out of Stock',
      unavailable: 'Unavailable',
      availablePrefix: 'Available:',
      minPrefix: 'Min',
      samplePrice: 'Sample price',
      farmGatePrice: 'Farm-gate price',
    },
    productDetail: {
      loading: 'Loading harvest details...',
      notFoundTitle: 'Harvest listing not found',
      notFoundDescription:
        'This product listing does not exist, is currently unavailable, or has been archived.',
      serverErrorTitle: 'Unable to load listing',
      serverErrorDescription:
        'We could not reach the DirectFarm server to load this product. Please try again shortly.',
      backToMarketplace: 'Back to Marketplace',
      sampleListing: 'Sample Listing',
      liveCatalog: 'Live Catalog',
      perKg: 'per kg',
      perQuintal: 'per quintal',
      quintalNote: '1 quintal = 100 kg',
      availableStock: 'Available stock',
      minOrder: 'Minimum retail order',
      outOfStockNotice:
        'This harvest lot is currently out of stock. Check back soon or explore similar Telangana harvests.',
      belowMoqNotice:
        'Remaining stock is below the minimum order quantity for this listing.',
      selectQuantity: 'Select Quantity',
      estimatedTotal: 'Estimated Total',
      addToCartQty: 'Add {qty} {unit} to Cart',
      insufficientStockForMoq: 'Insufficient Stock for Min Order',
      wholesaleCta: 'Need 250 kg+ wholesale? Request bulk quote',
      harvestDetailsTitle: 'Harvest & Lot Details',
      origin: 'Origin',
      harvestAndVariety: 'Harvest & Variety',
      farmingPractice: 'Farming Practice',
      packaging: 'Packaging',
      quintalEquivalent: 'Quintal Equivalent (100 kg = 1 quintal)',
      source: 'Source',
      sourceDemo: 'Illustrative sample listing',
      sourceLive: 'Live DirectFarm listing',
      directFromGrower: 'Direct from Grower',
      relatedTitle: 'More Telangana Harvests',
      relatedFallbackNote: 'Showing sample related harvests because live recommendations could not be loaded.',
      viewAllListings: 'View all listings',
      thumbnailAria: 'View product image {index}',
    },
    forFarmers: {
      eyebrow: 'For Telangana Farmers & FPOs',
      title: 'Sell Your Harvest Direct. Keep Your Fair Value.',
      description:
        'DirectFarm gives farmers across Nizamabad, Karimnagar, Warangal, Khammam, Nalgonda, and neighboring districts a direct digital storefront to reach households, restaurants, and wholesale buyers without middlemen commissions.',
      primaryCta: 'Register as Farmer',
      secondaryCta: 'Farmer Login',
      trustItems: [
        'Zero middlemen commission cuts',
        'Live stock & order dashboard',
        'English & Telugu friendly',
      ],
      imageCaptionTitle: 'Verified Grower Network',
      imageCaptionSub: 'Built for family farms & FPOs across Telangana',
      guaranteesEyebrow: 'Why Farmers Choose Direct Selling',
      guaranteesTitle: 'Transparent Pricing & Full Control Over Listings',
      guarantees: [
        {
          title: 'Complete Price Autonomy',
          detail:
            'Growers decide their own per-kilogram and wholesale quintal rates. DirectFarm never forces distress auction pricing.',
        },
        {
          title: 'Transparent Inventory Control',
          detail:
            'Update stock availability as your harvest sells, set minimum order quantities, and manage retail and bulk lots from one dashboard.',
        },
        {
          title: 'Verified District Provenance',
          detail:
            'Buyers see your name, village, and Telangana district on every product page—building lasting trust and repeat seasonal customers.',
        },
        {
          title: 'Telugu & English Accessibility',
          detail:
            'Built with bilingual English and Telugu support so rural farming families can navigate listings and orders comfortably.',
        },
      ],
      onboardingEyebrow: 'Simple Onboarding',
      onboardingTitle: 'Start Selling in Three Straightforward Steps',
      steps: [
        {
          step: '01',
          title: 'Register & Verify Your Farm Profile',
          description:
            'Share your village, Telangana district, acreage, and farm name. Your grower profile is stored securely and connected directly to your listings.',
        },
        {
          step: '02',
          title: 'List Harvest Lots at Your Own Price',
          description:
            'Publish available stock in kilograms, specify harvest date and grade, and set per-kg pricing with complete control to edit, pause, or archive anytime.',
        },
        {
          step: '03',
          title: 'Accept Direct Orders & Dispatch',
          description:
            'Receive incoming customer orders straight in your Farmer Dashboard. Accept, pack, ship, and confirm delivery transparently.',
        },
      ],
      ctaTitle: 'Ready to start selling directly from your farm?',
      ctaDescription:
        'Create your live DirectFarm grower account today and publish your harvest listings in minutes.',
      ctaButton: 'Register as Farmer',
      ctaLoginLink: 'Already registered? Farmer Login',
    },
    forBusinesses: {
      eyebrow: 'For Retailers · Restaurants · Wholesalers · Food Processors',
      title: 'Direct Farm-Gate Wholesale Procurement Across Telangana',
      description:
        'Eliminate multi-layered wholesale brokerage. Source consistent multi-quintal lots of rice, jowar, maize, unpolished pulses, and groundnuts directly from Telangana growers with documented origin and clear minimum order quantities.',
      primaryCta: 'Register as Business',
      secondaryCta: 'Business Login',
      trustItems: [
        'Typical MOQs starting from 250 kg',
        'Single-origin Telangana lots',
        'Live business account & dashboard',
      ],
      imageCaptionTitle: 'Bulk Agricultural Commodities',
      imageCaptionSub: 'Nizamabad · Warangal · Khammam · Nalgonda',
      mechanics: [
        {
          tag: '01. Clear Minimum Order Quantities',
          title: 'Starting from 250 kg per Lot',
          description:
            'Each wholesale listing defines a clear MOQ (typically 250 kg to 1,000 kg) to make farm-gate packing and regional transport economical for both parties.',
        },
        {
          tag: '02. Structured Purchase Requests',
          title: 'Specify Volume & District Origin',
          description:
            'Prepare your target commodity, quantity, grade, and delivery district using our standardized bulk request format.',
        },
        {
          tag: '03. Single-Origin Consistency',
          title: 'Zero Mixed-Grade Blending',
          description:
            'Every lot carries district provenance, moisture notes, and cooperative details so restaurants and retailers receive uniform cooking quality.',
        },
      ],
      tableEyebrow: 'Sample Wholesale Lots · Illustrative Examples Only',
      tableTitle: 'Example Bulk Telangana Commodities',
      tableNote: 'Indicative sample rates — not live offers',
      tableNoticeBanner:
        'Business registration, the Business Dashboard, live Bulk RFQ creation, farmer quotation comparison, and linked-product quotation-to-order conversion are now live inside your Business Dashboard. The table and form below show illustrative sample data.',
      colCommodity: 'Commodity & Grade',
      colOrigin: 'Origin Cooperative',
      colRate: 'Indicative Rate',
      colMoq: 'MOQ',
      colStock: 'Sample Stock',
      colDispatch: 'Dispatch',
      colAction: 'Action',
      selectLot: 'Select lot',
      rfqEyebrow: 'Sample Format Preview · Sign In to Submit Live RFQs',
      rfqTitle: 'Preview a Bulk Purchase Request (RFQ)',
      rfqDescription:
        'Test the wholesale inquiry format below. To publish a live RFQ and receive farmer quotations, sign in to your Business Dashboard.',
      rfqValidatedTitle: 'RFQ format validated (sample preview — sign in to publish live)',
      rfqValidatedBody:
        'Prepared preview for {qty} kg of {commodity} from {business} (District: {district}, Mobile: {phone}). Publish live RFQs inside your Business Dashboard.',
      fieldBusinessName: 'Business / Restaurant Name',
      fieldBusinessPlaceholder: 'e.g. Deccan Spice Kitchens',
      fieldContactName: 'Contact Person',
      fieldContactPlaceholder: 'Full name',
      fieldPhone: 'Mobile Number (India)',
      fieldPhonePlaceholder: '+91 98765 43210',
      fieldQty: 'Required Quantity (kg)',
      fieldDistrict: 'Preferred District',
      fieldCommodity: 'Selected Commodity',
      fieldNotes: 'Quality or Packaging Notes (Optional)',
      fieldNotesPlaceholder:
        'Preferred bag size (25 kg / 50 kg), delivery frequency, or moisture requirements...',
      errBusinessName: 'Business name is required.',
      errContactName: 'Contact person name is required.',
      errPhone: 'Enter a valid 10-digit Indian mobile number.',
      errQty: 'Minimum wholesale request starts at 250 kg.',
      rfqDisclaimer: 'Client-side format preview only — publish live RFQs from your Business Dashboard.',
      rfqSubmit: 'Validate Bulk Request',
      moqLabel: 'MOQ',
    },
    about: {
      eyebrow: 'About DirectFarm · Telangana Launch',
      title: 'Rebuilding Trust Between Telangana Farms and Everyday Buyers.',
      description:
        'DirectFarm starts in Telangana—one of South India’s productive paddy, millet, pulse, and oilseed regions—with a clear goal: help farmers list produce directly and help buyers discover transparent harvests.',
      ctaMarketplace: 'Explore Marketplace',
      ctaFarmer: 'Register as Farmer',
      ctaBusiness: 'Register as Business',
      imageCaptionTitle: 'Telangana Launch Corridor',
      imageCaptionSub: 'Nizamabad · Karimnagar · Warangal · Khammam · Nalgonda',
      missionEyebrow: 'Purpose & Direction',
      missionSectionTitle: 'Our Mission & Vision',
      missionLabel: 'Mission',
      missionText:
        'Connect Telangana farmers directly with households, retailers, restaurants, and businesses, helping reduce dependence on intermediaries.',
      visionLabel: 'Vision',
      visionText:
        'Build a transparent and accessible agricultural marketplace where farmers can list their produce and buyers can discover available harvests.',
      corridorLabel: 'Initial Launch Corridor',
      corridorDistricts: 'Nizamabad · Karimnagar · Warangal · Khammam · Nalgonda',
      corridorNote:
        'Currently focused on our initial Telangana corridor—not nationwide operational coverage.',
      trustEyebrow: 'Factual Platform Capabilities',
      trustTitle: 'How DirectFarm Builds Trust',
      trustSubtitle:
        'Every safeguard below reflects functionality implemented in the platform today.',
      trustCards: [
        {
          title: 'Account Security',
          points: [
            'JWT access tokens kept in memory only',
            'Rotating HttpOnly refresh cookies',
            'Server-side role-based access control',
          ],
        },
        {
          title: 'Verification Status Tracking',
          points: [
            'Farmer & business statuses: PENDING, VERIFIED, REJECTED',
            'Status is stored and displayed on profiles',
            'Automated/admin approval workflows are not yet implemented',
          ],
        },
        {
          title: 'Transparent Product Information',
          points: [
            'Per-kilogram pricing and quintal conversion',
            'Available stock and minimum order quantity (MOQ)',
            'Village and Telangana district provenance',
          ],
        },
        {
          title: 'Inventory Protection',
          points: [
            'Transactional stock deduction during checkout',
            'Prevents orders exceeding available stock',
            'Automatic OUT_OF_STOCK status updates',
          ],
        },
        {
          title: 'Order Tracking Timeline',
          points: [
            'Live progression: PENDING → ACCEPTED → PACKED → SHIPPED → DELIVERED',
            'Clear REJECTED and CANCELLED outcomes',
            'Historical price and shipping address snapshots',
          ],
        },
        {
          title: 'Cash on Delivery (COD)',
          points: [
            'COD is the currently supported payment method',
            'Payment status updates to PAID on delivery confirmation',
            'Online payments, escrow, and refunds are not yet available',
          ],
        },
      ],
      statusEyebrow: 'Honest Product Roadmap',
      statusTitle: 'What’s Live Today vs. What’s Planned',
      liveHeading: 'Live Today',
      liveItems: [
        'Farmer, Customer, and Business registration & login',
        'Role-based authenticated dashboards',
        'Farmer product creation, editing, status & archiving',
        'Live marketplace catalog with real-time stock',
        'Category, district, price & in-stock-only filters',
        'Shopping cart and COD checkout',
        'Transactional stock deduction and restoration',
        'Customer, Business, and Farmer order management',
        'Live order status timeline',
        'Business Bulk RFQs, farmer quotations & linked-product order conversion',
      ],
      plannedHeading: 'Planned / Not Yet Available',
      plannedItems: [
        'Online payment gateway',
        'Escrow or payment protection',
        'Automated farmer/business verification approval',
        'Automatic order creation for generic (unlinked) RFQs',
        'Invoice generation',
        'Courier integration and guaranteed delivery',
        'Dispute resolution and buyer protection workflows',
      ],
      entryEyebrow: 'Get Started',
      entryTitle: 'Choose How You Want to Use DirectFarm',
      entryCustomer: {
        title: 'Explore as Customer',
        description:
          'Browse Telangana harvests with clear per-kg prices, farm origin, and live order tracking.',
        primaryCta: 'Explore Marketplace',
        secondaryCta: 'Customer Registration',
      },
      entryFarmer: {
        title: 'Join as Farmer',
        description:
          'Publish your crop listings, update live stock, and manage incoming orders from your dashboard.',
        primaryCta: 'Register as Farmer',
        secondaryCta: 'Farmer Login',
      },
      entryBusiness: {
        title: 'Join as Business',
        description:
          'Register your business profile, publish live bulk RFQs, compare farmer quotations, and manage orders.',
        primaryCta: 'Register as Business',
        secondaryCta: 'Business Login',
      },
    },
    footer: {
      taglineNote:
        'Launching first across Telangana districts to connect growers directly with households, retailers, restaurants, and wholesalers.',
      corridorTag: 'Telangana Launch Corridor · Direct farmer-to-buyer agricultural commerce.',
      marketplaceHeading: 'Marketplace',
      browseAllCrops: 'Browse All Crops',
      sonaMasooriRice: 'Sona Masoori Rice',
      unpolishedPulses: 'Unpolished Pulses',
      wholesaleBulkLots: 'Wholesale & Bulk Lots',
      shoppingCart: 'Shopping Cart',
      companyHeading: 'DirectFarm',
      sellAsFarmer: 'Sell as a Farmer',
      businessBuyers: 'Business Buyers',
      aboutDirectFarm: 'About DirectFarm',
      createAccount: 'Create Account',
      accountLogin: 'Account Login',
      dashboardsHeading: 'Dashboards',
      farmerDashboard: 'Farmer Dashboard',
      customerDashboard: 'Customer Dashboard',
      businessDashboard: 'Business Dashboard',
      officeHeading: 'Telangana Office',
      officeHub: 'Hyderabad Launch Hub, Telangana, India',
      officeCorridor: 'Initial corridor: Nizamabad, Karimnagar, Warangal, Khammam & Nalgonda',
      copyright: '© {year} DirectFarm Agricultural Commerce. All rights reserved.',
      footerNote: 'Telangana DirectFarm Platform · Direct Farmer-to-Buyer Marketplace.',
    },
    categories: {
      Rice: {
        subtitle: 'Sona Masoori & heritage single-polish paddy',
        keyDistricts: 'Nizamabad · Karimnagar',
      },
      Jowar: {
        subtitle: 'Rainfed white sorghum & traditional millets',
        keyDistricts: 'Warangal · Adilabad',
      },
      Wheat: {
        subtitle: 'Whole amber Sharbati & stone-mill ready grains',
        keyDistricts: 'Karimnagar · Medak',
      },
      Maize: {
        subtitle: 'Sun-dried yellow kernels for flour & bulk buyers',
        keyDistricts: 'Khammam · Karimnagar',
      },
      Pulses: {
        subtitle: 'Unpolished Toor Dal, Moong & farm-milled lentils',
        keyDistricts: 'Nalgonda · Warangal',
      },
      Groundnuts: {
        subtitle: 'Raw pod & oil-grade Telangana peanuts',
        keyDistricts: 'Nalgonda · Khammam',
      },
      Vegetables: {
        subtitle: 'Morning-harvested regional produce lots',
        keyDistricts: 'Ranga Reddy · Medak',
      },
      Fruits: {
        subtitle: 'Orchard-direct seasonal Telangana harvests',
        keyDistricts: 'Khammam · Nalgonda',
      },
    },
    farmerCard: {
      verified: 'Verified',
      acres: 'acres',
      yearsFarming: 'yrs farming',
      grows: 'Grows:',
      viewDistrictLots: 'View district lots',
    },
  },
  te: {
    nav: {
      home: 'హోమ్',
      marketplace: 'మార్కెట్‌ప్లేస్',
      forFarmers: 'రైతుల కోసం',
      forBusinesses: 'వ్యాపారాల కోసం',
      aboutUs: 'మా గురించి',
      login: 'లాగిన్',
      getStarted: 'ప్రారంభించండి',
      cart: 'కార్ట్',
    },
    hero: {
      eyebrow: 'తెలంగాణ ప్రత్యక్ష వ్యవసాయ మార్కెట్',
      headline: 'రైతుల నుండి మీ ఇంటి ప్లేటుకు.',
      subheadline:
        'ధృవీకరించబడిన తెలంగాణ రైతుల నుండి నేరుగా తాజా, స్థానికంగా పండించిన పంటలను పొందండి. న్యాయమైన ధరలు, పారదర్శక మూలాలు మరియు బలమైన అనుబంధాలు.',
      primaryCta: 'మార్కెట్‌ప్లేస్ చూడండి',
      secondaryCta: 'అమ్మకం ప్రారంభించండి',
      tagline: 'రైతుల నుండి వినియోగదారులకు. న్యాయమైన ధరలు. నేరుగా అనుబంధం.',
      trustFarmers: 'ధృవీకరించబడిన రైతుల నుండి నేరుగా',
      trustPricing: 'పారదర్శక కిలో ధరలు',
      trustDelivery: 'తెలంగాణ అంతటా డెలివరీ',
      imageCaptionTitle: 'తెలంగాణ వ్యవసాయ కేంద్రం',
      imageCaptionDistricts: 'నిజామాబాద్ · కరీంనగర్ · వరంగల్ · ఖమ్మం · నల్గొండ',
    },
    sections: {
      categoriesEyebrow: 'వర్గాలను అన్వేషించండి',
      categoriesTitle: 'పంట వర్గాల వారీగా చూడండి',
      featuredProductsTitle: 'తెలంగాణ ప్రధాన పంటలు',
      featuredProductsLiveEyebrow: 'లైవ్ మార్కెట్‌ప్లేస్ ఉత్పత్తులు',
      featuredProductsFallbackBanner:
        'ప్రస్తుతం సర్వర్ నుండి లైవ్ స్టాక్ అందుబాటులో లేనందున నమూనా ఉత్పత్తులను చూపుతున్నాము.',
      featuredProductsExploreCta: 'మార్కెట్‌ప్లేస్ చూడండి',
      portalsEyebrow: 'వ్యవసాయ గొలుసులోని అందరి కోసం',
      portalsTitle: 'మూడు ప్రత్యేక DirectFarm పోర్టల్స్',
      howItWorksEyebrow: 'DirectFarm ఎలా పనిచేస్తుంది',
      howItWorksTitle: 'డైరెక్ట్‌ఫార్మ్ ఎలా పనిచేస్తుంది',
      howItWorksSubtitle:
        'తెలంగాణ పొలాలను కొనుగోలుదారులతో నేరుగా కలిపే సులభమైన, పారదర్శక మూడు దశల ప్రక్రియ.',
      featuredFarmersEyebrow: 'నమూనా రైతు డైరెక్టరీ · తెలంగాణ',
      featuredFarmersTitle: 'తెలంగాణ రైతులను కలవండి',
      featuredFarmersCta: 'DirectFarm లో అమ్మకం గురించి తెలుసుకోండి',
      wholesaleTitle: 'వ్యాపారాలు మరియు హోల్‌సేల్ కొనుగోళ్లు',
      testimonialsTitle: 'నమూనా అభిప్రాయాలు',
    },
    portals: {
      farmer: {
        eyebrow: 'రైతుల కోసం',
        title: 'మీ పొలం. మీ మార్కెట్. మీ ఎదుగుదల.',
        description:
          'మీ పంటలను లిస్ట్ చేయండి, లైవ్ స్టాక్ నిర్వహించండి మరియు కుటుంబాలు, వ్యాపారాల నుండి నేరుగా ఆర్డర్లు స్వీకరించండి.',
        highlights: [
          'మధ్యవర్తుల కోత లేకుండా మీ పంట ధరను మీరే నిర్ణయించండి',
          'లైవ్ స్టాక్ పరిమాణాన్ని ఎప్పుడైనా జోడించండి, సవరించండి మరియు నిర్వహించండి',
          'మీ డ్యాష్‌బోర్డ్ నుండే నేరుగా ఆర్డర్లను స్వీకరించి పంపండి',
        ],
        cta: 'రైతుగా చేరండి',
        loginLabel: 'రైతు లాగిన్',
      },
      customer: {
        eyebrow: 'వినియోగదారుల కోసం',
        title: 'తాజా ఆహారం. న్యాయమైన ధరలు. నేరుగా అనుబంధం.',
        description:
          'పూర్తి గ్రామ మూల వివరాలతో స్థానిక రైతుల నుండి నేరుగా ధాన్యాలు, పప్పుధాన్యాలు, చిరుధాన్యాలు, కూరగాయలు మరియు పండ్లను కొనండి.',
        highlights: [
          'ఖచ్చితమైన తెలంగాణ గ్రామం, జిల్లా మరియు కోత తేదీ తెలుసుకోండి',
          'పాలిష్ చేయని పప్పుధాన్యాలు, సింగిల్-పాలిష్ బియ్యం మరియు చిరుధాన్యాలను కొనండి',
          'ప్రతి ఆర్డర్‌ను పెండింగ్ నుండి డెలివరీ వరకు లైవ్‌లో ట్రాక్ చేయండి',
        ],
        cta: 'షాపింగ్ ప్రారంభించండి',
        loginLabel: 'వినియోగదారు లాగిన్',
      },
      business: {
        eyebrow: 'వ్యాపారాల కోసం',
        title: 'మీ వ్యాపారానికి మెరుగైన కొనుగోళ్లు.',
        description:
          'రెస్టారెంట్లు, కిరాణా దుకాణాలు, హోల్‌సేల్ వ్యాపారులు మరియు సంస్థాగత వంటశాలల కోసం బల్క్ కొనుగోళ్లు మరియు నేరుగా రైతు అనుబంధం.',
        highlights: [
          'ప్రాంతీయ రైతుల నుండి నేరుగా స్థిరమైన బల్క్ లాట్లను పొందండి',
          'ఐచ్ఛిక GSTIN మద్దతుతో ప్రత్యేక వ్యాపార కొనుగోలుదారు ప్రొఫైల్',
          'నిజామాబాద్, వరంగల్, ఖమ్మం & నల్గొండ అంతటా సులభమైన సేకరణ',
        ],
        cta: 'వ్యాపారంగా చేరండి',
        loginLabel: 'వ్యాపార లాగిన్',
      },
    },
    howItWorks: {
      steps: [
        {
          number: '01',
          title: 'రైతులు తమ పంటలను లిస్ట్ చేస్తారు',
          description:
            'తెలంగాణ రైతులు తాజా పంటలు, కిలోలలో అందుబాటులో ఉన్న పరిమాణం, కోత తేదీలు మరియు నేరుగా పొలం ధరలను ప్రచురిస్తారు.',
        },
        {
          number: '02',
          title: 'వినియోగదారులు మరియు వ్యాపారాలు ఉత్పత్తులను కనుగొంటారు',
          description:
            'కుటుంబాలు, రెస్టారెంట్లు మరియు హోల్‌సేల్ వ్యాపారులు పంట వర్గం, జిల్లా మరియు ధర ఆధారంగా ఫిల్టర్ చేయవచ్చు.',
        },
        {
          number: '03',
          title: 'ఆర్డర్లు కొనుగోలుదారులను రైతులతో నేరుగా కలుపుతాయి',
          description:
            'ప్రతి ఆర్డర్ నేరుగా రైతుకు చేరుతుంది—అంగీకరించడం, ప్యాక్ చేయడం, పంపడం మరియు డెలివరీ పారదర్శకంగా జరుగుతుంది.',
        },
      ],
    },
    finalCta: {
      eyebrow: 'DirectFarm తెలంగాణ',
      title: 'కలిసి న్యాయమైన వ్యవసాయ వ్యాపారాన్ని నిర్మించడానికి సిద్ధంగా ఉన్నారా?',
      description:
        'ధృవీకరించబడిన రైతు లిస్టింగ్‌లను చూడండి, పారదర్శక కిలో ధరలతో నేరుగా ఆర్డర్ చేయండి లేదా ఈరోజే మీ రైతు/వ్యాపార ఖాతాను నమోదు చేసుకోండి.',
      primaryCta: 'మార్కెట్‌ప్లేస్ చూడండి',
      secondaryCta: 'ప్రారంభించండి',
    },
    common: {
      viewAll: 'మొత్తం మార్కెట్‌ప్లేస్ చూడండి',
      addToCart: 'కార్ట్‌లో వేయండి',
      addedToCart: 'కార్ట్‌లో చేర్చబడింది',
      verifiedFarmer: 'ధృవీకరించబడిన రైతు',
      demoDataNotice: 'నమూనా ఉత్పత్తులు — డెమో లిస్టింగ్‌లు మరియు ధరలు మాత్రమే',
      searchPlaceholder: 'సోనా మసూరి, జొన్నలు, కంది పప్పు, నిజామాబాద్ వెతకండి...',
    },
    marketplace: {
      liveEyebrow: 'DirectFarm లైవ్ కేటలాగ్ · తెలంగాణ పంటలు',
      title: 'తెలంగాణ పంటల మార్కెట్‌ప్లేస్',
      description:
        'బియ్యం, జొన్నలు, గోధుమలు, మొక్కజొన్న, పప్పుధాన్యాలు, వేరుశెనగ, కూరగాయలు మరియు పండ్లలో తెలంగాణ రైతుల ప్రత్యక్ష లిస్టింగ్‌లను చూడండి.',
      loadingHarvests: 'పంటలు లోడ్ అవుతున్నాయి...',
      showingCount: '{total} పంటలలో {shown} చూపబడుతున్నాయి',
      fallbackNotice:
        'లైవ్ డేటాబేస్ అందుబాటులో లేనందున ప్రస్తుతానికి నమూనా ఉత్పత్తులను చూపుతున్నాము. వీటిని చెక్‌అవుట్ చేయలేము.',
      filtersButton: 'ఫిల్టర్లు',
      filterOptions: 'ఫిల్టర్ ఎంపికలు',
      close: 'మూసివేయండి',
      filterHeading: 'పంటలను ఫిల్టర్ చేయండి',
      reset: 'రీసెట్',
      cropCategory: 'పంట వర్గం',
      allCategories: 'అన్ని వర్గాలు',
      districtLabel: 'తెలంగాణ జిల్లా',
      allDistricts: 'అన్ని తెలంగాణ జిల్లాలు',
      maxPriceLabel: 'కిలో గరిష్ట ధర',
      upToPrice: '₹{price}/కిలో వరకు',
      inStockOnly: 'స్టాక్‌లో ఉన్నవి మాత్రమే',
      inStockOnlyHint: 'స్టాక్ లేని లిస్టింగ్‌లను దాచు',
      priceNote: 'తెలంగాణ రైతులు నిర్ణయించిన నేరుగా పొలం ధరలు.',
      sortNewest: 'క్రమం: తాజా పంటలు',
      sortPriceAsc: 'క్రమం: ధర తక్కువ నుండి ఎక్కువ',
      sortPriceDesc: 'క్రమం: ధర ఎక్కువ నుండి తక్కువ',
      emptyTitle: 'సరిపోయే పంటలు కనుగొనబడలేదు',
      emptyDescription:
        'మరిన్ని తెలంగాణ రైతుల లిస్టింగ్‌లను చూడటానికి జిల్లా, వర్గం లేదా ధర పరిమితిని మార్చి ప్రయత్నించండి.',
      resetAllFilters: 'అన్ని ఫిల్టర్లను రీసెట్ చేయండి',
      previous: 'మునుపటి',
      next: 'తదుపరి',
      pageSummary: 'పేజీ {page} / {totalPages} ({total} లిస్టింగ్‌లు)',
      outOfStock: 'స్టాక్ లేదు',
      unavailable: 'అందుబాటులో లేదు',
      availablePrefix: 'అందుబాటులో:',
      minPrefix: 'కనీసం',
      samplePrice: 'నమూనా ధర',
      farmGatePrice: 'పొలం ధర',
    },
    productDetail: {
      loading: 'పంట వివరాలు లోడ్ అవుతున్నాయి...',
      notFoundTitle: 'పంట లిస్టింగ్ కనుగొనబడలేదు',
      notFoundDescription:
        'ఈ ఉత్పత్తి లిస్టింగ్ అందుబాటులో లేదు లేదా ఆర్కైవ్ చేయబడింది.',
      serverErrorTitle: 'లిస్టింగ్ లోడ్ చేయలేకపోయాము',
      serverErrorDescription:
        'ఈ ఉత్పత్తిని లోడ్ చేయడానికి DirectFarm సర్వర్‌ను సంప్రదించలేకపోయాము. దయచేసి కొద్దిసేపటి తర్వాత మళ్లీ ప్రయత్నించండి.',
      backToMarketplace: 'మార్కెట్‌ప్లేస్‌కు తిరిగి వెళ్లండి',
      sampleListing: 'నమూనా లిస్టింగ్',
      liveCatalog: 'లైవ్ కేటలాగ్',
      perKg: 'కిలోకు',
      perQuintal: 'క్వింటాల్‌కు',
      quintalNote: '1 క్వింటాల్ = 100 కిలోలు',
      availableStock: 'అందుబాటులో ఉన్న స్టాక్',
      minOrder: 'కనీస రిటైల్ ఆర్డర్',
      outOfStockNotice:
        'ఈ పంట లాట్ ప్రస్తుతం స్టాక్‌లో లేదు. త్వరలో మళ్లీ చూడండి లేదా ఇతర పంటలను అన్వేషించండి.',
      belowMoqNotice:
        'మిగిలిన స్టాక్ కనీస ఆర్డర్ పరిమాణం కంటే తక్కువగా ఉంది.',
      selectQuantity: 'పరిమాణాన్ని ఎంచుకోండి',
      estimatedTotal: 'అంచనా మొత్తం',
      addToCartQty: '{qty} {unit} కార్ట్‌లో వేయండి',
      insufficientStockForMoq: 'కనీస ఆర్డర్‌కు సరిపడా స్టాక్ లేదు',
      wholesaleCta: '250 కిలోల+ హోల్‌సేల్ కావాలా? బల్క్ కోట్ అడగండి',
      harvestDetailsTitle: 'పంట మరియు లాట్ వివరాలు',
      origin: 'మూలం',
      harvestAndVariety: 'కోత మరియు రకం',
      farmingPractice: 'వ్యవసాయ విధానం',
      packaging: 'ప్యాకేజింగ్',
      quintalEquivalent: 'క్వింటాల్ సమానం (100 కిలోలు = 1 క్వింటాల్)',
      source: 'మూలం రకం',
      sourceDemo: 'నమూనా డెమో లిస్టింగ్',
      sourceLive: 'లైవ్ DirectFarm లిస్టింగ్',
      directFromGrower: 'రైతు నుండి నేరుగా',
      relatedTitle: 'మరిన్ని తెలంగాణ పంటలు',
      relatedFallbackNote: 'లైవ్ సిఫార్సులు లోడ్ కానందున నమూనా పంటలను చూపుతున్నాము.',
      viewAllListings: 'అన్ని లిస్టింగ్‌లను చూడండి',
      thumbnailAria: 'ఉత్పత్తి చిత్రం {index} చూడండి',
    },
    forFarmers: {
      eyebrow: 'తెలంగాణ రైతులు & FPO ల కోసం',
      title: 'మీ పంటను నేరుగా అమ్మండి. న్యాయమైన ధరను పొందండి.',
      description:
        'నిజామాబాద్, కరీంనగర్, వరంగల్, ఖమ్మం, నల్గొండ మరియు పరిసర జిల్లాల రైతులకు మధ్యవర్తుల కమిషన్ లేకుండా నేరుగా కుటుంబాలు, రెస్టారెంట్లు మరియు హోల్‌సేల్ కొనుగోలుదారులను చేరుకునే డిజిటల్ ప్లాట్‌ఫామ్.',
      primaryCta: 'రైతుగా నమోదు చేసుకోండి',
      secondaryCta: 'రైతు లాగిన్',
      trustItems: [
        'మధ్యవర్తుల కమిషన్ కోత లేదు',
        'లైవ్ స్టాక్ & ఆర్డర్ డ్యాష్‌బోర్డ్',
        'తెలుగు & ఇంగ్లీష్‌లో సులభంగా',
      ],
      imageCaptionTitle: 'ధృవీకరించబడిన రైతు నెట్‌వర్క్',
      imageCaptionSub: 'తెలంగాణ కుటుంబ పొలాలు & FPO ల కోసం నిర్మించబడింది',
      guaranteesEyebrow: 'రైతులు నేరుగా అమ్మకాన్ని ఎందుకు ఎంచుకుంటారు',
      guaranteesTitle: 'పారదర్శక ధరలు & లిస్టింగ్‌లపై పూర్తి నియంత్రణ',
      guarantees: [
        {
          title: 'పూర్తి ధర స్వయం ప్రతిపత్తి',
          detail:
            'రైతులు తమ కిలో మరియు క్వింటాల్ ధరలను తామే నిర్ణయిస్తారు. DirectFarm తక్కువ వేలం ధరలను బలవంతం చేయదు.',
        },
        {
          title: 'పారదర్శక స్టాక్ నియంత్రణ',
          detail:
            'పంట అమ్ముడైనప్పుడు స్టాక్‌ను అప్‌డేట్ చేయండి, కనీస ఆర్డర్ పరిమాణాన్ని సెట్ చేయండి మరియు ఒకే డ్యాష్‌బోర్డ్ నుండి నిర్వహించండి.',
        },
        {
          title: 'ధృవీకరించబడిన జిల్లా మూలం',
          detail:
            'ప్రతి ఉత్పత్తి పేజీలో మీ పేరు, గ్రామం మరియు జిల్లా కనిపిస్తాయి—దీంతో కొనుగోలుదారుల నమ్మకం పెరుగుతుంది.',
        },
        {
          title: 'తెలుగు & ఇంగ్లీష్ అందుబాటు',
          detail:
            'గ్రామీణ రైతు కుటుంబాలు సులభంగా లిస్టింగ్‌లు మరియు ఆర్డర్లను నిర్వహించేందుకు ద్విభాషా మద్దతు.',
        },
      ],
      onboardingEyebrow: 'సులభమైన ఆన్‌బోర్డింగ్',
      onboardingTitle: 'మూడు సులభమైన దశల్లో అమ్మకం ప్రారంభించండి',
      steps: [
        {
          step: '01',
          title: 'మీ రైతు ప్రొఫైల్‌ను నమోదు చేసుకోండి',
          description:
            'మీ గ్రామం, జిల్లా, పొలం విస్తీర్ణం మరియు ఫార్మ్ పేరును నమోదు చేయండి. మీ ప్రొఫైల్ మీ లిస్టింగ్‌లతో సురక్షితంగా అనుసంధానమవుతుంది.',
        },
        {
          step: '02',
          title: 'మీ ధరతో పంట లాట్లను లిస్ట్ చేయండి',
          description:
            'కిలోలలో స్టాక్, కోత తేదీ మరియు గ్రేడ్‌ను నమోదు చేయండి. ఎప్పుడైనా ధరను సవరించడానికి లేదా ఆర్కైవ్ చేయడానికి పూర్తి నియంత్రణ ఉంటుంది.',
        },
        {
          step: '03',
          title: 'నేరుగా ఆర్డర్లను అంగీకరించి పంపండి',
          description:
            'మీ రైతు డ్యాష్‌బోర్డ్‌లోనే నేరుగా ఆర్డర్లను స్వీకరించండి. అంగీకరించి, ప్యాక్ చేసి, పంపి, డెలివరీని నిర్ధారించండి.',
        },
      ],
      ctaTitle: 'మీ పొలం నుండే నేరుగా అమ్మకం ప్రారంభించడానికి సిద్ధమా?',
      ctaDescription:
        'ఈరోజే మీ లైవ్ DirectFarm రైతు ఖాతాను సృష్టించి, కొన్ని నిమిషాల్లో మీ పంట లిస్టింగ్‌లను ప్రచురించండి.',
      ctaButton: 'రైతుగా నమోదు చేసుకోండి',
      ctaLoginLink: 'ఇప్పటికే ఖాతా ఉందా? రైతు లాగిన్',
    },
    forBusinesses: {
      eyebrow: 'రిటైలర్లు · రెస్టారెంట్లు · హోల్‌సేల్ వ్యాపారులు · ఫుడ్ ప్రాసెసర్లు',
      title: 'తెలంగాణ అంతటా పొలం నుండి నేరుగా హోల్‌సేల్ సేకరణ',
      description:
        'బహుళ-స్థాయి బ్రోకరేజీని తొలగించండి. స్పష్టమైన మూలం మరియు కనీస ఆర్డర్ పరిమాణాలతో బియ్యం, జొన్నలు, మొక్కజొన్న, పప్పుధాన్యాలు మరియు వేరుశెనగ బల్క్ లాట్లను నేరుగా తెలంగాణ రైతుల నుండి పొందండి.',
      primaryCta: 'వ్యాపారంగా నమోదు చేసుకోండి',
      secondaryCta: 'వ్యాపార లాగిన్',
      trustItems: [
        '250 కిలోల నుండి ప్రారంభమయ్యే MOQ',
        'సింగిల్-ఆరిజిన్ తెలంగాణ లాట్లు',
        'లైవ్ వ్యాపార ఖాతా & డ్యాష్‌బోర్డ్',
      ],
      imageCaptionTitle: 'బల్క్ వ్యవసాయ సరుకులు',
      imageCaptionSub: 'నిజామాబాద్ · వరంగల్ · ఖమ్మం · నల్గొండ',
      mechanics: [
        {
          tag: '01. స్పష్టమైన కనీస ఆర్డర్ పరిమాణాలు',
          title: 'లాట్‌కు 250 కిలోల నుండి ప్రారంభం',
          description:
            'ప్రతి హోల్‌సేల్ లిస్టింగ్‌లో ప్యాకింగ్ మరియు రవాణాకు అనుకూలంగా 250 కిలోల నుండి 1,000 కిలోల వరకు MOQ ఉంటుంది.',
        },
        {
          tag: '02. క్రమబద్ధమైన కొనుగోలు అభ్యర్థనలు',
          title: 'పరిమాణం & జిల్లాను ఎంచుకోండి',
          description:
            'మీకు కావలసిన సరుకు, పరిమాణం, గ్రేడ్ మరియు డెలివరీ జిల్లాను ప్రామాణిక బల్క్ రిక్వెస్ట్ ఫార్మాట్‌లో సిద్ధం చేయండి.',
        },
        {
          tag: '03. సింగిల్-ఆరిజిన్ నాణ్యత',
          title: 'కల్తీ లేని ఏకరూప లాట్లు',
          description:
            'ప్రతి లాట్‌కు జిల్లా మూలం, తేమ శాతం వివరాలు మరియు సహకార సంఘం సమాచారం ఉంటుంది.',
        },
      ],
      tableEyebrow: 'నమూనా హోల్‌సేల్ లాట్లు · ఉదాహరణలు మాత్రమే',
      tableTitle: 'తెలంగాణ బల్క్ సరుకుల ఉదాహరణలు',
      tableNote: 'నమూనా ధరలు — లైవ్ ఆఫర్లు కావు',
      tableNoticeBanner:
        'వ్యాపార నమోదు, వ్యాపార డ్యాష్‌బోర్డ్, లైవ్ బల్క్ RFQ సృష్టి, రైతు కొటేషన్ల పోలిక మరియు లింక్ చేసిన ఉత్పత్తుల ఆర్డర్ మార్పిడి ఇప్పుడు మీ వ్యాపార డ్యాష్‌బోర్డ్‌లో లైవ్‌లో ఉన్నాయి. క్రింది పట్టిక మరియు ఫారమ్ ఉదాహరణ డేటాను మాత్రమే చూపుతాయి.',
      colCommodity: 'సరుకు & గ్రేడ్',
      colOrigin: 'సహకార మూలం',
      colRate: 'నమూనా ధర',
      colMoq: 'MOQ',
      colStock: 'నమూనా స్టాక్',
      colDispatch: 'డిస్పాచ్',
      colAction: 'చర్య',
      selectLot: 'లాట్ ఎంచుకోండి',
      rfqEyebrow: 'నమూనా ఫార్మాట్ ప్రివ్యూ · లైవ్ RFQ కోసం లాగిన్ అవ్వండి',
      rfqTitle: 'బల్క్ కొనుగోలు అభ్యర్థనను (RFQ) ప్రివ్యూ చేయండి',
      rfqDescription:
        'క్రింది హోల్‌సేల్ విచారణ ఫార్మాట్‌ను పరీక్షించండి. లైవ్ RFQలను ప్రచురించి రైతుల కొటేషన్లను పొందడానికి మీ వ్యాపార డ్యాష్‌బోర్డ్‌కు లాగిన్ అవ్వండి.',
      rfqValidatedTitle: 'RFQ ఫార్మాట్ ధృవీకరించబడింది (ప్రివ్యూ మాత్రమే — లైవ్ కోసం లాగిన్ అవ్వండి)',
      rfqValidatedBody:
        '{business} నుండి {commodity} ({qty} కిలోలు) కోసం ప్రివ్యూ సిద్ధమైంది (జిల్లా: {district}, మొబైల్: {phone}). లైవ్ RFQలను మీ వ్యాపార డ్యాష్‌బోర్డ్‌లో ప్రచురించండి.',
      fieldBusinessName: 'వ్యాపారం / రెస్టారెంట్ పేరు',
      fieldBusinessPlaceholder: 'ఉదా. Deccan Spice Kitchens',
      fieldContactName: 'సంప్రదించాల్సిన వ్యక్తి',
      fieldContactPlaceholder: 'పూర్తి పేరు',
      fieldPhone: 'మొబైల్ నంబర్ (భారత్)',
      fieldPhonePlaceholder: '+91 98765 43210',
      fieldQty: 'అవసరమైన పరిమాణం (కిలోలు)',
      fieldDistrict: 'ఇష్టమైన జిల్లా',
      fieldCommodity: 'ఎంచుకున్న సరుకు',
      fieldNotes: 'నాణ్యత లేదా ప్యాకేజింగ్ సూచనలు (ఐచ్ఛికం)',
      fieldNotesPlaceholder:
        'సంచి పరిమాణం (25 కిలోలు / 50 కిలోలు), డెలివరీ సమయం లేదా తేమ అవసరాలు...',
      errBusinessName: 'వ్యాపారం పేరు తప్పనిసరి.',
      errContactName: 'సంప్రదించాల్సిన వ్యక్తి పేరు తప్పనిసరి.',
      errPhone: 'సరైన 10-అంకెల భారతీయ మొబైల్ నంబర్ నమోదు చేయండి.',
      errQty: 'కనీస హోల్‌సేల్ అభ్యర్థన 250 కిలోల నుండి ప్రారంభమవుతుంది.',
      rfqDisclaimer: 'క్లయింట్-సైడ్ ప్రివ్యూ మాత్రమే — మీ వ్యాపార డ్యాష్‌బోర్డ్ నుండి లైవ్ RFQలను ప్రచురించండి.',
      rfqSubmit: 'బల్క్ అభ్యర్థనను ధృవీకరించండి',
      moqLabel: 'MOQ',
    },
    about: {
      eyebrow: 'DirectFarm గురించి · తెలంగాణ ప్రారంభం',
      title: 'తెలంగాణ రైతులు మరియు కొనుగోలుదారుల మధ్య నమ్మకాన్ని పునర్నిర్మిస్తున్నాము.',
      description:
        'వరి, చిరుధాన్యాలు, పప్పుధాన్యాలు మరియు నూనెగింజలకు ప్రసిద్ధి చెందిన తెలంగాణ నుండి DirectFarm ప్రారంభమైంది—రైతులు నేరుగా పంటలను లిస్ట్ చేయడానికి మరియు కొనుగోలుదారులు పారదర్శక పంటలను కనుగొనడానికి సహాయం చేయడమే మా లక్ష్యం.',
      ctaMarketplace: 'మార్కెట్‌ప్లేస్ చూడండి',
      ctaFarmer: 'రైతుగా నమోదు చేసుకోండి',
      ctaBusiness: 'వ్యాపారంగా నమోదు చేసుకోండి',
      imageCaptionTitle: 'తెలంగాణ ప్రారంభ కారిడార్',
      imageCaptionSub: 'నిజామాబాద్ · కరీంనగర్ · వరంగల్ · ఖమ్మం · నల్గొండ',
      missionEyebrow: 'లక్ష్యం & దృక్పథం',
      missionSectionTitle: 'మా మిషన్ & విజన్',
      missionLabel: 'మిషన్',
      missionText:
        'తెలంగాణ రైతులను నేరుగా కుటుంబాలు, రిటైలర్లు, రెస్టారెంట్లు మరియు వ్యాపారాలతో కలిపి మధ్యవర్తులపై ఆధారపడటాన్ని తగ్గించడం.',
      visionLabel: 'విజన్',
      visionText:
        'రైతులు తమ పంటలను లిస్ట్ చేయగలిగే మరియు కొనుగోలుదారులు అందుబాటులో ఉన్న పంటలను సులభంగా కనుగొనగలిగే పారదర్శక వ్యవసాయ మార్కెట్‌ప్లేస్‌ను నిర్మించడం.',
      corridorLabel: 'ప్రారంభ కారిడార్',
      corridorDistricts: 'నిజామాబాద్ · కరీంనగర్ · వరంగల్ · ఖమ్మం · నల్గొండ',
      corridorNote:
        'ప్రస్తుతం మా ప్రారంభ తెలంగాణ కారిడార్‌పై మాత్రమే దృష్టి సారిస్తున్నాము—దేశవ్యాప్త సేవలు ఇంకా లేవు.',
      trustEyebrow: 'వాస్తవ ప్లాట్‌ఫామ్ సామర్థ్యాలు',
      trustTitle: 'DirectFarm నమ్మకాన్ని ఎలా నిర్మిస్తుంది',
      trustSubtitle:
        'క్రింది ప్రతి భద్రతా అంశం ఈరోజు ప్లాట్‌ఫామ్‌లో అమలు చేయబడిన వాస్తవ ఫీచర్‌ను సూచిస్తుంది.',
      trustCards: [
        {
          title: 'ఖాతా భద్రత',
          points: [
            'మెమరీలో మాత్రమే JWT యాక్సెస్ టోకెన్లు',
            'రొటేటింగ్ HttpOnly రిఫ్రెష్ కుకీలు',
            'సర్వర్-సైడ్ రోల్ ఆధారిత యాక్సెస్ నియంత్రణ',
          ],
        },
        {
          title: 'ధృవీకరణ స్థితి ట్రాకింగ్',
          points: [
            'రైతు & వ్యాపార స్థితులు: PENDING, VERIFIED, REJECTED',
            'ప్రొఫైల్‌లలో స్థితి నిల్వ చేసి చూపబడుతుంది',
            'ఆటోమేటెడ్/అడ్మిన్ ఆమోద ప్రక్రియ ఇంకా అందుబాటులో లేదు',
          ],
        },
        {
          title: 'పారదర్శక ఉత్పత్తి సమాచారం',
          points: [
            'కిలో ధర మరియు క్వింటాల్ మార్పిడి',
            'అందుబాటులో ఉన్న స్టాక్ మరియు కనీస ఆర్డర్ పరిమాణం (MOQ)',
            'గ్రామం మరియు తెలంగాణ జిల్లా మూలం',
          ],
        },
        {
          title: 'ఇన్వెంటరీ రక్షణ',
          points: [
            'చెక్‌అవుట్ సమయంలో ట్రాన్సాక్షనల్ స్టాక్ తగ్గింపు',
            'అందుబాటులో ఉన్న స్టాక్ కంటే ఎక్కువ ఆర్డర్లను నిరోధిస్తుంది',
            'ఆటోమేటిక్ OUT_OF_STOCK స్థితి నవీకరణలు',
          ],
        },
        {
          title: 'ఆర్డర్ ట్రాకింగ్ టైమ్‌లైన్',
          points: [
            'లైవ్ ప్రగతి: PENDING → ACCEPTED → PACKED → SHIPPED → DELIVERED',
            'స్పష్టమైన REJECTED మరియు CANCELLED స్థితులు',
            'చారిత్రక ధర మరియు డెలివరీ చిరునామా స్నాప్‌షాట్లు',
          ],
        },
        {
          title: 'క్యాష్ ఆన్ డెలివరీ (COD)',
          points: [
            'ప్రస్తుతం COD మాత్రమే అందుబాటులో ఉన్న చెల్లింపు విధానం',
            'డెలివరీ నిర్ధారణపై చెల్లింపు స్థితి PAID గా మారుతుంది',
            'ఆన్‌లైన్ చెల్లింపులు, ఎస్క్రో మరియు రీఫండ్‌లు ఇంకా అందుబాటులో లేవు',
          ],
        },
      ],
      statusEyebrow: 'పారదర్శక రోడ్‌మ్యాప్',
      statusTitle: 'ఈరోజు లైవ్‌లో ఉన్నవి vs. ప్రణాళికలో ఉన్నవి',
      liveHeading: 'ఈరోజు లైవ్‌లో ఉన్నవి',
      liveItems: [
        'రైతు, వినియోగదారు మరియు వ్యాపార నమోదు & లాగిన్',
        'రోల్ ఆధారిత డ్యాష్‌బోర్డులు',
        'రైతు ఉత్పత్తి జోడింపు, సవరణ, స్థితి & ఆర్కైవింగ్',
        'లైవ్ స్టాక్‌తో కూడిన మార్కెట్‌ప్లేస్',
        'వర్గం, జిల్లా, ధర & ఇన్-స్టాక్ ఫిల్టర్లు',
        'షాపింగ్ కార్ట్ మరియు COD చెక్‌అవుట్',
        'ట్రాన్సాక్షనల్ స్టాక్ తగ్గింపు మరియు పునరుద్ధరణ',
        'వినియోగదారు, వ్యాపార మరియు రైతు ఆర్డర్ నిర్వహణ',
        'లైవ్ ఆర్డర్ స్థితి టైమ్‌లైన్',
        'వ్యాపార బల్క్ RFQలు, రైతు కొటేషన్లు & లింక్ చేసిన ఆర్డర్ మార్పిడి',
      ],
      plannedHeading: 'ప్రణాళికలో ఉన్నవి / ఇంకా అందుబాటులో లేవు',
      plannedItems: [
        'ఆన్‌లైన్ చెల్లింపు గేట్‌వే',
        'ఎస్క్రో లేదా చెల్లింపు రక్షణ',
        'ఆటోమేటెడ్ రైతు/వ్యాపార ధృవీకరణ ఆమోదం',
        'లింక్ లేని సాధారణ RFQల కోసం ఆటోమేటిక్ ఆర్డర్ సృష్టి',
        'ఇన్వాయిస్ జనరేషన్',
        'కొరియర్ ఇంటిగ్రేషన్ మరియు హామీ డెలివరీ',
        'వివాద పరిష్కారం మరియు కొనుగోలుదారు రక్షణ ప్రక్రియలు',
      ],
      entryEyebrow: 'ప్రారంభించండి',
      entryTitle: 'DirectFarm ను ఎలా ఉపయోగించాలనుకుంటున్నారో ఎంచుకోండి',
      entryCustomer: {
        title: 'వినియోగదారుగా చూడండి',
        description:
          'స్పష్టమైన కిలో ధరలు, గ్రామ మూలం మరియు లైవ్ ఆర్డర్ ట్రాకింగ్‌తో తెలంగాణ పంటలను చూడండి.',
        primaryCta: 'మార్కెట్‌ప్లేస్ చూడండి',
        secondaryCta: 'వినియోగదారు నమోదు',
      },
      entryFarmer: {
        title: 'రైతుగా చేరండి',
        description:
          'మీ పంట లిస్టింగ్‌లను ప్రచురించండి, లైవ్ స్టాక్ అప్‌డేట్ చేయండి మరియు ఆర్డర్లను నిర్వహించండి.',
        primaryCta: 'రైతుగా నమోదు చేసుకోండి',
        secondaryCta: 'రైతు లాగిన్',
      },
      entryBusiness: {
        title: 'వ్యాపారంగా చేరండి',
        description:
          'మీ వ్యాపార ప్రొఫైల్‌ను నమోదు చేసి, లైవ్ బల్క్ RFQలను ప్రచురించండి, రైతు కొటేషన్లను పోల్చండి మరియు ఆర్డర్లను నిర్వహించండి.',
        primaryCta: 'వ్యాపారంగా నమోదు చేసుకోండి',
        secondaryCta: 'వ్యాపార లాగిన్',
      },
    },
    footer: {
      taglineNote:
        'రైతులను కుటుంబాలు, రిటైలర్లు, రెస్టారెంట్లు మరియు హోల్‌సేల్ వ్యాపారులతో నేరుగా కలపడానికి తెలంగాణ జిల్లాలలో ప్రారంభమైంది.',
      corridorTag: 'తెలంగాణ లాంచ్ కారిడార్ · ప్రత్యక్ష రైతు-టు-కొనుగోలుదారు వ్యవసాయ వాణిజ్యం.',
      marketplaceHeading: 'మార్కెట్‌ప్లేస్',
      browseAllCrops: 'అన్ని పంటలను చూడండి',
      sonaMasooriRice: 'సోనా మసూరి బియ్యం',
      unpolishedPulses: 'పాలిష్ చేయని పప్పుధాన్యాలు',
      wholesaleBulkLots: 'హోల్‌సేల్ & బల్క్ లాట్లు',
      shoppingCart: 'షాపింగ్ కార్ట్',
      companyHeading: 'DirectFarm',
      sellAsFarmer: 'రైతుగా అమ్మండి',
      businessBuyers: 'వ్యాపార కొనుగోలుదారులు',
      aboutDirectFarm: 'DirectFarm గురించి',
      createAccount: 'ఖాతా సృష్టించండి',
      accountLogin: 'ఖాతా లాగిన్',
      dashboardsHeading: 'డ్యాష్‌బోర్డులు',
      farmerDashboard: 'రైతు డ్యాష్‌బోర్డ్',
      customerDashboard: 'వినియోగదారు డ్యాష్‌బోర్డ్',
      businessDashboard: 'వ్యాపార డ్యాష్‌బోర్డ్',
      officeHeading: 'తెలంగాణ కార్యాలయం',
      officeHub: 'హైదరాబాద్ లాంచ్ హబ్, తెలంగాణ, భారత్',
      officeCorridor: 'ప్రారంభ కారిడార్: నిజామాబాద్, కరీంనగర్, వరంగల్, ఖమ్మం & నల్గొండ',
      copyright: '© {year} DirectFarm అగ్రికల్చరల్ కామర్స్. సర్వ హక్కులు ప్రత్యేకించబడినవి.',
      footerNote: 'తెలంగాణ DirectFarm ప్లాట్‌ఫామ్ · ప్రత్యక్ష రైతు-టు-కొనుగోలుదారు మార్కెట్‌ప్లేస్.',
    },
    categories: {
      Rice: {
        subtitle: 'సోనా మసూరి & సంప్రదాయ సింగిల్-పాలిష్ వరి',
        keyDistricts: 'నిజామాబాద్ · కరీంనగర్',
      },
      Jowar: {
        subtitle: 'వర్షాధార తెల్ల జొన్నలు & సంప్రదాయ చిరుధాన్యాలు',
        keyDistricts: 'వరంగల్ · ఆదిలాబాద్',
      },
      Wheat: {
        subtitle: 'పూర్తి గోధుమ గింజలు & రాతి-మిల్లు ధాన్యాలు',
        keyDistricts: 'కరీంనగర్ · మెదక్',
      },
      Maize: {
        subtitle: 'పిండి & బల్క్ కొనుగోలుదారుల కోసం ఎండబెట్టిన పసుపు మొక్కజొన్న',
        keyDistricts: 'ఖమ్మం · కరీంనగర్',
      },
      Pulses: {
        subtitle: 'పాలిష్ చేయని కంది పప్పు, పెసలు & పప్పుధాన్యాలు',
        keyDistricts: 'నల్గొండ · వరంగల్',
      },
      Groundnuts: {
        subtitle: 'పచ్చి కాయ & నూనె-గ్రేడ్ తెలంగాణ వేరుశెనగ',
        keyDistricts: 'నల్గొండ · ఖమ్మం',
      },
      Vegetables: {
        subtitle: 'ఉదయం కోసిన ప్రాంతీయ కూరగాయల లాట్లు',
        keyDistricts: 'రంగారెడ్డి · మెదక్',
      },
      Fruits: {
        subtitle: 'తోటల నుండి నేరుగా సీజనల్ తెలంగాణ పండ్లు',
        keyDistricts: 'ఖమ్మం · నల్గొండ',
      },
    },
    farmerCard: {
      verified: 'ధృవీకరించబడింది',
      acres: 'ఎకరాలు',
      yearsFarming: 'సం. వ్యవసాయం',
      grows: 'పంటలు:',
      viewDistrictLots: 'జిల్లా లాట్లను చూడండి',
    },
  },
};
