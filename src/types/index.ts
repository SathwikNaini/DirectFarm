export type ProductCategory =
  | 'Rice'
  | 'Jowar'
  | 'Wheat'
  | 'Maize'
  | 'Pulses'
  | 'Groundnuts'
  | 'Vegetables'
  | 'Fruits';

export type TelanganaDistrict =
  | 'Nizamabad'
  | 'Karimnagar'
  | 'Warangal'
  | 'Khammam'
  | 'Nalgonda'
  | 'Medak'
  | 'Ranga Reddy'
  | 'Adilabad';

export type UserRole = 'FARMER' | 'CUSTOMER' | 'BUSINESS' | 'ADMIN';

export type LanguageCode = 'en' | 'te';

export type SortOption = 'newest' | 'price-asc' | 'price-desc';

export type ProduceArtworkKey = 'tomatoes' | 'mangoes';

export interface Product {
  id: string;
  slug: string;
  name: string;
  teluguName: string;
  category: ProductCategory;
  pricePerUnit: number;
  unit: 'kg' | 'quintal' | 'dozen';
  availableQuantity: number;
  availableQuantityQuintals?: string;
  minOrderQty: number;
  farmerId: string;
  farmerName: string;
  farmName?: string;
  district: TelanganaDistrict | string;
  village: string;
  state?: string;
  verifiedFarmer: boolean;
  imageUrl?: string;
  imageUrls?: string[];
  imageObjectPosition?: string;
  artworkKey?: ProduceArtworkKey;
  description: string;
  cropVariety?: string;
  qualityGrade?: string;
  harvestDate: string;
  harvestSeason: string;
  farmingPractice: string;
  moistureContent?: string;
  packagingNote: string;
  listedAt: string;
  featured: boolean;
  isDemoData: boolean;
}

export interface FarmerProfile {
  id: string;
  name: string;
  district: TelanganaDistrict;
  village: string;
  acres: number;
  yearsFarming: number;
  primaryCrops: ProductCategory[];
  verified: boolean;
  imageUrl: string;
  bio: string;
  farmingMethod: string;
  isDemoData: true;
}

export interface CategoryInfo {
  id: ProductCategory;
  name: string;
  slug?: string;
  teluguName: string;
  subtitle: string;
  keyDistricts: string;
  imageUrl?: string;
  artworkKey?: ProduceArtworkKey;
  sampleCount: number;
}

export interface WholesaleLot {
  id: string;
  productName: string;
  category: ProductCategory;
  district: TelanganaDistrict;
  farmerCooperative: string;
  indicativeBulkPrice: number;
  unit: 'kg' | 'quintal';
  moqKg: number;
  availableTons: number;
  grade: string;
  dispatchWindow: string;
  isDemoData: true;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface ProductFilterState {
  search: string;
  category: ProductCategory | 'All';
  district: TelanganaDistrict | 'All';
  minPrice: number;
  maxPrice: number;
  inStockOnly: boolean;
  sortBy: SortOption;
}

/* ============================================================================
 * Phase 2 Backend API Contracts (Node.js + Express + MySQL + Prisma)
 * ============================================================================ */

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  errors?: Record<string, string[]>;
}

export interface ApiPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AuthenticatedUser {
  id: string;
  fullName: string;
  email: string;
  mobileNumber: string;
  role: UserRole;
  isActive: boolean;
  emailVerified: boolean;
  createdAt: string;
  farmerProfile: {
    id: string;
    village: string;
    district: string;
    state: string;
    farmName: string;
    farmSize: string;
    verificationStatus: string;
  } | null;
  customerProfile: {
    id: string;
    preferredLanguage: string;
  } | null;
  businessProfile: {
    id: string;
    businessName: string;
    businessType: string;
    GSTIN: string | null;
    district: string;
    state: string;
    verificationStatus: string;
  } | null;
}

export interface AuthSessionResponse {
  user: AuthenticatedUser;
  accessToken: string;
  redirectPath: string;
}

export interface LoginRequestPayload {
  email: string;
  password: string;
}

