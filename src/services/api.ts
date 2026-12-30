import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import type {
  AcceptQuotationPayload,
  AcceptQuotationResponse,
  ApiAddressDTO,
  ApiCategoryDTO,
  ApiFarmerQuotationDTO,
  ApiOrderDTO,
  ApiPagination,
  ApiProductDTO,
  ApiResponse,
  ApiRfqDetailDTO,
  ApiRfqSummaryDTO,
  AuthenticatedUser,
  AuthSessionResponse,
  CreateAddressPayload,
  CreateOrderPayload,
  CreateOrderResponse,
  CreateProductPayload,
  CreateQuotationPayload,
  CreateRfqPayload,
  FarmerProductListResponse,
  FarmerProductResponse,
  FarmerQuotationListResponse,
  LoginRequestPayload,
  OrderListResponse,
  OrderResponse,
  OrderStatus,
  Product,
  ProductCategory,
  ProductStatus,
  QuotationStatus,
  RegisterRequestPayload,
  RfqListResponse,
  RfqStatus,
  SortOption,
  UpdateOrderStatusPayload,
  UpdateProductPayload,
  UpdateProductStatusPayload,
} from '../types';

/**
 * DirectFarm Centralized Axios API Client (Phase 2)
 *
 * - Uses VITE_API_BASE_URL when set (e.g., http://localhost:5000/api in split local dev)
 * - Defaults to same-origin "/api" for unified dev & production deployments
 * - Access tokens are kept strictly in JavaScript memory (never localStorage/sessionStorage)
 * - Refresh tokens are managed via HttpOnly cookies (withCredentials: true)
 */

const rawBaseUrl = (import.meta.env.VITE_API_BASE_URL || '/api').trim();
const API_BASE_URL = rawBaseUrl.replace(/\/$/, '');

let inMemoryAccessToken: string | null = null;
let pendingRefreshPromise: Promise<string | null> | null = null;

export function setAccessToken(token: string | null): void {
  inMemoryAccessToken = token;
}

export function getAccessToken(): string | null {
  return inMemoryAccessToken;
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    'X-Requested-With': 'DirectFarm',
  },
});

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (inMemoryAccessToken && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${inMemoryAccessToken}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiResponse<unknown>>) => {
    const originalRequest = error.config as
      | (InternalAxiosRequestConfig & { _retry?: boolean })
      | undefined;

    const status = error.response?.status;
    const url = originalRequest?.url || '';
    const isAuthRoute =
      url.includes('/auth/login') ||
      url.includes('/auth/register') ||
      url.includes('/auth/refresh') ||
      url.includes('/auth/logout');

    if (status === 401 && originalRequest && !originalRequest._retry && !isAuthRoute) {
      originalRequest._retry = true;

      try {
        if (!pendingRefreshPromise) {
          pendingRefreshPromise = apiClient
            .post<ApiResponse<AuthSessionResponse>>('/auth/refresh')
            .then((res) => {
              const nextToken = res.data.data?.accessToken ?? null;
              setAccessToken(nextToken);
              return nextToken;
            })
            .catch(() => {
              setAccessToken(null);
              return null;
            })
            .finally(() => {
              pendingRefreshPromise = null;
            });
        }

        const refreshedToken = await pendingRefreshPromise;
        if (refreshedToken) {
          originalRequest.headers.Authorization = `Bearer ${refreshedToken}`;
          return apiClient(originalRequest);
        }
      } catch {
        setAccessToken(null);
      }
    }

    return Promise.reject(error);
  }
);

export function extractApiError(error: unknown): {
  message: string;
  fieldErrors: Record<string, string>;
  status?: number;
} {
  if (axios.isAxiosError<ApiResponse<unknown>>(error)) {
    const data = error.response?.data;
    const fieldErrors: Record<string, string> = {};
    if (data?.errors) {
      for (const [key, messages] of Object.entries(data.errors)) {
        if (messages && messages.length > 0) {
          fieldErrors[key] = messages[0];
        }
      }
    }

    return {
      message:
        data?.message ||
        (error.code === 'ECONNABORTED'
          ? 'The server request timed out. Please try again.'
          : 'Unable to reach the DirectFarm server.'),
      fieldErrors,
      status: error.response?.status,
    };
  }

  return {
    message: error instanceof Error ? error.message : 'An unexpected error occurred.',
    fieldErrors: {},
  };
}

