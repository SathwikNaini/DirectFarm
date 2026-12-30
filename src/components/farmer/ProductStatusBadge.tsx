import type { ProductStatus } from '../../types';

interface ProductStatusBadgeProps {
  status: ProductStatus;
}

const STATUS_STYLES: Record<
  ProductStatus,
  { label: string; className: string; dotClassName: string }
> = {
  ACTIVE: {
    label: 'Active',
    className:
      'border-[#B7E4C7] bg-[#F3F8F5] text-[#1B4332] dark:border-[#2D6A4F]/60 dark:bg-[#162920] dark:text-[#74C69D]',
    dotClassName: 'bg-[#2D6A4F] dark:bg-[#74C69D]',
  },
  DRAFT: {
    label: 'Draft',
    className:
      'border-[#D5CFC2] bg-[#F2EFE9] text-[#4A4F4A] dark:border-[#3A433C] dark:bg-[#202622] dark:text-[#C4CCC4]',
    dotClassName: 'bg-[#6B726B] dark:bg-[#9BA39B]',
  },
  OUT_OF_STOCK: {
    label: 'Out of Stock',
    className:
      'border-[#E9C46A]/60 bg-[#FDF8EA] text-[#8A5A00] dark:border-[#8A6D29]/60 dark:bg-[#2B2415] dark:text-[#E9C46A]',
    dotClassName: 'bg-[#B7791F] dark:bg-[#E9C46A]',
  },
  ARCHIVED: {
    label: 'Archived',
    className:
      'border-[#E2B8B8] bg-[#FAF0F0] text-[#8B2E2E] dark:border-[#6B3232]/60 dark:bg-[#291919] dark:text-[#E69F9F]',
    dotClassName: 'bg-[#B44A4A] dark:bg-[#E69F9F]',
  },
};

export function ProductStatusBadge({ status }: ProductStatusBadgeProps) {
  const style = STATUS_STYLES[status] ?? STATUS_STYLES.DRAFT;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${style.className}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${style.dotClassName}`}
        aria-hidden="true"
      />
      {style.label}
    </span>
  );
}
