/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Database, Eye, ChevronDown, ChevronRight, Copy, Check } from 'lucide-react';

interface RawJsonViewerProps {
  data: any;
  title?: string;
}

interface JsonNodeProps {
  key?: React.Key;
  name: string | number;
  value: any;
  isLast: boolean;
  level: number;
}

function JsonNode(props: JsonNodeProps) {
  const { name, value, isLast, level } = props;
  const [collapsed, setCollapsed] = useState<boolean>(level > 1);

  const indent = '  '.repeat(level);
  const isObject = value !== null && typeof value === 'object';

  if (!isObject) {
    let valueStr = '';
    let valueClass = '';

    if (typeof value === 'string') {
      valueStr = `"${value}"`;
      valueClass = 'text-emerald-600 dark:text-emerald-400';
    } else if (typeof value === 'number') {
      valueStr = String(value);
      valueClass = 'text-amber-600 dark:text-amber-450';
    } else if (typeof value === 'boolean') {
      valueStr = String(value);
      valueClass = 'text-indigo-600 dark:text-indigo-400 font-semibold';
    } else if (value === null) {
      valueStr = 'null';
      valueClass = 'text-slate-400 dark:text-slate-500 font-semibold';
    } else {
      valueStr = String(value);
      valueClass = 'text-slate-600 dark:text-slate-350';
    }

    return (
      <div className="font-mono text-xs leading-relaxed hover:bg-slate-100 dark:hover:bg-slate-800/60 px-2 py-0.5 rounded transition-all">
        <span className="text-slate-400">{indent}</span>
        {name !== '' && <span className="text-indigo-650 dark:text-indigo-400 mr-1">"{name}":</span>}
        <span className={valueClass}>{valueStr}</span>
        {!isLast && <span className="text-slate-400 dark:text-slate-500">,</span>}
      </div>
    );
  }

  const isArray = Array.isArray(value);
  const keys = Object.keys(value);
  const bracketOpen = isArray ? '[' : '{';
  const bracketClose = isArray ? ']' : '}';

  if (keys.length === 0) {
    return (
      <div className="font-mono text-xs leading-relaxed px-2">
        <span className="text-slate-400">{indent}</span>
        {name !== '' && <span className="text-indigo-650 dark:text-indigo-450 mr-1">"{name}":</span>}
        <span className="text-slate-400">{bracketOpen}{bracketClose}</span>
        {!isLast && <span className="text-slate-400 dark:text-slate-500">,</span>}
      </div>
    );
  }

  return (
    <div className="font-mono text-xs leading-relaxed">
      <div 
        onClick={() => setCollapsed(!collapsed)}
        className="flex items-center hover:bg-slate-100 dark:hover:bg-slate-800/60 px-2 py-0.5 rounded cursor-pointer transition-all select-none"
      >
        <span className="text-slate-400">{indent}</span>
        <span className="text-indigo-550 dark:text-indigo-400 mr-1">
          {collapsed ? <ChevronRight className="w-3.5 h-3.5 inline" /> : <ChevronDown className="w-3.5 h-3.5 inline" />}
        </span>
        {name !== '' && <span className="text-indigo-650 dark:text-indigo-400 mr-1">"{name}":</span>}
        <span className="text-slate-550 dark:text-slate-400">
          {bracketOpen}{collapsed ? ` ... ${keys.length} items ` : ''}
        </span>
      </div>

      {!collapsed && (
        <div className="border-l border-slate-200 dark:border-slate-850 ml-3 md:ml-4">
          {keys.map((key, index) => (
            <JsonNode
              key={key}
              name={isArray ? '' : key}
              value={value[key]}
              isLast={index === keys.length - 1}
              level={level + 1}
            />
          ))}
        </div>
      )}

      {!collapsed && (
        <div className="px-2">
          <span className="text-slate-400">{indent}</span>
          <span className="text-slate-550 dark:text-slate-400">{bracketClose}</span>
          {!isLast && <span className="text-slate-400 dark:text-slate-500">,</span>}
        </div>
      )}
    </div>
  );
}

export default function RawJsonViewer(props: RawJsonViewerProps) {
  const { data, title = 'API Response Stream Payload' } = props;
  const [copied, setCopied] = useState<boolean>(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(JSON.stringify(data, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2050);
  };

  return (
    <div className="bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 text-xs p-4 rounded-xl font-mono flex flex-col max-h-[500px]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2.5 mb-3 font-sans">
        <div className="flex items-center gap-2">
          <Database className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <span className="text-slate-800 dark:text-slate-200 font-bold tracking-wide uppercase">
            {title}
          </span>
          <span className="text-[10px] bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 px-1.5 py-0.5 border border-indigo-100 dark:border-indigo-900/40 rounded-md font-semibold select-none font-mono">
            GEOJSON
          </span>
        </div>
        
        <button
          onClick={handleCopy}
          id="copy-json-btn"
          className="text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center gap-1.5 border border-transparent hover:border-slate-200 dark:hover:border-slate-850 px-2 py-1 rounded-lg transition-all cursor-pointer font-sans text-xs font-semibold"
          title="Copy payload to Clipboard"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
              <span className="text-emerald-600 dark:text-emerald-450 text-[11px]">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy JSON</span>
            </>
          )}
        </button>
      </div>

      {/* JSON content scroll */}
      <div className="flex-1 overflow-auto pr-1">
        {data ? (
          <div className="py-1">
            <JsonNode name="" value={data} isLast={true} level={0} />
          </div>
        ) : (
          <div className="h-full py-12 flex flex-col items-center justify-center text-slate-450 dark:text-slate-500 font-sans">
            <Eye className="w-8 h-8 mb-2 opacity-40 text-slate-450 dark:text-slate-500" />
            <p className="font-semibold text-xs uppercase tracking-wider">Awaiting dynamic data</p>
            <p className="text-[11px] opacity-70">Execute a location search to inspect full response payload</p>
          </div>
        )}
      </div>
    </div>
  );
}