export function mapApiProductToProduct(dto: ApiProductDTO): Product {
  const categoryName = (dto.category.name as ProductCategory) || 'Rice';
  const imageUrls = (dto.images ?? [])
    .map((img) => img.imageUrl?.trim())
    .filter((url): url is string => Boolean(url));
  const primaryImage = imageUrls[0] || undefined;
  const artworkKey =
    !primaryImage && categoryName === 'Vegetables'
      ? 'tomatoes'
      : !primaryImage && categoryName === 'Fruits'
        ? 'mangoes'
        : undefined;

  const harvestDateFormatted = new Date(dto.harvestDate).toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });

  return {
    id: dto.id,
    slug: dto.slug,
    name: dto.productName,
    teluguName: dto.productName,
    category: categoryName,
    pricePerUnit: Number(dto.pricePerKg),
    unit: 'kg',
    availableQuantity: Number(dto.availableQuantityKg),
    availableQuantityQuintals: dto.availableQuantityQuintals,
    minOrderQty: Math.max(1, Math.round(Number(dto.minimumOrderQuantityKg))),
    farmerId: dto.farmer.id,
    farmerName: dto.farmer.fullName,
    farmName: dto.farmer.farmName,
    district: dto.district,
    village: dto.village,
    state: dto.state,
    verifiedFarmer: dto.farmer.verified,
    imageUrl: primaryImage,
    imageUrls,
    artworkKey,
    description: dto.description,
    cropVariety: dto.cropVariety,
    qualityGrade: dto.qualityGrade,
    harvestDate: harvestDateFormatted,
    harvestSeason: dto.cropVariety,
    farmingPractice: `${dto.farmer.farmName} · ${dto.qualityGrade}`,
    packagingNote: `Minimum order ${dto.minimumOrderQuantityKg} kg · Direct farm-gate dispatch`,
    listedAt: dto.createdAt,
    featured: true,
    isDemoData: false,
  };
}

export const authApi = {
  async register(payload: RegisterRequestPayload): Promise<AuthSessionResponse> {
    const res = await apiClient.post<ApiResponse<AuthSessionResponse>>(
      '/auth/register',
      payload
    );
    const data = res.data.data!;
    setAccessToken(data.accessToken);
    return data;
  },

  async login(payload: LoginRequestPayload): Promise<AuthSessionResponse> {
    const res = await apiClient.post<ApiResponse<AuthSessionResponse>>(
      '/auth/login',
      payload
    );
    const data = res.data.data!;
    setAccessToken(data.accessToken);
    return data;
  },

  async refresh(): Promise<AuthSessionResponse> {
    const res = await apiClient.post<ApiResponse<AuthSessionResponse>>('/auth/refresh');
    const data = res.data.data!;
    setAccessToken(data.accessToken);
    return data;
  },

  async logout(): Promise<void> {
    try {
      await apiClient.post('/auth/logout');
    } finally {
      setAccessToken(null);
    }
  },

  async me(): Promise<{ user: AuthenticatedUser; redirectPath: string }> {
    const res = await apiClient.get<
      ApiResponse<{ user: AuthenticatedUser; redirectPath: string }>
    >('/auth/me');
    return res.data.data!;
  },
};

export interface ProductQueryParams {
  q?: string;
  category?: string;
  district?: string;
  minPrice?: number;
  maxPrice?: number;
  inStockOnly?: boolean;
  sort?: SortOption;
  page?: number;
  limit?: number;
}

