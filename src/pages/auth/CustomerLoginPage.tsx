import { ShoppingBag } from 'lucide-react';
import { RoleLoginForm } from '../../components/auth/RoleLoginForm';

export function CustomerLoginPage() {
  return (
    <RoleLoginForm
      expectedRole="CUSTOMER"
      portalLabel="Customer Portal"
      headline="Fresh from farms to your doorstep."
      description="Discover Telangana-grown grains, pulses, groundnuts, vegetables, and seasonal fruits directly from verified growers."
      buttonLabel="Login as Customer"
      registerLink="/register?role=CUSTOMER"
      registerLabel="Create a customer account"
      highlights={[
        'Compare transparent per-kg prices with farm origin',
        'Track every order from Pending to Delivered',
        'Save delivery addresses for faster COD checkout',
      ]}
      imageUrl="/src/assets/images/product_sona_masoori_rice_1796106222059.jpg"
      imageAlt="Freshly harvested Sona Masoori rice grains"
      imageCaption="Household Direct-from-Farm Marketplace"
      accentPanelClass="bg-[#235741] dark:bg-[#1B3F30]"
      accentBadgeClass="border-white/25 bg-white/10 text-[#E9F7EF]"
      accentButtonClass="bg-[#235741] text-white hover:bg-[#1B4332] dark:bg-[#52B788] dark:text-[#0D2219] dark:hover:bg-[#74C69D]"
      otherPortals={[
        { role: 'FARMER', label: 'Farmer Login', to: '/login/farmer' },
        { role: 'BUSINESS', label: 'Business Login', to: '/login/business' },
      ]}
      icon={<ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />}
    />
  );
}
