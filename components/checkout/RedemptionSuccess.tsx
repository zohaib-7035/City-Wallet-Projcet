"use client"

import { motion } from "framer-motion"

interface Props {
  merchantName: string
  discountPercent: number
  onDone: () => void
}

export default function RedemptionSuccess({
  merchantName,
  discountPercent,
  onDone,
}: Props) {
  return (
    <div className="grid min-h-screen place-items-center bg-gradient-to-b from-emerald-50 to-white px-6">
      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 16 }}
        className="w-full max-w-sm rounded-3xl bg-white p-8 text-center shadow-2xl ring-1 ring-black/5"
      >
        <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-emerald-100 text-5xl">
          ✅
        </div>
        <h1 className="mt-4 text-3xl font-black text-slate-900">
          You saved {discountPercent}%
        </h1>
        <p className="mt-2 text-slate-500">
          See you again at <span className="font-semibold">{merchantName}</span>.
        </p>
        <button
          type="button"
          onClick={onDone}
          className="mt-6 inline-flex h-12 items-center justify-center rounded-2xl bg-emerald-500 px-6 font-semibold text-white shadow-lg transition hover:brightness-110"
        >
          Back to wallet
        </button>
      </motion.div>
    </div>
  )
}