export const catalogApi = {
  async getCategories(): Promise<ApiCategoryDTO[]> {
    const res = await apiClient.get<ApiResponse<{ categories: ApiCategoryDTO[] }>>(
      '/categories'
    );
    return res.data.data?.categories ?? [];
  },

  async getProducts(params: ProductQueryParams = {}): Promise<{
    items: ApiProductDTO[];
    pagination: ApiPagination;
  }> {
    const query: Record<string, string | number> = {};
    if (params.q && params.q.trim()) query.q = params.q.trim();
    if (params.category && params.category !== 'All') query.category = params.category;
    if (params.district && params.district !== 'All') query.district = params.district;
    if (params.minPrice !== undefined && params.minPrice > 0) {
      query.minPrice = params.minPrice;
    }
    if (params.maxPrice !== undefined && params.maxPrice >= 0) {
      query.maxPrice = params.maxPrice;
    }
    if (params.inStockOnly === true) {
      query.inStockOnly = 'true';
    }
    if (params.sort) query.sort = params.sort;
    if (params.page) query.page = params.page;
    if (params.limit) query.limit = params.limit;

    const endpoint = params.q && params.q.trim() ? '/products/search' : '/products';
    const res = await apiClient.get<
      ApiResponse<{ items: ApiProductDTO[]; pagination: ApiPagination }>
    >(endpoint, { params: query });

    return (
      res.data.data ?? {
        items: [],
        pagination: { page: 1, limit: 12, total: 0, totalPages: 1 },
      }
    );
  },

  async getProductBySlug(slug: string): Promise<ApiProductDTO> {
    const res = await apiClient.get<ApiResponse<{ product: ApiProductDTO }>>(
      `/products/${encodeURIComponent(slug)}`
    );
    return res.data.data!.product;
  },
};

export interface FarmerProductQueryParams {
  q?: string;
  status?: ProductStatus | 'ALL';
  page?: number;
  limit?: number;
}

export const farmerProductApi = {
  async listMine(
    params: FarmerProductQueryParams = {}
  ): Promise<FarmerProductListResponse> {
    const query: Record<string, string | number> = {};
    if (params.q && params.q.trim()) query.q = params.q.trim();
    if (params.status && params.status !== 'ALL') query.status = params.status;
    if (params.page) query.page = params.page;
    if (params.limit) query.limit = params.limit;

    const res = await apiClient.get<ApiResponse<FarmerProductListResponse>>(
      '/products/mine',
      { params: query }
    );

    return (
      res.data.data ?? {
        items: [],
        pagination: { page: 1, limit: 20, total: 0, totalPages: 1 },
      }
    );
  },

  async create(payload: CreateProductPayload): Promise<ApiProductDTO> {
    const res = await apiClient.post<ApiResponse<FarmerProductResponse>>(
      '/products',
      payload
    );
    return res.data.data!.product;
  },

  async update(
    id: string,
    payload: UpdateProductPayload
  ): Promise<ApiProductDTO> {
    const res = await apiClient.patch<ApiResponse<FarmerProductResponse>>(
      `/products/${encodeURIComponent(id)}`,
      payload
    );
    return res.data.data!.product;
  },

  async updateStatus(
    id: string,
    payload: UpdateProductStatusPayload
  ): Promise<ApiProductDTO> {
    const res = await apiClient.patch<ApiResponse<FarmerProductResponse>>(
      `/products/${encodeURIComponent(id)}/status`,
      payload
    );
    return res.data.data!.product;
  },

  async archive(id: string): Promise<ApiProductDTO> {
    const res = await apiClient.delete<ApiResponse<FarmerProductResponse>>(
      `/products/${encodeURIComponent(id)}`
    );
    return res.data.data!.product;
  },
};

export const addressApi = {
  async list(): Promise<ApiAddressDTO[]> {
    const res = await apiClient.get<ApiResponse<{ addresses: ApiAddressDTO[] }>>(
      '/addresses'
    );
    return res.data.data?.addresses ?? [];
  },

  async create(payload: CreateAddressPayload): Promise<ApiAddressDTO> {
    const res = await apiClient.post<ApiResponse<{ address: ApiAddressDTO }>>(
      '/addresses',
      payload
    );
    return res.data.data!.address;
  },

  async delete(id: string): Promise<{ id: string }> {
    const res = await apiClient.delete<ApiResponse<{ id: string }>>(
      `/addresses/${encodeURIComponent(id)}`
    );
    return res.data.data!;
  },
};

