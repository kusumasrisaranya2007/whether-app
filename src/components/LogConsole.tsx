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
    <div className="bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 text-xs p-4 rounded-xl font-mono flex flex-col h-72">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2.5 mb-3 font-sans">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <span className="text-slate-800 dark:text-slate-200 font-bold tracking-wide uppercase">
            Network Request Log
          </span>
          <span className="text-[10px] bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 px-1.5 py-0.5 border border-indigo-100 dark:border-indigo-900/50 rounded-md font-semibold font-mono">
            GET_STREAM
          </span>
        </div>
        
        <button
          onClick={onClear}
          id="clear-logs-btn"
          className="text-slate-400 hover:text-rose-500 flex items-center gap-1 border border-transparent hover:border-slate-200 dark:hover:border-slate-800 px-2 py-1 rounded-lg transition-all cursor-pointer font-sans text-xs font-semibold"
          title="Clear request history"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear Logs</span>
        </button>
      </div>

      {/* Log list */}
      <div className="flex-1 overflow-y-auto space-y-2 pr-1 font-mono text-[11px] leading-relaxed">
        {logs.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-500 py-8 font-sans">
            <Database className="w-6 h-6 mb-2 opacity-40 text-slate-400" />
            <p className="font-semibold text-xs uppercase tracking-wider">Awaiting requests</p>
            <p className="text-[11px] opacity-70">Query locations to capture RESTful API package traces</p>
          </div>
        ) : (
          logs.map((log) => (
            <div
              key={log.id}
              className="border-l-2 p-2 rounded-r-lg bg-white dark:bg-slate-900/40 border-slate-250 dark:border-slate-800 hover:bg-slate-100/50 dark:hover:bg-slate-900/60 transition-all shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] text-slate-400 dark:text-slate-500">{log.timestamp}</span>
                  <span className="px-1.5 py-0.2 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-450 border border-emerald-100 dark:border-emerald-900/40 text-[10px] rounded-md font-bold">
                    {log.method}
                  </span>
                  <span className="text-slate-600 dark:text-slate-350 select-all truncate max-w-xs sm:max-w-md md:max-w-xl">
                    {log.url}
                  </span>
                </div>
                
                <div className="flex items-center gap-2 shrink-0">
                  {log.durationMs !== undefined && (
                    <span className="text-indigo-650 dark:text-indigo-400 text-[10px] font-semibold">
                      {log.durationMs}ms
                    </span>
                  )}
                  {log.responseSize && (
                    <span className="text-slate-400 text-[10px]">
                      ({log.responseSize})
                    </span>
                  )}
                  {log.status === "PENDING" ? (
                    <span className="text-amber-550 dark:text-amber-400 flex items-center gap-1 text-[10px] animate-pulse font-bold">
                      <RefreshCw className="w-2.5 h-2.5 animate-spin" /> PENDING
                    </span>
                  ) : log.status === "ERROR" || log.status >= 400 ? (
                    <span className="text-rose-600 dark:text-rose-400 flex items-center gap-1 font-bold text-[10px]">
                      <AlertTriangle className="w-3 h-3" /> FAILED
                    </span>
                  ) : (
                    <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-bold text-[10px]">
                      <CheckCircle className="w-3 h-3" /> OK {log.status}
                    </span>
                  )}
                </div>
              </div>

              {log.payload && (
                <details className="mt-1.5 group cursor-pointer font-sans text-xs">
                  <summary className="text-[11px] text-slate-400 dark:text-slate-500 hover:text-indigo-550 dark:hover:text-indigo-400 select-none list-none flex items-center gap-1">
                    <span className="transition-transform group-open:rotate-90">▶</span>
                    <span className="font-medium">Inspect Response Stream</span>
                  </summary>
                  <pre className="mt-1.5 p-2 bg-slate-900 text-slate-100 rounded-lg text-[10px] overflow-x-auto select-all max-h-36 font-mono leading-relaxed shadow-inner">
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
