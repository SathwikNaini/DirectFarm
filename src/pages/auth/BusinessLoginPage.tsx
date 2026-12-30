import { Building2 } from 'lucide-react';
import { RoleLoginForm } from '../../components/auth/RoleLoginForm';

export function BusinessLoginPage() {
  return (
    <RoleLoginForm
      expectedRole="BUSINESS"
      portalLabel="Business Buyer Portal"
      headline="Smarter sourcing for your business."
      description="Built for restaurants, kirana retailers, wholesalers, mills, and institutional buyers sourcing regional agricultural staples at scale."
      buttonLabel="Login as Business"
      registerLink="/register?role=BUSINESS"
      registerLabel="Register your business"
      highlights={[
        'Access your verified business procurement profile',
        'Explore wholesale lots across Telangana districts',
        'Plan repeatable farm-direct commodity sourcing',
      ]}
      imageUrl="/src/assets/images/product_maize_groundnuts_1796106223642.jpg"
      imageAlt="Bulk agricultural maize and groundnuts harvest"
      imageCaption="Commercial & Wholesale Sourcing · Telangana"
      accentPanelClass="bg-[#162C22] dark:bg-[#102119]"
      accentBadgeClass="border-[#D4A03C]/40 bg-[#D4A03C]/15 text-[#F5D996]"
      accentButtonClass="bg-[#162C22] text-white hover:bg-[#0D2219] dark:bg-[#40916C] dark:text-[#0D2219] dark:hover:bg-[#52B788]"
      otherPortals={[
        { role: 'FARMER', label: 'Farmer Login', to: '/login/farmer' },
        { role: 'CUSTOMER', label: 'Customer Login', to: '/login/customer' },
      ]}
      icon={<Building2 className="h-3.5 w-3.5" aria-hidden="true" />}
    />
  );
}
