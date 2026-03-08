import React from 'react';
import {
    MousePointer2,
    Crop,
    Square,
    Search,
    ChevronDown
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function EditorHeader({ filename }: { filename: string }) {
    return (
        <header className="h-14 border-b border-latte-border flex items-center px-6 gap-8 titlebar">
            <div className="flex-1 flex items-center gap-4">
                <h1 className="text-sm font-bold text-latte-text truncate max-w-[300px]">
                    Mosaic Pro | <span className="text-latte-subtext font-normal">{filename || "Untitled"}</span>
                </h1>
            </div>

            <div className="flex bg-white/50 p-1 rounded-lg border border-latte-border no-drag">
                <ToolButton icon={MousePointer2} active />
                <ToolButton icon={Crop} />
                <ToolButton icon={Square} />
                <ToolButton icon={Search} />
            </div>

            <div className="flex-1 flex justify-end items-center gap-4 no-drag">
                <div className="relative">
                    <input
                        type="text"
                        placeholder="Search assets..."
                        className="pl-8 pr-4 py-1.5 rounded-full bg-white/50 border border-latte-border text-xs focus:ring-1 focus:ring-latte-accent outline-hidden w-48 shadow-inner"
                    />
                    <Search size={14} className="absolute left-2.5 top-2.2 text-latte-subtext" />
                </div>
            </div>
        </header>
    );
}

function ToolButton({ icon: Icon, active = false }: { icon: any, active?: boolean }) {
    return (
        <button className={cn(
            "p-1.5 rounded-md transition-all",
            active ? "bg-white shadow-xs text-latte-accent" : "text-latte-subtext hover:text-latte-text"
        )}>
            <Icon size={18} />
        </button>
    );
}