export type RegisterRequestPayload =
  | {
      role: 'FARMER';
      fullName: string;
      email: string;
      mobileNumber: string;
      password: string;
      village: string;
      district: string;
      state?: string;
      farmName: string;
      farmSize?: string | number;
    }
  | {
      role: 'CUSTOMER';
      fullName: string;
      email: string;
      mobileNumber: string;
      password: string;
      preferredLanguage?: LanguageCode;
    }
  | {
      role: 'BUSINESS';
      fullName: string;
      email: string;
      mobileNumber: string;
      password: string;
      businessName: string;
      businessType: string;
      district: string;
      state?: string;
      GSTIN?: string;
    };

export interface ApiCategoryDTO {
  id: string;
  name: string;
  slug: string;
  description: string;
  isActive: boolean;
  productCount: number;
}

export type ProductStatus = 'DRAFT' | 'ACTIVE' | 'OUT_OF_STOCK' | 'ARCHIVED';

export type CreatableProductStatus = 'DRAFT' | 'ACTIVE' | 'OUT_OF_STOCK';

export interface ApiProductDTO {
  id: string;
  slug: string;
  productName: string;
  description: string;
  cropVariety: string;
  pricePerKg: string;
  availableQuantityKg: string;
  availableQuantityQuintals: string;
  minimumOrderQuantityKg: string;
  qualityGrade: string;
  harvestDate: string;
  village: string;
  district: string;
  state: string;
  status: ProductStatus;
  createdAt: string;
  category: {
    id: string;
    name: string;
    slug: string;
  };
  farmer: {
    id: string;
    fullName: string;
    farmName: string;
    farmSize: string;
    village: string;
    district: string;
    state: string;
    verificationStatus: string;
    verified: boolean;
  };
  images: Array<{
    id: string;
    imageUrl: string;
  }>;
}

export interface CreateProductPayload {
  productName: string;
  description: string;
  categoryId: string;
  cropVariety: string;
  pricePerKg: string | number;
  availableQuantityKg: string | number;
  minimumOrderQuantityKg: string | number;
  qualityGrade: string;
  harvestDate: string;
  village?: string;
  district?: string;
  state?: string;
  status?: CreatableProductStatus;
  images?: string[];
}

export interface UpdateProductPayload {
  productName?: string;
  description?: string;
  categoryId?: string;
  cropVariety?: string;
  pricePerKg?: string | number;
  availableQuantityKg?: string | number;
  minimumOrderQuantityKg?: string | number;
  qualityGrade?: string;
  harvestDate?: string;
  village?: string;
  district?: string;
  state?: string;
  status?: ProductStatus;
  images?: string[];
}

export interface UpdateProductStatusPayload {
  status: ProductStatus;
}

export interface FarmerProductResponse {
  product: ApiProductDTO;
}

export interface FarmerProductListResponse {
  items: ApiProductDTO[];
  pagination: ApiPagination;
}

export interface BulkQuoteRequestPayload {
  businessName: string;
  contactName: string;
  phone: string;
  commodity: string;
  quantityKg: number;
  deliveryDistrict: TelanganaDistrict;
  notes?: string;
}

/* ============================================================================
 * Phase 3 Address & Order Management API Contracts
 * ============================================================================ */

export type OrderStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'PACKED'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED';

export type PaymentMethod = 'COD';

export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';

