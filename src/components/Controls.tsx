import React from 'react';
import { cn } from '@/lib/utils';

interface SegmentedControlProps {
    label: string;
    variable: string;
    options: { label: string, value: string }[];
    onChange: (val: string) => void;
}

export function PremiumSegmentedControl({ label, variable, options, onChange }: SegmentedControlProps) {
    return (
        <div className="flex flex-col gap-2">
            <span className="text-[10px] font-black text-latte-text tracking-[0.2em] uppercase ml-1 opacity-60">
                {label}
            </span>
            <div className="flex bg-latte-border/5 p-1 rounded-xl border border-latte-border/30 backdrop-blur-md">
                {options.map((opt) => (
                    <button
                        key={opt.value}
                        onClick={() => onChange(opt.value)}
                        className={cn(
                            "flex-1 py-2 text-xs font-bold rounded-lg transition-all",
                            variable === opt.value
                                ? "bg-white shadow-sm text-latte-accent"
                                : "text-latte-subtext hover:text-latte-text"
                        )}
                    >
                        {opt.label}
                    </button>
                ))}
            </div>
        </div>
    );
}

export function PremiumSlider({ label, value, min, max, onChange }: any) {
    return (
        <div className="flex flex-col gap-4 py-2">
            <div className="flex justify-between items-center">
                <span className="text-[10px] font-black text-latte-text tracking-[0.2em] uppercase ml-1 opacity-60">
                    {label}
                </span>
                <span className="text-xs font-bold text-latte-accent bg-latte-accent/10 px-2 py-0.5 rounded-full">
                    {value}%
                </span>
            </div>
            <input
                type="range"
                min={min}
                max={max}
                value={value}
                onChange={(e) => onChange(parseInt(e.target.value))}
                className="w-full accent-latte-accent cursor-pointer h-1.5 bg-latte-border/20 rounded-full appearance-none outline-hidden"
            />
        </div>
    );
}