export interface OrderQueryParams {
  status?: OrderStatus | 'ALL';
  page?: number;
  limit?: number;
}

export const orderApi = {
  async create(payload: CreateOrderPayload): Promise<CreateOrderResponse> {
    const res = await apiClient.post<ApiResponse<CreateOrderResponse>>(
      '/orders',
      payload
    );
    return res.data.data!;
  },

  async listMine(params: OrderQueryParams = {}): Promise<OrderListResponse> {
    const query: Record<string, string | number> = {};
    if (params.status && params.status !== 'ALL') query.status = params.status;
    if (params.page) query.page = params.page;
    if (params.limit) query.limit = params.limit;

    const res = await apiClient.get<ApiResponse<OrderListResponse>>(
      '/orders/mine',
      { params: query }
    );
    return (
      res.data.data ?? {
        items: [],
        pagination: { page: 1, limit: 20, total: 0, totalPages: 1 },
      }
    );
  },

  async getById(id: string): Promise<ApiOrderDTO> {
    const res = await apiClient.get<ApiResponse<OrderResponse>>(
      `/orders/${encodeURIComponent(id)}`
    );
    return res.data.data!.order;
  },

  async cancel(id: string): Promise<ApiOrderDTO> {
    const res = await apiClient.patch<ApiResponse<OrderResponse>>(
      `/orders/${encodeURIComponent(id)}/cancel`
    );
    return res.data.data!.order;
  },

  async listFarmer(params: OrderQueryParams = {}): Promise<OrderListResponse> {
    const query: Record<string, string | number> = {};
    if (params.status && params.status !== 'ALL') query.status = params.status;
    if (params.page) query.page = params.page;
    if (params.limit) query.limit = params.limit;

    const res = await apiClient.get<ApiResponse<OrderListResponse>>(
      '/orders/farmer',
      { params: query }
    );
    return (
      res.data.data ?? {
        items: [],
        pagination: { page: 1, limit: 20, total: 0, totalPages: 1 },
      }
    );
  },

  async updateStatus(
    id: string,
    payload: UpdateOrderStatusPayload
  ): Promise<ApiOrderDTO> {
    const res = await apiClient.patch<ApiResponse<OrderResponse>>(
      `/orders/${encodeURIComponent(id)}/status`,
      payload
    );
    return res.data.data!.order;
  },
};

export const dashboardApi = {
  async getFarmerDashboard() {
    const res = await apiClient.get<
      ApiResponse<{
        user: AuthenticatedUser;
        listings: ApiProductDTO[];
        summary?: {
          totalListings: number;
          activeListings: number;
          totalStockKg: string;
        };
      }>
    >('/dashboards/farmer');
    return res.data.data!;
  },

  async getCustomerDashboard() {
    const res = await apiClient.get<
      ApiResponse<{
        user: AuthenticatedUser;
        addresses: Array<{
          id: string;
          addressLine: string;
          village: string;
          district: string;
          state: string;
          postalCode: string;
        }>;
      }>
    >('/dashboards/customer');
    return res.data.data!;
  },

  async getBusinessDashboard() {
    const res = await apiClient.get<ApiResponse<{ user: AuthenticatedUser }>>(
      '/dashboards/business'
    );
    return res.data.data!;
  },

  async getAdminDashboard() {
    const res = await apiClient.get<
      ApiResponse<{
        adminId: string;
        metrics: {
          totalUsers: number;
          pendingFarmers: number;
          totalProducts: number;
          totalCategories: number;
        };
        recentUsers: Array<{
          id: string;
          fullName: string;
          email: string;
          role: string;
          isActive: boolean;
          createdAt: string;
          farmerProfile: { district: string; verificationStatus: string } | null;
          businessProfile: { district: string; verificationStatus: string } | null;
        }>;
      }>
    >('/dashboards/admin');
    return res.data.data!;
  },
};

/* ============================================================================
 * Phase 5 Business RFQ & Farmer Quotation APIs
 * ============================================================================ */

export interface RfqQueryParams {
  status?: RfqStatus | 'ALL';
  category?: string;
  district?: string;
  page?: number;
  limit?: number;
}

