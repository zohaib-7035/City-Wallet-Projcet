"use client"

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

const DATA = [
  { hour: "9", tx: 6, normal: true },
  { hour: "10", tx: 9, normal: true },
  { hour: "11", tx: 5, normal: false },
  { hour: "12", tx: 4, normal: false },
  { hour: "13", tx: 7, normal: false },
  { hour: "14", tx: 12, normal: true },
  { hour: "15", tx: 14, normal: true },
  { hour: "16", tx: 11, normal: true },
  { hour: "17", tx: 13, normal: true },
  { hour: "18", tx: 16, normal: true },
  { hour: "19", tx: 12, normal: true },
  { hour: "20", tx: 8, normal: true },
]

export default function VolumeChart() {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-slate-900">
              Payone tx density · Tuesday
            </h3>
            <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-widest text-amber-700 ring-1 ring-amber-200">
              SIM
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Red bars = quiet periods (G_d {">"} 0.4) — offer trigger window
          </p>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-slate-500">
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-sm bg-emerald-500" />
            Normal
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-sm bg-red-400" />
            Quiet
          </span>
        </div>
      </div>
      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={DATA}
            margin={{ top: 4, right: 8, bottom: 4, left: -16 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis
              dataKey="hour"
              tick={{ fontSize: 11, fill: "#64748b" }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "#64748b" }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              cursor={{ fill: "rgba(30,41,59,0.06)" }}
              contentStyle={{
                borderRadius: 12,
                border: "1px solid #e2e8f0",
                fontSize: 12,
              }}
              formatter={(value: number) => [`${value} tx`, "Volume"]}
              labelFormatter={(l) => `${l}:00`}
            />
            <Bar dataKey="tx" radius={[6, 6, 0, 0]}>
              {DATA.map((d, i) => (
                <Cell
                  key={i}
                  fill={d.normal ? "#10b981" : "#f87171"}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
