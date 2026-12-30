import React, { useEffect, useRef, useState } from 'react';
import { ImagePlus, Loader2, Trash2, X } from 'lucide-react';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { catalogApi, extractApiError, farmerProductApi } from '../../services/api';
import type {
  ApiCategoryDTO,
  ApiProductDTO,
  CreatableProductStatus,
  ProductStatus,
} from '../../types';
import { SafeImage } from '../SafeImage';

interface ProductFormModalProps {
  isOpen: boolean;
  mode: 'create' | 'edit';
  product?: ApiProductDTO | null;
  onClose: () => void;
  onSaved: (product: ApiProductDTO, message: string) => Promise<void> | void;
}

const MAX_IMAGES = 6;

function toDateInputValue(isoDate?: string): string {
  if (!isoDate) {
    return new Date().toISOString().slice(0, 10);
  }
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return new Date().toISOString().slice(0, 10);
  }
  return parsed.toISOString().slice(0, 10);
}

function isValidImageUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 500) return false;
  if (trimmed.startsWith('/')) {
    if (trimmed.includes('..') || trimmed.includes('\\')) return false;
    return (
      trimmed.startsWith('/src/assets/images/') ||
      trimmed.startsWith('/assets/') ||
      trimmed.startsWith('/uploads/')
    );
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function ProductFormModal({
  isOpen,
  mode,
  product,
  onClose,
  onSaved,
}: ProductFormModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  useFocusTrap(isOpen, modalRef);
  const [categories, setCategories] = useState<ApiCategoryDTO[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(false);

  const [productName, setProductName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [cropVariety, setCropVariety] = useState('');
  const [description, setDescription] = useState('');
  const [pricePerKg, setPricePerKg] = useState('');
  const [availableQuantityKg, setAvailableQuantityKg] = useState('');
  const [minimumOrderQuantityKg, setMinimumOrderQuantityKg] = useState('1');
  const [qualityGrade, setQualityGrade] = useState('');
  const [harvestDate, setHarvestDate] = useState(toDateInputValue());
  const [status, setStatus] = useState<ProductStatus>('ACTIVE');
  const [images, setImages] = useState<string[]>([]);
  const [imageUrlInput, setImageUrlInput] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isOpen) return;

    let active = true;
    async function loadCategories() {
      setLoadingCategories(true);
      try {
        const list = await catalogApi.getCategories();
        if (!active) return;
        setCategories(list);
        if (mode === 'create' && list.length > 0) {
          setCategoryId((prev) => prev || list[0].id);
        }
      } catch (err) {
        if (!active) return;
        setFormError(extractApiError(err).message);
      } finally {
        if (active) setLoadingCategories(false);
      }
    }

    void loadCategories();
    return () => {
      active = false;
    };
  }, [isOpen, mode]);

  useEffect(() => {
    if (!isOpen) return;

    setFormError(null);
    setFieldErrors({});
    setImageUrlInput('');

    if (mode === 'edit' && product) {
      setProductName(product.productName);
      setCategoryId(product.category.id);
      setCropVariety(product.cropVariety);
      setDescription(product.description);
      setPricePerKg(product.pricePerKg);
      setAvailableQuantityKg(product.availableQuantityKg);
      setMinimumOrderQuantityKg(product.minimumOrderQuantityKg);
      setQualityGrade(product.qualityGrade);
      setHarvestDate(toDateInputValue(product.harvestDate));
      setStatus(product.status);
      setImages(product.images.map((img) => img.imageUrl));
    } else {
      setProductName('');
      setCategoryId('');
      setCropVariety('');
      setDescription('');
      setPricePerKg('');
      setAvailableQuantityKg('');
      setMinimumOrderQuantityKg('1');
      setQualityGrade('');
      setHarvestDate(toDateInputValue());
      setStatus('ACTIVE');
      setImages([]);
    }
  }, [isOpen, mode, product]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;

    if (images.length >= MAX_IMAGES) {
      setFieldErrors((prev) => ({
        ...prev,
        images: `You can attach up to ${MAX_IMAGES} images per product.`,
      }));
      return;
    }

    if (!isValidImageUrl(trimmed)) {
      setFieldErrors((prev) => ({
        ...prev,
        images:
          'Enter a valid HTTP/HTTPS URL or local path (/src/assets/images/, /assets/, /uploads/).',
      }));
      return;
    }

    if (images.includes(trimmed)) {
      setFieldErrors((prev) => ({
        ...prev,
        images: 'This image URL has already been added.',
      }));
      return;
    }

    setImages((prev) => [...prev, trimmed]);
    setImageUrlInput('');
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next.images;
      return next;
    });
  };

  const handleRemoveImage = (index: number) => {
    setImages((prev) => prev.filter((_, idx) => idx !== index));
  };

  const validateClientSide = (): boolean => {
    const nextErrors: Record<string, string> = {};

    if (productName.trim().length < 2) {
      nextErrors.productName = 'Product name must be at least 2 characters.';
    }
    if (!categoryId) {
      nextErrors.categoryId = 'Please select a category.';
    }
    if (cropVariety.trim().length < 2) {
      nextErrors.cropVariety = 'Crop variety must be at least 2 characters.';
    }
    if (description.trim().length < 10) {
      nextErrors.description = 'Description must be at least 10 characters.';
    }
    if (!/^\d+(\.\d{1,2})?$/.test(pricePerKg.trim()) || Number(pricePerKg) <= 0) {
      nextErrors.pricePerKg = 'Enter a price per kg greater than 0 (up to 2 decimals).';
    }
    if (
      !/^\d+(\.\d{1,2})?$/.test(availableQuantityKg.trim()) ||
      Number(availableQuantityKg) < 0
    ) {
      nextErrors.availableQuantityKg =
        'Enter available quantity of 0 or more (up to 2 decimals).';
    }
    if (
      !/^\d+(\.\d{1,2})?$/.test(minimumOrderQuantityKg.trim()) ||
      Number(minimumOrderQuantityKg) <= 0
    ) {
      nextErrors.minimumOrderQuantityKg =
        'Minimum order quantity must be greater than 0 (up to 2 decimals).';
    }
    if (qualityGrade.trim().length < 2) {
      nextErrors.qualityGrade = 'Quality grade must be at least 2 characters.';
    }
    if (!harvestDate || Number.isNaN(Date.parse(harvestDate))) {
      nextErrors.harvestDate = 'Please provide a valid harvest date.';
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);

    if (!validateClientSide()) {
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'create') {
        const created = await farmerProductApi.create({
          productName: productName.trim(),
          categoryId,
          cropVariety: cropVariety.trim(),
          description: description.trim(),
          pricePerKg: pricePerKg.trim(),
          availableQuantityKg: availableQuantityKg.trim(),
          minimumOrderQuantityKg: minimumOrderQuantityKg.trim(),
          qualityGrade: qualityGrade.trim(),
          harvestDate,
          status: status as CreatableProductStatus,
          images,
        });
        await onSaved(created, `"${created.productName}" has been listed.`);
      } else if (product) {
        const updated = await farmerProductApi.update(product.id, {
          productName: productName.trim(),
          categoryId,
          cropVariety: cropVariety.trim(),
          description: description.trim(),
          pricePerKg: pricePerKg.trim(),
          availableQuantityKg: availableQuantityKg.trim(),
          minimumOrderQuantityKg: minimumOrderQuantityKg.trim(),
          qualityGrade: qualityGrade.trim(),
          harvestDate,
          status,
          images,
        });
        await onSaved(updated, `"${updated.productName}" has been updated.`);
      }
    } catch (err) {
      const parsed = extractApiError(err);
      setFormError(parsed.message);
      if (Object.keys(parsed.fieldErrors).length > 0) {
        setFieldErrors(parsed.fieldErrors);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const inputBaseClass =
    'mt-1.5 w-full rounded-lg border border-[#E6E2D8] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1A1D1A] placeholder:text-[#8E988E] focus:border-[#1B4332] focus:outline-none focus:ring-2 focus:ring-[#1B4332]/15 dark:border-[#28322B] dark:bg-[#111512] dark:text-[#F3F1EB] dark:focus:border-[#52B788] dark:focus:ring-[#52B788]/20';
  const labelBaseClass =
    'block text-xs font-semibold text-[#3C423C] dark:text-[#C4CCC4]';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D2219]/60 p-3 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-form-modal-title"
    >
      <div
        ref={modalRef}
        tabIndex={-1}
        className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#E6E2D8] bg-white shadow-xl focus:outline-none dark:border-[#28322B] dark:bg-[#181E1A]"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#E6E2D8] px-5 py-4 dark:border-[#28322B] sm:px-6">
          <div>
            <h2
              id="product-form-modal-title"
              className="font-display text-xl font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]"
            >
              {mode === 'create' ? 'Add New Harvest Listing' : 'Edit Harvest Listing'}
            </h2>
            <p className="mt-0.5 text-xs text-[#545B54] dark:text-[#A8B0A8]">
              {mode === 'create'
                ? 'Publish directly from your farm profile to the DirectFarm marketplace.'
                : 'Update stock, pricing, quality grade, status, or product images.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#545B54] hover:bg-[#F2EFE9] disabled:opacity-50 dark:text-[#A8B0A8] dark:hover:bg-[#242D27]"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
            {formError && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200"
              >
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="pf-name" className={labelBaseClass}>
                  Product Name *
                </label>
                <input
                  id="pf-name"
                  type="text"
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  placeholder="e.g., Aged Sona Masoori Rice"
                  maxLength={160}
                  className={inputBaseClass}
                />
                {fieldErrors.productName && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                    {fieldErrors.productName}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="pf-category" className={labelBaseClass}>
                  Category *
                </label>
                <select
                  id="pf-category"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  disabled={loadingCategories}
                  className={inputBaseClass}
                >
                  <option value="">
                    {loadingCategories ? 'Loading categories...' : 'Select a category'}
                  </option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                {fieldErrors.categoryId && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                    {fieldErrors.categoryId}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="pf-variety" className={labelBaseClass}>
                  Crop Variety *
                </label>
                <input
                  id="pf-variety"
                  type="text"
                  value={cropVariety}
                  onChange={(e) => setCropVariety(e.target.value)}
                  placeholder="e.g., BPT-5204 Single Polish"
                  maxLength={120}
                  className={inputBaseClass}
                />
                {fieldErrors.cropVariety && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                    {fieldErrors.cropVariety}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="pf-description" className={labelBaseClass}>
                Description *
              </label>
              <textarea
                id="pf-description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe harvest quality, moisture level, processing method, and packaging..."
                maxLength={5000}
                className={inputBaseClass}
              />
              {fieldErrors.description && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                  {fieldErrors.description}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="pf-price" className={labelBaseClass}>
                  Price per kg (₹) *
                </label>
                <input
                  id="pf-price"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={pricePerKg}
                  onChange={(e) => setPricePerKg(e.target.value)}
                  placeholder="42.00"
                  className={`${inputBaseClass} font-mono tabular-nums`}
                />
                {fieldErrors.pricePerKg && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                    {fieldErrors.pricePerKg}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="pf-qty" className={labelBaseClass}>
                  Available Qty (kg) *
                </label>
                <input
                  id="pf-qty"
                  type="number"
                  min="0"
                  step="0.01"
                  value={availableQuantityKg}
                  onChange={(e) => setAvailableQuantityKg(e.target.value)}
                  placeholder="500"
                  className={`${inputBaseClass} font-mono tabular-nums`}
                />
                {fieldErrors.availableQuantityKg && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                    {fieldErrors.availableQuantityKg}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="pf-moq" className={labelBaseClass}>
                  Min. Order Qty (kg) *
                </label>
                <input
                  id="pf-moq"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={minimumOrderQuantityKg}
                  onChange={(e) => setMinimumOrderQuantityKg(e.target.value)}
                  placeholder="5"
                  className={`${inputBaseClass} font-mono tabular-nums`}
                />
                {fieldErrors.minimumOrderQuantityKg && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                    {fieldErrors.minimumOrderQuantityKg}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="pf-harvest-date" className={labelBaseClass}>
                  Harvest Date *
                </label>
                <input
                  id="pf-harvest-date"
                  type="date"
                  value={harvestDate}
                  onChange={(e) => setHarvestDate(e.target.value)}
                  className={`${inputBaseClass} font-mono`}
                />
                {fieldErrors.harvestDate && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                    {fieldErrors.harvestDate}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="pf-grade" className={labelBaseClass}>
                  Quality Grade *
                </label>
                <input
                  id="pf-grade"
                  type="text"
                  value={qualityGrade}
                  onChange={(e) => setQualityGrade(e.target.value)}
                  placeholder="e.g., Grade A · Cleaned"
                  maxLength={60}
                  className={inputBaseClass}
                />
                {fieldErrors.qualityGrade && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                    {fieldErrors.qualityGrade}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="pf-status" className={labelBaseClass}>
                  Listing Status
                </label>
                <select
                  id="pf-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ProductStatus)}
                  className={inputBaseClass}
                >
                  <option value="ACTIVE">Active (Visible)</option>
                  <option value="DRAFT">Draft (Hidden)</option>
                  <option value="OUT_OF_STOCK">Out of Stock</option>
                  {mode === 'edit' && <option value="ARCHIVED">Archived</option>}
                </select>
                {fieldErrors.status && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                    {fieldErrors.status}
                  </p>
                )}
              </div>
            </div>

            {/* Image URLs */}
            <div className="rounded-xl border border-[#E6E2D8] bg-[#FAF9F6]/70 p-4 dark:border-[#28322B] dark:bg-[#141915]">
              <label htmlFor="pf-image-url" className={labelBaseClass}>
                Product Image URLs ({images.length}/{MAX_IMAGES})
              </label>
              <p className="mt-0.5 text-[11px] text-[#6B726B] dark:text-[#8E988E]">
                Add valid HTTP/HTTPS image URLs or existing local asset paths under
                `/src/assets/images/`.
              </p>

              <div className="mt-2.5 flex gap-2">
                <input
                  id="pf-image-url"
                  type="text"
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddImageUrl();
                    }
                  }}
                  placeholder="https://example.com/harvest-photo.jpg"
                  className="min-w-0 flex-1 rounded-lg border border-[#E6E2D8] bg-white px-3 py-2 text-sm text-[#1A1D1A] placeholder:text-[#8E988E] focus:border-[#1B4332] focus:outline-none dark:border-[#28322B] dark:bg-[#181E1A] dark:text-[#F3F1EB] dark:focus:border-[#52B788]"
                />
                <button
                  type="button"
                  onClick={handleAddImageUrl}
                  disabled={images.length >= MAX_IMAGES}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#1B4332]/25 bg-white px-3.5 py-2 text-xs font-semibold text-[#1B4332] hover:bg-[#F3F8F5] disabled:opacity-50 dark:border-[#52B788]/30 dark:bg-[#181E1A] dark:text-[#74C69D] dark:hover:bg-[#1E2A23]"
                >
                  <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                  Add URL
                </button>
              </div>
              {fieldErrors.images && (
                <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">
                  {fieldErrors.images}
                </p>
              )}

              {images.length > 0 && (
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {images.map((url, index) => (
                    <div
                      key={`${url}-${index}`}
                      className="group relative overflow-hidden rounded-lg border border-[#E6E2D8] bg-white dark:border-[#28322B] dark:bg-[#181E1A]"
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden">
                        <SafeImage
                          src={url}
                          alt={`Product preview ${index + 1}`}
                          title={`Image ${index + 1}`}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(index)}
                        className="absolute right-1.5 top-1.5 inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#0D2219]/80 text-white hover:bg-red-700"
                        aria-label={`Remove image ${index + 1}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#E6E2D8] bg-[#FAF9F6] px-5 py-4 dark:border-[#28322B] dark:bg-[#141915] sm:px-6">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="inline-flex h-10 items-center rounded-lg border border-[#E6E2D8] bg-white px-4 text-xs font-semibold text-[#1A1D1A] hover:bg-[#F2EFE9] disabled:opacity-50 dark:border-[#28322B] dark:bg-[#181E1A] dark:text-[#F3F1EB] dark:hover:bg-[#202822]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#1B4332] px-5 text-xs font-semibold text-white hover:bg-[#143326] disabled:opacity-60 dark:bg-[#40916C] dark:text-[#0D2219] dark:hover:bg-[#52B788]"
            >
              {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {mode === 'create'
                ? submitting
                  ? 'Saving...'
                  : 'Create Listing'
                : submitting
                  ? 'Updating...'
                  : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
