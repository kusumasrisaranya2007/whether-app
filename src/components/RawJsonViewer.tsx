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
      valueClass = 'text-emerald-450';
    } else if (typeof value === 'number') {
      valueStr = String(value);
      valueClass = 'text-amber-500';
    } else if (typeof value === 'boolean') {
      valueStr = String(value);
      valueClass = 'text-[#00f0ff] font-bold';
    } else if (value === null) {
      valueStr = 'null';
      valueClass = 'text-slate-500 font-bold';
    } else {
      valueStr = String(value);
      valueClass = 'text-slate-300';
    }

    return (
      <div className="font-mono text-xs leading-relaxed hover:bg-slate-900/60 px-2 py-0.5 rounded transition-all">
        <span className="text-slate-600">{indent}</span>
        {name !== '' && <span className="text-[#ff007f] mr-1">"{name}":</span>}
        <span className={valueClass}>{valueStr}</span>
        {!isLast && <span className="text-slate-600">,</span>}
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
        <span className="text-slate-600">{indent}</span>
        {name !== '' && <span className="text-[#ff007f] mr-1">"{name}":</span>}
        <span className="text-slate-550">{bracketOpen}{bracketClose}</span>
        {!isLast && <span className="text-slate-600">,</span>}
      </div>
    );
  }

  return (
    <div className="font-mono text-xs leading-relaxed">
      <div 
        onClick={() => setCollapsed(!collapsed)}
        className="flex items-center hover:bg-slate-900/40 px-2 py-0.5 rounded cursor-pointer transition-all select-none"
      >
        <span className="text-slate-600">{indent}</span>
        <span className="text-[#00f0ff] mr-1">
          {collapsed ? <ChevronRight className="w-3.5 h-3.5 inline" /> : <ChevronDown className="w-3.5 h-3.5 inline" />}
        </span>
        {name !== '' && <span className="text-[#ff007f] mr-1">"{name}":</span>}
        <span className="text-slate-500">
          {bracketOpen}{collapsed ? ` ... ${keys.length} items ` : ''}
        </span>
      </div>

      {!collapsed && (
        <div className="border-l border-slate-900 ml-4">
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
          <span className="text-slate-600">{indent}</span>
          <span className="text-slate-500">{bracketClose}</span>
          {!isLast && <span className="text-slate-600">,</span>}
        </div>
      )}
    </div>
  );
}

export default function RawJsonViewer(props: RawJsonViewerProps) {
  const { data, title = 'PLANETARY STREAM RADAR PAYLOAD' } = props;
  const [copied, setCopied] = useState<boolean>(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(JSON.stringify(data, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2050);
  };

  return (
    <div className="bg-black border-2 border-[#00f0ff] text-xs p-5 font-mono flex flex-col h-80 relative">
      {/* Glitch overlay */}
      <div className="scanlines absolute inset-0 opacity-15 pointer-events-none"></div>

      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4 z-10">
        <div className="flex items-center gap-2">
          <Database className="w-4 h-4 text-[#00f0ff]" />
          <span className="text-[#00f0ff] font-black tracking-widest uppercase">
            {title}
          </span>
          <span className="text-[9px] bg-[#ff007f]/10 text-[#ff007f] px-2 py-0.5 border border-[#ff007f]/30 font-bold select-none">
            GEOJSON_MATRIX
          </span>
        </div>
        
        <button
          onClick={handleCopy}
          id="copy-json-btn"
          className="text-slate-500 hover:text-[#00f0ff] border border-slate-900 hover:border-[#00f0ff] px-3 py-1 font-bold transition-all cursor-pointer text-[10px] uppercase"
          title="Export source stream payload"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-500 inline mr-1" />
              <span className="text-emerald-500 font-bold tracking-widest">COPIED</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5 inline mr-1" />
              <span>COPY JSON</span>
            </>
          )}
        </button>
      </div>

      {/* JSON content scroll */}
      <div className="flex-1 overflow-auto pr-1 z-10">
        {data ? (
          <div className="py-1">
            <JsonNode name="" value={data} isLast={true} level={0} />
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-slate-500 py-12">
            <Eye className="w-8 h-8 mb-2 opacity-30 text-slate-400" />
            <p className="font-bold text-xs uppercase tracking-widest text-[#ff007f]">STREAM UNINITIALIZED</p>
            <p className="text-[10px] opacity-70">Execute targeting queries to capture physical telemetry logs.</p>
          </div>
        )}
      </div>
    </div>
  );
}
