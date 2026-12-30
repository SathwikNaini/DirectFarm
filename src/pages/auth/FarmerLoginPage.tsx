import { Sprout } from 'lucide-react';
import { RoleLoginForm } from '../../components/auth/RoleLoginForm';

export function FarmerLoginPage() {
  return (
    <RoleLoginForm
      expectedRole="FARMER"
      portalLabel="Farmer Portal"
      headline="Your farm. Your market. Your growth."
      description="List harvests directly from your Telangana farm, manage live stock, and accept orders from households and bulk buyers without middlemen."
      buttonLabel="Login as Farmer"
      registerLink="/register?role=FARMER"
      registerLabel="Register your farm"
      highlights={[
        'Publish and update crop listings in real time',
        'Accept, pack, ship, and track direct orders',
        'Keep full transparency on per-kilogram farm-gate pricing',
      ]}
      imageUrl="/src/assets/images/hero_telangana_farm_1796106220402.jpg"
      imageAlt="Sunlit agricultural farmland in Telangana"
      imageCaption="DirectFarm Grower Network · Telangana"
      accentPanelClass="bg-[#1B4332] dark:bg-[#143326]"
      accentBadgeClass="border-white/25 bg-white/10 text-[#D8F3DC]"
      accentButtonClass="bg-[#1B4332] text-white hover:bg-[#143326] dark:bg-[#40916C] dark:text-[#0D2219] dark:hover:bg-[#52B788]"
      otherPortals={[
        { role: 'CUSTOMER', label: 'Customer Login', to: '/login/customer' },
        { role: 'BUSINESS', label: 'Business Login', to: '/login/business' },
      ]}
      icon={<Sprout className="h-3.5 w-3.5" aria-hidden="true" />}
    />
  );
}
