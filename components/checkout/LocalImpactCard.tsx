"use client"

import { motion } from "framer-motion"
import type { MerchantCategory } from "@/lib/types"

interface Props {
  discountPercent: number
  merchantName: string
  category: MerchantCategory
}

/** Heuristic: average transaction value by category in EUR */
const AVG_SPEND: Record<MerchantCategory, number> = {
  cafe: 4.5,
  bakery: 3.8,
  restaurant: 12.0,
  bookshop: 9.5,
  pharmacy: 6.0,
  retail: 22.0,
}

/** kg CO2 saved vs. ordering equivalent online (packaging + delivery) */
const CO2_VS_ONLINE: Record<MerchantCategory, number> = {
  cafe: 0.31,
  bakery: 0.28,
  restaurant: 0.55,
  bookshop: 0.74,
  pharmacy: 0.42,
  retail: 1.15,
}

function Stat({
  icon,
  value,
  label,
}: {
  icon: string
  value: string
  label: string
}) {
  return (
    <div className="flex flex-col items-center gap-0.5">
      <span className="text-2xl" aria-hidden>
        {icon}
      </span>
      <span className="text-base font-black text-slate-900">{value}</span>
      <span className="text-center text-[10px] leading-tight text-slate-500">
        {label}
      </span>
    </div>
  )
}

export default function LocalImpactCard({
  discountPercent,
  merchantName,
  category,
}: Props) {
  const avg = AVG_SPEND[category] ?? 5
  const co2 = CO2_VS_ONLINE[category] ?? 0.4
  const localEur = +(avg * (1 - discountPercent / 100)).toFixed(2)

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.35, duration: 0.4 }}
      className="overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-50 to-teal-50 p-5 shadow-sm ring-1 ring-emerald-100"
    >
      <div className="flex items-center gap-2">
        <span className="text-xl" aria-hidden>
          🌿
        </span>
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
            Your local impact
          </p>
          <p className="text-[11px] text-emerald-600">
            vs. ordering the equivalent online
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3 border-t border-emerald-100 pt-4">
        <Stat icon="♻️" value={`${co2} kg`} label="CO₂ saved vs. delivery" />
        <Stat
          icon="🏘️"
          value={`€${localEur}`}
          label={`stayed in Stuttgart economy`}
        />
        <Stat
          icon="❤️"
          value="1"
          label={`local business supported — ${merchantName.split(" ")[0]}`}
        />
      </div>

      <p className="mt-3 text-center text-[10px] text-emerald-500">
        Inner-city retail vitality — the Sparkassen mission in action.
      </p>
    </motion.div>
  )
}
