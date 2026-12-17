import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Search, Plus } from 'lucide-react';
import { INVENTORY_MATERIALS, InventoryMaterial } from '../data/inventory';

interface MaterialAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  onSelectMaterial: (material: InventoryMaterial) => void;
  onAddCustom?: (customName: string) => void;
  extraMaterials?: InventoryMaterial[];
  placeholder?: string;
  className?: string;
  showSearchIcon?: boolean;
  clearOnSelect?: boolean;
}

export const MaterialAutocomplete: React.FC<MaterialAutocompleteProps> = ({
  value,
  onChange,
  onSelectMaterial,
  onAddCustom,
  extraMaterials = [],
  placeholder = 'Type to search SurajWood materials (e.g. "302 white", "acrymatte bwp")...',
  className = '',
  showSearchIcon = false,
  clearOnSelect = false,
}) => {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const allMaterials = useMemo(() => {
    if (!extraMaterials.length) return INVENTORY_MATERIALS;
    const seen = new Set<string>();
    const combined: InventoryMaterial[] = [];
    for (const m of [...extraMaterials, ...INVENTORY_MATERIALS]) {
      const k = m.name.toLowerCase();
      if (!seen.has(k)) {
        seen.add(k);
        combined.push(m);
      }
    }
    return combined;
  }, [extraMaterials]);

  const matches = useMemo(() => {
    const q = value.trim().toLowerCase();
    if (!q) {
      return allMaterials.slice(0, 20);
    }
    const tokens = q.split(/\s+/).filter(Boolean);
    const scored: { item: InventoryMaterial; score: number }[] = [];

    for (const item of allMaterials) {
      const hay = `${item.name} ${item.category} ${item.hsn}`.toLowerCase();
      let allMatch = true;
      let score = 0;
      for (const tok of tokens) {
        const idx = hay.indexOf(tok);
        if (idx === -1) {
          allMatch = false;
          break;
        }
        // Boost prefix and earlier matches
        if (idx === 0) score += 30;
        else if (hay[idx - 1] === ' ') score += 15;
        else score += 5;
      }
      if (allMatch) {
        if (item.category === 'Custom') score += 6;
        else if (item.category === 'Finish Goods') score += 4;
        if (item.stock > 0) score += 2;
        scored.push({ item, score });
      }
    }

    scored.sort((a, b) => b.score - a.score || a.item.name.localeCompare(b.item.name));
    return scored.slice(0, 25).map((s) => s.item);
  }, [value, allMaterials]);

  useEffect(() => {
    setActiveIndex(0);
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handlePick = (mat: InventoryMaterial) => {
    onSelectMaterial(mat);
    if (clearOnSelect) {
      onChange('');
    }
    setOpen(false);
  };

  const handleAddCustom = () => {
    const trimmed = value.trim();
    if (!trimmed || !onAddCustom) return;
    onAddCustom(trimmed);
    if (clearOnSelect) {
      onChange('');
    }
    setOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setOpen(true);
      return;
    }
    if (e.key === 'Enter' && matches.length === 0 && value.trim() && onAddCustom) {
      e.preventDefault();
      handleAddCustom();
      return;
    }
    if (!open || matches.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % matches.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + matches.length) % matches.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      handlePick(matches[activeIndex]);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative">
        {showSearchIcon && (
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        )}
        <input
          type="text"
          value={value}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          autoComplete="off"
          className={`${showSearchIcon ? 'pl-9' : 'px-3'} pr-3 py-2 text-xs sm:text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-brand-crimson/20 focus:border-brand-crimson w-full ${className}`}
        />
      </div>

      {open && (
        <div className="absolute z-50 left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-xl max-h-64 overflow-y-auto">
          {value.trim() && onAddCustom && (
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                handleAddCustom();
              }}
              className="w-full px-3 py-2.5 text-left bg-red-50/70 hover:bg-red-100/80 border-b border-red-200/70 flex items-center gap-2 transition-colors"
            >
              <span className="w-5 h-5 rounded-full bg-[#C0392B] text-white flex items-center justify-center shrink-0">
                <Plus className="w-3.5 h-3.5" />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#0F172A] truncate">
                  Add &ldquo;{value.trim()}&rdquo; as Custom Product
                </div>
                <div className="text-[10px] text-slate-500">
                  Press Enter or click to add manually
                </div>
              </div>
            </button>
          )}
          {matches.length === 0 ? (
            !onAddCustom && (
              <div className="px-3 py-2.5 text-xs text-slate-500">
                Custom item — keep typing to use this description.
              </div>
            )
          ) : (
            <ul className="py-1 divide-y divide-slate-100">
              {matches.map((mat, i) => (
                <li
                  key={`${mat.category}-${mat.name}`}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handlePick(mat);
                  }}
                  onMouseEnter={() => setActiveIndex(i)}
                  className={`px-3 py-2 cursor-pointer flex items-center justify-between gap-2 transition-colors ${
                    i === activeIndex ? 'bg-red-50/80 text-brand-navy' : 'hover:bg-slate-50 text-slate-800'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">{mat.name}</div>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span
                        className={`text-[10px] font-medium px-1.5 py-0.2 rounded ${
                          mat.category === 'Custom'
                            ? 'bg-indigo-50 text-indigo-700 border border-indigo-200/70'
                            : mat.category === 'Finish Goods'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/70'
                            : 'bg-amber-50 text-amber-700 border border-amber-200/70'
                        }`}
                      >
                        {mat.category}
                      </span>
                      <span className="text-[10px] text-slate-400">HSN {mat.hsn}</span>
                      <span className="text-[10px] text-slate-400">• {mat.uom}</span>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <span
                      className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${
                        mat.stock > 0
                          ? 'bg-slate-100 text-slate-700'
                          : 'bg-rose-50 text-rose-600'
                      }`}
                    >
                      {mat.stock > 0 ? `Stock: ${mat.stock}` : 'Out of stock'}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};
