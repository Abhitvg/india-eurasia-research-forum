import DigiEurasiaClient from '@/src/components/DigiEurasiaClient';
import { defaultContent } from '@/src/data/siteContent';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata(
  '/digieurasia',
  'DigiEurasia | IERF',
  "A community-driven digital repository capturing the heritage, culture and landscapes of Eurasia through photography.",
);

export default function DigiEurasia() {
  return <DigiEurasiaClient digieurasia={defaultContent.digieurasia} />;
}
