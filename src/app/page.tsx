'use client';

import dynamic from 'next/dynamic';

const UnblockPaymentPage = dynamic(
  () => import('@/components/UnblockPaymentPage'),
  { ssr: false }
);

export default function Home() {
  return <UnblockPaymentPage />;
}
