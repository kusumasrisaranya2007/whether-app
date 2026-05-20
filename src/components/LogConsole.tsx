/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Terminal, Database, RefreshCw, Trash2, CheckCircle, AlertTriangle } from 'lucide-react';
import { NetworkLog } from '../types';

interface LogConsoleProps {
  logs: NetworkLog[];
  onClear: () => void;
}

export default function LogConsole(props: LogConsoleProps) {
  const { logs, onClear } = props;

  return (
    <div className="bg-black border-2 border-[#ff007f] text-xs p-5 font-mono flex flex-col h-80 relative">
      {/* Glitch Overlay scanlines */}
      <div className="scanlines absolute inset-0 opacity-15 pointer-events-none"></div>

      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4 z-10">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-[#ff007f]" />
          <span className="text-[#ff007f] font-black tracking-widest uppercase">
            ASYNC QUANTUM TELEMETRY STREAM
          </span>
          <span className="text-[9px] bg-[#00f0ff]/10 text-[#00f0ff] px-2 py-0.5 border border-[#00f0ff]/30 font-bold">
            REST_GET_POST_PORT_3000
          </span>
        </div>
        
        <button
          onClick={onClear}
          id="clear-logs-btn"
          className="text-slate-500 hover:text-[#ff007f] border border-slate-900 hover:border-[#ff007f] px-3 py-1 font-bold transition-all cursor-pointer text-[10px] uppercase"
          title="Flush request records"
        >
          <Trash2 className="w-3.5 h-3.5 inline mr-1" />
          <span>PURGE TRACE</span>
        </button>
      </div>

      {/* Log list */}
      <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 text-[11px] leading-relaxed z-10">
        {logs.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-500 py-12">
            <Database className="w-8 h-8 mb-2 opacity-30 text-slate-400" />
            <p className="font-bold text-xs uppercase tracking-widest text-[#00f0ff]">SYSTEM SILENT</p>
            <p className="text-[10px] opacity-70">Awaiting asynchronous triggers on the radar or e-storefront grids.</p>
          </div>
        ) : (
          logs.map((log) => (
            <div
              key={log.id}
              className="border-b border-slate-900 pb-2 bg-slate-950/40 p-2 border border-slate-900"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5 font-bold">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="text-[9px] text-slate-500 font-mono font-normal">[{log.timestamp}]</span>
                  <span className="px-1.5 py-0.2 bg-[#00f0ff]/10 text-[#00f0ff] border border-[#00f0ff]/20 text-[9px] font-bold">
                    {log.method}
                  </span>
                  <span className="text-[#00f0ff] select-all truncate max-w-xs sm:max-w-md md:max-w-xl">
                    {log.url}
                  </span>
                </div>
                
                <div className="flex items-center gap-2 shrink-0">
                  {log.durationMs !== undefined && (
                    <span className="text-[#ff007f] text-[9.5px]">
                      {log.durationMs}ms
                    </span>
                  )}
                  {log.responseSize && (
                    <span className="text-slate-500 text-[9px]">
                      ({log.responseSize})
                    </span>
                  )}
                  {log.status === "PENDING" ? (
                    <span className="text-amber-500 flex items-center gap-1 text-[9.5px] animate-pulse font-bold">
                      <RefreshCw className="w-2.5 h-2.5 animate-spin" /> PENDING
                    </span>
                  ) : log.status === "ERROR" || log.status >= 400 ? (
                    <span className="text-[#ff007f] flex items-center gap-1 font-bold text-[9.5px]">
                      <AlertTriangle className="w-3 h-3" /> FAILED
                    </span>
                  ) : (
                    <span className="text-emerald-450 flex items-center gap-1 font-bold text-[9.5px]">
                      <CheckCircle className="w-3 h-3 text-emerald-450" /> {log.status}
                    </span>
                  )}
                </div>
              </div>

              {log.payload && (
                <details className="mt-1 group cursor-pointer">
                  <summary className="text-[10px] text-slate-500 hover:text-[#00f0ff] select-none list-none flex items-center gap-1">
                    <span className="transition-transform group-open:rotate-90">▶</span>
                    <span>EXPAND PAYLOAD STREAM</span>
                  </summary>
                  <pre className="mt-1.5 p-2.5 bg-black border border-slate-800 text-slate-350 text-[10px] overflow-x-auto select-all max-h-36 font-mono leading-relaxed">
                    {JSON.stringify(log.payload, null, 2)}
                  </pre>
                </details>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
