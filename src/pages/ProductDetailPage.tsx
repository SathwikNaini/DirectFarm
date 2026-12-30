import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BadgeCheck, Info, Minus, Plus, ShoppingBag } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { CATEGORIES } from '../data/categories';
import { SAMPLE_FARMERS } from '../data/farmers';
import { SAMPLE_PRODUCTS } from '../data/products';
import { catalogApi, extractApiError, mapApiProductToProduct } from '../services/api';
import type { Product } from '../types';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { addToCart } = useCart();
  const { t, language } = useLanguage();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorKind, setErrorKind] = useState<'not-found' | 'server' | null>(null);
  const [quantity, setQuantity] = useState<number>(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loadingRelated, setLoadingRelated] = useState(false);
  const [relatedIsFallback, setRelatedIsFallback] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadProduct() {
      if (!slug) {
        setErrorKind('not-found');
        setLoading(false);
        return;
      }

      setLoading(true);
      setErrorKind(null);
      setActiveImageIndex(0);

      try {
        const dto = await catalogApi.getProductBySlug(slug);
        if (!active) return;
        const mapped = mapApiProductToProduct(dto);
        setProduct(mapped);
        setQuantity(mapped.minOrderQty);
      } catch (err) {
        if (!active) return;
        const apiErr = extractApiError(err);

        // A genuine 404 from the API means the listing does not exist or is archived/draft
        if (apiErr.status === 404) {
          setProduct(null);
          setErrorKind('not-found');
          return;
        }

        // Only fall back to SAMPLE_PRODUCTS when offline/unreachable AND slug is a sample item
        const sampleMatch = SAMPLE_PRODUCTS.find((p) => p.slug === slug) ?? null;
        if (sampleMatch) {
          setProduct(sampleMatch);
          setQuantity(sampleMatch.minOrderQty);
          setErrorKind(null);
        } else {
          setProduct(null);
          setErrorKind('server');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadProduct();
    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    if (!product) {
      setRelatedProducts([]);
      return;
    }

    let active = true;
    async function loadRelated() {
      setLoadingRelated(true);
      try {
        const res = await catalogApi.getProducts({
          category: product!.category,
          limit: 4,
          sort: 'newest',
        });
        if (!active) return;
        const filtered = res.items
          .filter((item) => item.slug !== product!.slug)
          .slice(0, 3)
          .map(mapApiProductToProduct);
        setRelatedProducts(filtered);
        setRelatedIsFallback(false);
      } catch {
        if (!active) return;
        const fallback = SAMPLE_PRODUCTS.filter((p) => p.slug !== product!.slug).slice(0, 3);
        setRelatedProducts(fallback);
        setRelatedIsFallback(true);
      } finally {
        if (active) setLoadingRelated(false);
      }
    }

    void loadRelated();
    return () => {
      active = false;
    };
  }, [product]);

  if (loading) {
    return (
      <div
        className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
        aria-busy="true"
        aria-label={t.productDetail.loading}
      >
        <div className="mb-8 h-4 w-56 animate-pulse rounded bg-[#E6E2D8] dark:bg-[#28322B]" />
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="aspect-[4/3] w-full animate-pulse rounded-2xl bg-[#E6E2D8]/80 dark:bg-[#242D27]" />
          </div>
          <div className="lg:col-span-5">
            <div className="space-y-4 rounded-2xl border border-[#E6E2D8] bg-white p-7 dark:border-[#28322B] dark:bg-[#181E1A]">
              <div className="h-3.5 w-32 animate-pulse rounded bg-[#EFECE3] dark:bg-[#242D27]" />
              <div className="h-9 w-3/4 animate-pulse rounded bg-[#E6E2D8] dark:bg-[#28322B]" />
              <div className="h-10 w-40 animate-pulse rounded bg-[#EFECE3] dark:bg-[#242D27]" />
              <div className="h-12 w-full animate-pulse rounded-lg bg-[#E6E2D8] dark:bg-[#28322B]" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    const isServerErr = errorKind === 'server';
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <h1 className="font-display text-3xl font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
          {isServerErr ? t.productDetail.serverErrorTitle : t.productDetail.notFoundTitle}
        </h1>
        <p className="mt-3 text-sm text-[#545B54] dark:text-[#A8B0A8]">
          {isServerErr
            ? t.productDetail.serverErrorDescription
            : t.productDetail.notFoundDescription}
        </p>
        <Link
          to="/marketplace"
          className="mt-6 inline-flex h-11 items-center gap-2 rounded-lg bg-[#1B4332] px-5 text-sm font-medium text-white hover:bg-[#143326] dark:bg-[#40916C] dark:text-[#0D2219]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t.productDetail.backToMarketplace}
        </Link>
      </div>
    );
  }

  const galleryImages =
    product.imageUrls && product.imageUrls.length > 0
      ? product.imageUrls
      : product.imageUrl
        ? [product.imageUrl]
        : [];
  const primaryImageSrc = galleryImages[activeImageIndex] || galleryImages[0];

  const farmer = SAMPLE_FARMERS.find((f) => f.id === product.farmerId);
  const categoryMeta = CATEGORIES.find((c) => c.id === product.category);
  const categoryDisplay =
    language === 'te' && categoryMeta ? categoryMeta.teluguName : product.category;

  const isOutOfStock = product.availableQuantity <= 0;
  const belowMinOrder =
    product.availableQuantity > 0 && product.availableQuantity < product.minOrderQty;
  const cannotOrder = isOutOfStock || belowMinOrder;
  const lineTotal = product.pricePerUnit * quantity;
  const pricePerQuintal = product.pricePerUnit * 100;
  const quintalsDisplay =
    product.availableQuantityQuintals || (product.availableQuantity / 100).toFixed(2);

  const decreaseQty = () => setQuantity((q) => Math.max(product.minOrderQty, q - 1));
  const increaseQty = () =>
    setQuantity((q) => Math.min(product.availableQuantity, q + 1));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-xs text-[#6B726B] dark:text-[#9AA59A]">
        <Link to="/marketplace" className="inline-flex items-center gap-1 hover:text-[#1B4332] dark:hover:text-[#74C69D]">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          {t.nav.marketplace}
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          to={`/marketplace?category=${encodeURIComponent(product.category)}`}
          className="hover:text-[#1B4332] dark:hover:text-[#74C69D]"
        >
          {categoryDisplay}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="truncate text-[#1A1D1A] dark:text-[#F3F1EB]">{product.name}</span>
      </nav>

      {/* Main Purchase Module */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left: Product Gallery & Harvest Provenance */}
        <div className="lg:col-span-7">
          <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-[#E6E2D8] bg-[#EFECE3] dark:border-[#28322B] dark:bg-[#181E1A]">
            <SafeImage
              src={primaryImageSrc}
              alt={`${product.name} harvested in ${product.district}, Telangana`}
              artworkKey={product.artworkKey}
              title={product.name}
              subtitle={`${product.village}, ${product.district}`}
              objectPosition={product.imageObjectPosition}
              loading="eager"
              className="h-full w-full object-cover"
            />
          </div>

          {/* Thumbnail selector only when more than 1 image exists */}
          {galleryImages.length > 1 && (
            <div className="mt-3 grid grid-cols-4 gap-2.5 sm:grid-cols-6">
              {galleryImages.map((imgUrl, index) => {
                const isActive = index === activeImageIndex;
                return (
                  <button
                    key={`${imgUrl}-${index}`}
                    type="button"
                    onClick={() => setActiveImageIndex(index)}
                    aria-label={t.productDetail.thumbnailAria.replace(
                      '{index}',
                      String(index + 1)
                    )}
                    aria-current={isActive ? 'true' : undefined}
                    className={`aspect-[4/3] overflow-hidden rounded-lg border-2 bg-[#EFECE3] transition-all dark:bg-[#181E1A] ${
                      isActive
                        ? 'border-[#1B4332] ring-2 ring-[#1B4332]/20 dark:border-[#52B788]'
                        : 'border-[#E6E2D8] opacity-75 hover:opacity-100 dark:border-[#28322B]'
                    }`}
                  >
                    <SafeImage
                      src={imgUrl}
                      alt={`${product.name} thumbnail ${index + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          )}

          {/* Harvest Details Specification Table */}
          <div className="mt-8 rounded-xl border border-[#E6E2D8] bg-white p-6 dark:border-[#28322B] dark:bg-[#181E1A]">
            <h2 className="font-display text-xl font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
              {t.productDetail.harvestDetailsTitle}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#4B524B] dark:text-[#B2BCB2]">
              {product.description}
            </p>

            <dl className="mt-6 grid grid-cols-1 gap-4 border-t border-[#F0ECE3] pt-6 text-sm dark:border-[#242D27] sm:grid-cols-2">
              <div>
                <dt className="text-xs text-[#6B726B] dark:text-[#8E988E]">
                  {t.productDetail.origin}
                </dt>
                <dd className="mt-1 font-medium text-[#1A1D1A] dark:text-[#F3F1EB]">
                  {product.village}, {product.district}, {product.state || 'Telangana'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#6B726B] dark:text-[#8E988E]">
                  {t.productDetail.harvestAndVariety}
                </dt>
                <dd className="mt-1 font-medium text-[#1A1D1A] dark:text-[#F3F1EB]">
                  {product.harvestSeason} · {product.harvestDate}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#6B726B] dark:text-[#8E988E]">
                  {t.productDetail.farmingPractice}
                </dt>
                <dd className="mt-1 font-medium text-[#1A1D1A] dark:text-[#F3F1EB]">
                  {product.farmingPractice}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#6B726B] dark:text-[#8E988E]">
                  {t.productDetail.packaging}
                </dt>
                <dd className="mt-1 font-medium text-[#1A1D1A] dark:text-[#F3F1EB]">
                  {product.packagingNote}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#6B726B] dark:text-[#8E988E]">
                  {t.productDetail.quintalEquivalent}
                </dt>
                <dd className="mt-1 font-mono font-medium tabular-nums text-[#1A1D1A] dark:text-[#F3F1EB]">
                  {quintalsDisplay} q
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#6B726B] dark:text-[#8E988E]">
                  {t.productDetail.source}
                </dt>
                <dd className="mt-1 text-xs text-[#545B54] dark:text-[#A8B0A8]">
                  {product.isDemoData ? t.productDetail.sourceDemo : t.productDetail.sourceLive}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Right: Sticky Purchase & Farmer Card */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 space-y-6">
            <div className="rounded-2xl border border-[#E6E2D8] bg-white p-6 dark:border-[#28322B] dark:bg-[#181E1A] sm:p-7">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B726B] dark:text-[#9AA59A]">
                <span>{categoryDisplay}</span>
                <span aria-hidden="true">·</span>
                <span>{product.district}, {product.state || 'Telangana'}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {product.isDemoData
                    ? t.productDetail.sampleListing
                    : t.productDetail.liveCatalog}
                </span>
              </div>

              <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#1A1D1A] dark:text-[#F3F1EB]">
                {product.name}
              </h1>
              {product.isDemoData && product.teluguName && (
                <p className="mt-1 text-sm text-[#545B54] dark:text-[#A8B0A8]">
                  {product.teluguName}
                </p>
              )}

              {/* Price per kg & per quintal */}
              <div className="mt-5 border-y border-[#F0ECE3] py-4 dark:border-[#242D27]">
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-3xl font-semibold tabular-nums text-[#1B4332] dark:text-[#74C69D]">
                    ₹{product.pricePerUnit.toLocaleString('en-IN')}
                  </span>
                  <span className="text-sm text-[#545B54] dark:text-[#A8B0A8]">
                    {t.productDetail.perKg}
                  </span>
                </div>
                <p className="mt-1 font-mono text-xs tabular-nums text-[#545B54] dark:text-[#A8B0A8]">
                  ₹{pricePerQuintal.toLocaleString('en-IN')} {t.productDetail.perQuintal}{' '}
                  <span className="font-sans text-[#7A827A] dark:text-[#8E988E]">
                    ({t.productDetail.quintalNote})
                  </span>
                </p>
              </div>

              <div className="mt-4 space-y-1.5 text-sm text-[#4B524B] dark:text-[#B2BCB2]">
                <p className="tabular-nums">
                  {t.productDetail.availableStock}:{' '}
                  <strong className="font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
                    {isOutOfStock
                      ? t.marketplace.outOfStock
                      : `${product.availableQuantity.toLocaleString('en-IN')} ${product.unit} (${quintalsDisplay} q)`}
                  </strong>
                </p>
                <p className="tabular-nums">
                  {t.productDetail.minOrder}:{' '}
                  <strong className="font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
                    {product.minOrderQty} {product.unit}
                  </strong>
                </p>
              </div>

              {cannotOrder && (
                <div className="mt-4 rounded-lg border border-[#E9C46A]/60 bg-[#FDF8EA] px-3.5 py-2.5 text-xs text-[#8A5A00] dark:border-[#8A6D29]/60 dark:bg-[#2B2415] dark:text-[#E9C46A]">
                  {isOutOfStock
                    ? t.productDetail.outOfStockNotice
                    : t.productDetail.belowMoqNotice}
                </div>
              )}

              {/* Quantity Stepper */}
              <div className="mt-6">
                <label
                  htmlFor="product-qty"
                  className="block text-xs font-semibold text-[#545B54] dark:text-[#A8B0A8]"
                >
                  {t.productDetail.selectQuantity} ({product.unit})
                </label>
                <div className="mt-2 flex items-center justify-between gap-4">
                  <div className="inline-flex items-center rounded-lg border border-[#E6E2D8] bg-[#FAF9F6] dark:border-[#28322B] dark:bg-[#111512]">
                    <button
                      type="button"
                      disabled={cannotOrder || quantity <= product.minOrderQty}
                      onClick={decreaseQty}
                      aria-label="Decrease quantity"
                      className="inline-flex h-11 w-11 items-center justify-center text-[#1A1D1A] hover:bg-[#EFECE3] disabled:opacity-40 dark:text-[#F3F1EB] dark:hover:bg-[#1E2620]"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <input
                      id="product-qty"
                      type="number"
                      disabled={cannotOrder}
                      min={product.minOrderQty}
                      max={product.availableQuantity}
                      value={cannotOrder ? 0 : quantity}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        if (!Number.isNaN(val)) {
                          setQuantity(
                            Math.min(product.availableQuantity, Math.max(product.minOrderQty, val))
                          );
                        }
                      }}
                      className="h-11 w-16 bg-transparent text-center font-mono text-sm font-semibold tabular-nums text-[#1A1D1A] focus:outline-none disabled:opacity-50 dark:text-[#F3F1EB]"
                    />
                    <button
                      type="button"
                      disabled={cannotOrder || quantity >= product.availableQuantity}
                      onClick={increaseQty}
                      aria-label="Increase quantity"
                      className="inline-flex h-11 w-11 items-center justify-center text-[#1A1D1A] hover:bg-[#EFECE3] disabled:opacity-40 dark:text-[#F3F1EB] dark:hover:bg-[#1E2620]"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-[#6B726B] dark:text-[#8E988E]">
                      {t.productDetail.estimatedTotal}
                    </p>
                    <p className="font-mono text-xl font-semibold tabular-nums text-[#1A1D1A] dark:text-[#F3F1EB]">
                      ₹{cannotOrder ? '0' : lineTotal.toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-3">
                <button
                  type="button"
                  disabled={cannotOrder}
                  onClick={() => addToCart(product, quantity)}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#1B4332] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#143326] disabled:cursor-not-allowed disabled:bg-[#9CA39C] dark:bg-[#40916C] dark:text-[#0D2219] dark:hover:bg-[#52B788] dark:disabled:bg-[#3A433C] dark:disabled:text-[#8E988E]"
                >
                  <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {isOutOfStock
                      ? t.marketplace.outOfStock
                      : belowMinOrder
                        ? t.productDetail.insufficientStockForMoq
                        : t.productDetail.addToCartQty
                            .replace('{qty}', String(quantity))
                            .replace('{unit}', product.unit)}
                  </span>
                </button>

                <Link
                  to="/for-businesses"
                  className="inline-flex h-11 w-full items-center justify-center rounded-lg border border-[#E6E2D8] bg-[#FAF9F6] px-5 text-sm font-medium text-[#1A1D1A] transition-colors hover:bg-[#F2EFE9] dark:border-[#28322B] dark:bg-[#111512] dark:text-[#F3F1EB] dark:hover:bg-[#202822]"
                >
                  {t.productDetail.wholesaleCta}
                </Link>
              </div>
            </div>

            {/* Farmer Information Card */}
            <div className="rounded-2xl border border-[#E6E2D8] bg-white p-6 dark:border-[#28322B] dark:bg-[#181E1A]">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-medium text-[#6B726B] dark:text-[#8E988E]">
                  {t.productDetail.directFromGrower}
                </span>
                {product.verifiedFarmer && (
                  <span className="inline-flex items-center gap-1 font-medium text-[#1B4332] dark:text-[#74C69D]">
                    <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    {t.common.verifiedFarmer}
                  </span>
                )}
              </div>

              <div className="mt-4 flex items-center gap-4">
                {farmer && (
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full border border-[#E6E2D8] dark:border-[#28322B]">
                    <SafeImage
                      src={farmer.imageUrl}
                      alt={product.farmerName}
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                )}
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
                    {product.farmerName}
                  </h2>
                  <p className="text-xs text-[#545B54] dark:text-[#A8B0A8]">
                    {product.farmName ? `${product.farmName} · ` : ''}
                    {product.village}, {product.district}
                  </p>
                </div>
              </div>

              {farmer && (
                <p className="mt-3 text-sm leading-relaxed text-[#4B524B] dark:text-[#B2BCB2]">
                  {farmer.bio}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Related Harvests (Live API with labeled fallback) */}
      {(loadingRelated || relatedProducts.length > 0) && (
        <section className="mt-16 border-t border-[#E6E2D8] pt-12 dark:border-[#28322B]">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="font-display text-2xl font-semibold text-[#1A1D1A] dark:text-[#F3F1EB]">
              {t.productDetail.relatedTitle}
            </h2>
            <Link
              to="/marketplace"
              className="text-sm font-medium text-[#1B4332] hover:underline dark:text-[#74C69D]"
            >
              {t.productDetail.viewAllListings}
            </Link>
          </div>

          {!loadingRelated && relatedIsFallback && (
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-[#E6E2D8] bg-[#F2EFE9] px-3.5 py-2.5 text-xs text-[#3A403A] dark:border-[#28322B] dark:bg-[#181E1A] dark:text-[#CBD3CB]">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1B4332] dark:text-[#74C69D]" />
              <span>{t.productDetail.relatedFallbackNote}</span>
            </div>
          )}

          {loadingRelated ? (
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3" aria-busy="true">
              {[0, 1, 2].map((idx) => (
                <div
                  key={idx}
                  className="overflow-hidden rounded-xl border border-[#E6E2D8] bg-white dark:border-[#28322B] dark:bg-[#181E1A]"
                >
                  <div className="aspect-[4/3] w-full animate-pulse bg-[#E6E2D8]/80 dark:bg-[#242D27]" />
                  <div className="space-y-2.5 p-5">
                    <div className="h-3 w-24 animate-pulse rounded bg-[#EFECE3] dark:bg-[#242D27]" />
                    <div className="h-5 w-2/3 animate-pulse rounded bg-[#E6E2D8] dark:bg-[#28322B]" />
                    <div className="h-8 w-full animate-pulse rounded bg-[#EFECE3] dark:bg-[#242D27]" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
              {relatedProducts.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