export interface ApiAddressDTO {
  id: string;
  addressLine: string;
  village: string;
  district: string;
  state: string;
  postalCode: string;
  fullName: string | null;
  phone: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAddressPayload {
  fullName: string;
  phone: string;
  addressLine: string;
  village: string;
  district: string;
  state: string;
  postalCode: string;
  landmark?: string;
}

export interface ApiOrderItemDTO {
  id: string;
  productId: string;
  productName: string;
  cropVariety: string;
  pricePerKg: string;
  quantityKg: string;
  lineTotal: string;
}

export interface ApiOrderDTO {
  id: string;
  orderNumber: string;
  checkoutGroupId: string | null;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  subtotalAmount: string;
  deliveryFee: string;
  totalAmount: string;
  customerNote: string | null;
  rejectionReason: string | null;
  shipping: {
    addressId: string | null;
    fullName: string;
    phone: string;
    addressLine: string;
    village: string;
    district: string;
    state: string;
    postalCode: string;
  };
  customer: {
    id: string;
    fullName?: string;
    email?: string;
    mobileNumber?: string;
  };
  farmer: {
    id: string;
    fullName?: string;
    mobileNumber?: string | null;
    farmName?: string;
    village?: string;
    district?: string;
    state?: string;
    verified?: boolean;
  };
  items: ApiOrderItemDTO[];
  createdAt: string | null;
  updatedAt: string | null;
  acceptedAt: string | null;
  rejectedAt: string | null;
  packedAt: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  cancelledAt: string | null;
}

export interface CreateOrderItemPayload {
  productId: string;
  quantityKg: string | number;
}

export interface CreateOrderPayload {
  items: CreateOrderItemPayload[];
  addressId: string;
  customerNote?: string;
  paymentMethod: PaymentMethod;
}

export type FarmerUpdatableOrderStatus =
  | 'ACCEPTED'
  | 'REJECTED'
  | 'PACKED'
  | 'SHIPPED'
  | 'DELIVERED';

export interface UpdateOrderStatusPayload {
  status: FarmerUpdatableOrderStatus;
  rejectionReason?: string;
}

export interface OrderResponse {
  order: ApiOrderDTO;
}

export interface CreateOrderResponse {
  checkoutGroupId: string;
  orders: ApiOrderDTO[];
}

export interface OrderListResponse {
  items: ApiOrderDTO[];
  pagination: ApiPagination;
}

/* ============================================================================
 * Phase 5 Business RFQ & Farmer Quotation API Contracts
 * ============================================================================ */

export type RfqStatus = 'OPEN' | 'QUOTED' | 'ACCEPTED' | 'CLOSED' | 'CANCELLED';

export type QuotationStatus = 'SUBMITTED' | 'ACCEPTED' | 'REJECTED' | 'WITHDRAWN';

export interface ApiRfqQuotationDTO {
  id: string;
  rfqId: string;
  offeredPricePerKg: string;
  offeredQuantityKg: string;
  estimatedLineTotal: string;
  deliveryWindow: string | null;
  notes: string | null;
  status: QuotationStatus;
  farmer: {
    id: string;
    fullName?: string;
    farmName?: string;
    village?: string;
    district?: string;
    state?: string;
    verified?: boolean;
  };
  createdAt: string | null;
  updatedAt: string | null;
}

export interface ApiRfqSummaryDTO {
  id: string;
  commodityName: string;
  requiredQuantityKg: string;
  targetPricePerKg: string | null;
  preferredDistrict: string | null;
  deliveryDistrict: string;
  expectedDeliveryDate: string | null;
  notes: string | null;
  status: RfqStatus;
  category: {
    id: string;
    name: string;
    slug: string;
  } | null;
  product: {
    id: string;
    productName: string;
    slug: string;
  } | null;
  business?: {
    businessName: string;
    businessType: string;
    district: string;
    state: string;
    verified: boolean;
  };
  quotationCount: number;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface ApiRfqDetailDTO extends ApiRfqSummaryDTO {
  quotations: ApiRfqQuotationDTO[];
}

export interface ApiFarmerQuotationDTO {
  id: string;
  rfqId: string;
  offeredPricePerKg: string;
  offeredQuantityKg: string;
  estimatedLineTotal: string;
  deliveryWindow: string | null;
  notes: string | null;
  status: QuotationStatus;
  rfq: ApiRfqSummaryDTO | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface CreateRfqPayload {
  commodityName: string;
  requiredQuantityKg: string | number;
  categoryId?: string;
  productId?: string;
  targetPricePerKg?: string | number;
  preferredDistrict?: string;
  deliveryDistrict: string;
  expectedDeliveryDate?: string;
  notes?: string;
}

export interface CreateQuotationPayload {
  offeredPricePerKg: string | number;
  offeredQuantityKg: string | number;
  deliveryWindow?: string;
  notes?: string;
}

export interface AcceptQuotationPayload {
  addressId?: string;
  productId?: string;
  customerNote?: string;
}

export interface RfqListResponse {
  items: ApiRfqSummaryDTO[];
  pagination: ApiPagination;
}

export interface FarmerQuotationListResponse {
  items: ApiFarmerQuotationDTO[];
  pagination: ApiPagination;
}

export interface AcceptQuotationResponse {
  rfq: ApiRfqDetailDTO;
  order: ApiOrderDTO | null;
}
