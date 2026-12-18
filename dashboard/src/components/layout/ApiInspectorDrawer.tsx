import React, { useState } from 'react'
import { X, Copy, Check, Trash2, Server, ArrowUpRight } from 'lucide-react'
import { useAdmin } from '../../context/AdminContext'
import { formatTimeAgo } from '../../utils/format'

export const ApiInspectorDrawer: React.FC = () => {
  const { inspectorOpen, setInspectorOpen, apiLogs, clearLogs, backendConfig } = useAdmin()
  const [copiedId, setCopiedId] = useState<string | null>(null)

  if (!inspectorOpen) return null

  const copyPayload = (id: string, data: unknown) => {
    navigator.clipboard.writeText(JSON.stringify(data ?? {}, null, 2))
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 1600)
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-[1px]">
      <div className="w-full max-w-xl bg-white h-full border-l border-slate-200 flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
          <div className="flex items-center gap-2.5 min-w-0">
            <Server className="w-4 h-4 text-brand shrink-0" />
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-slate-900">Backend API Payload Inspector</h2>
              <p className="text-xs text-slate-500 font-mono truncate">
                {backendConfig.mode === 'api' ? `LIVE · ${backendConfig.apiBaseUrl}` : `LOCAL SYNC · Target: ${backendConfig.apiBaseUrl}`}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {apiLogs.length > 0 && (
              <button
                type="button"
                onClick={clearLogs}
                className="btn-secondary text-xs px-2.5 py-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={() => setInspectorOpen(false)}
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
              aria-label="Close inspector"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
          Every change made in this dashboard constructs a typed REST request and JSON payload ready for your backend server. Switch between Local Sync and Live API in Settings.
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {apiLogs.length === 0 ? (
            <div className="text-center py-16 border border-dashed border-slate-200 rounded-xl">
              <ArrowUpRight className="w-6 h-6 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-700">No outgoing requests yet</p>
              <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                Update an order status, edit a product, or save settings to inspect the exact endpoint and JSON payload here.
              </p>
            </div>
          ) : (
            apiLogs.map((log) => (
              <div
                key={log.id}
                className="rounded-xl border border-slate-200 bg-white overflow-hidden"
              >
                <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 bg-slate-50 border-b border-slate-200">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-brand text-white shrink-0">
                      {log.method}
                    </span>
                    <span className="font-mono text-xs text-slate-800 truncate">{log.endpoint}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 text-[11px] text-slate-500 font-mono tabular-nums">
                    <span className={log.status === 'ok' ? 'text-emerald-700 font-semibold' : 'text-red-600 font-semibold'}>
                      {log.status === 'ok' ? `${log.statusCode} OK` : 'ERR'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{formatTimeAgo(log.timestamp)}</span>
                  </div>
                </div>

                {log.error && (
                  <div className="px-3.5 py-2 bg-red-50 text-xs text-red-700 border-b border-red-100">
                    {log.error}
                  </div>
                )}

                {log.payload !== undefined && (
                  <div className="relative p-3.5 bg-slate-950 text-slate-100">
                    <button
                      type="button"
                      onClick={() => copyPayload(log.id, log.payload)}
                      className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded bg-slate-800 px-2 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-700 cursor-pointer"
                    >
                      {copiedId === log.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      {copiedId === log.id ? 'Copied' : 'Copy JSON'}
                    </button>
                    <pre className="font-mono text-[11px] leading-relaxed overflow-x-auto max-h-56 pr-20">
                      {JSON.stringify(log.payload, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
