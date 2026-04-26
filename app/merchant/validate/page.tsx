"use client"

import MerchantScan from "@/components/merchant/MerchantScan"

export default function MerchantValidatePage() {
  return (
    <div className="mx-auto max-w-md px-4 py-8">
      <header className="mb-4 text-center">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
          POS terminal · Café Müller
        </p>
        <h1 className="mt-1 text-2xl font-black tracking-tight text-slate-900">
          Validate token
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Scan or paste the customer&apos;s token id to apply the discount.
        </p>
      </header>
      <MerchantScan />
    </div>
  )
}