export interface QuotationQueryParams {
  status?: QuotationStatus | 'ALL';
  page?: number;
  limit?: number;
}

export const rfqApi = {
  async create(payload: CreateRfqPayload): Promise<ApiRfqSummaryDTO> {
    const res = await apiClient.post<ApiResponse<{ rfq: ApiRfqSummaryDTO }>>(
      '/rfqs',
      payload
    );
    return res.data.data!.rfq;
  },

  async listMine(params: RfqQueryParams = {}): Promise<RfqListResponse> {
    const query: Record<string, string | number> = {};
    if (params.status && params.status !== 'ALL') query.status = params.status;
    if (params.page) query.page = params.page;
    if (params.limit) query.limit = params.limit;

    const res = await apiClient.get<ApiResponse<RfqListResponse>>('/rfqs/mine', {
      params: query,
    });
    return (
      res.data.data ?? {
        items: [],
        pagination: { page: 1, limit: 20, total: 0, totalPages: 1 },
      }
    );
  },

  async getById(id: string): Promise<ApiRfqDetailDTO> {
    const res = await apiClient.get<ApiResponse<{ rfq: ApiRfqDetailDTO }>>(
      `/rfqs/${encodeURIComponent(id)}`
    );
    return res.data.data!.rfq;
  },

  async cancel(id: string): Promise<ApiRfqSummaryDTO> {
    const res = await apiClient.patch<ApiResponse<{ rfq: ApiRfqSummaryDTO }>>(
      `/rfqs/${encodeURIComponent(id)}/cancel`
    );
    return res.data.data!.rfq;
  },

  async listOpen(params: RfqQueryParams = {}): Promise<RfqListResponse> {
    const query: Record<string, string | number> = {};
    if (params.category && params.category !== 'all') query.category = params.category;
    if (params.district && params.district !== 'all') query.district = params.district;
    if (params.page) query.page = params.page;
    if (params.limit) query.limit = params.limit;

    const res = await apiClient.get<ApiResponse<RfqListResponse>>('/rfqs/open', {
      params: query,
    });
    return (
      res.data.data ?? {
        items: [],
        pagination: { page: 1, limit: 20, total: 0, totalPages: 1 },
      }
    );
  },

  async submitQuotation(
    rfqId: string,
    payload: CreateQuotationPayload
  ): Promise<ApiFarmerQuotationDTO> {
    const res = await apiClient.post<ApiResponse<{ quotation: ApiFarmerQuotationDTO }>>(
      `/rfqs/${encodeURIComponent(rfqId)}/quotations`,
      payload
    );
    return res.data.data!.quotation;
  },

  async acceptQuotation(
    rfqId: string,
    quoteId: string,
    payload?: AcceptQuotationPayload
  ): Promise<AcceptQuotationResponse> {
    const res = await apiClient.patch<ApiResponse<AcceptQuotationResponse>>(
      `/rfqs/${encodeURIComponent(rfqId)}/quotations/${encodeURIComponent(quoteId)}/accept`,
      payload ?? {}
    );
    return res.data.data!;
  },

  async rejectQuotation(rfqId: string, quoteId: string): Promise<ApiRfqDetailDTO> {
    const res = await apiClient.patch<ApiResponse<{ rfq: ApiRfqDetailDTO }>>(
      `/rfqs/${encodeURIComponent(rfqId)}/quotations/${encodeURIComponent(quoteId)}/reject`
    );
    return res.data.data!.rfq;
  },
};

export const quotationApi = {
  async listMine(
    params: QuotationQueryParams = {}
  ): Promise<FarmerQuotationListResponse> {
    const query: Record<string, string | number> = {};
    if (params.status && params.status !== 'ALL') query.status = params.status;
    if (params.page) query.page = params.page;
    if (params.limit) query.limit = params.limit;

    const res = await apiClient.get<ApiResponse<FarmerQuotationListResponse>>(
      '/quotations/mine',
      { params: query }
    );
    return (
      res.data.data ?? {
        items: [],
        pagination: { page: 1, limit: 20, total: 0, totalPages: 1 },
      }
    );
  },
};
