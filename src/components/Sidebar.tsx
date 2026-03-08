import React from 'react';
import {
    Library,
    Image as ImageIcon,
    Settings,
    Share2,
    Layers,
    Plus
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function Sidebar() {
    const [active, setActive] = React.useState('editor');

    const navItems = [
        { id: 'library', icon: Library, label: 'Library' },
        { id: 'editor', icon: ImageIcon, label: 'Editor' },
        { id: 'adjust', icon: Layers, label: 'Adjustments' },
        { id: 'export', icon: Share2, label: 'Export' },
    ];

    return (
        <aside className="w-20 bg-latte-surface/30 border-r border-latte-border flex flex-col items-center py-10 glass no-drag z-10">
            <div className="mb-8 p-2 rounded-xl bg-latte-accent/10 text-latte-accent cursor-pointer hover:scale-105 transition-transform">
                <Plus size={24} />
            </div>

            <nav className="flex-1 flex flex-col gap-6">
                {navItems.map((item) => (
                    <button
                        key={item.id}
                        onClick={() => setActive(item.id)}
                        className={cn(
                            "p-3 rounded-xl transition-all flex flex-col items-center gap-1 group",
                            active === item.id
                                ? "bg-white/80 shadow-sm text-latte-accent scale-110"
                                : "text-latte-subtext hover:bg-white/40 hover:text-latte-text"
                        )}
                    >
                        <item.icon size={22} />
                        <span className="text-[10px] font-bold uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity">
                            {item.label}
                        </span>
                    </button>
                ))}
            </nav>

            <button className="mt-auto p-3 rounded-xl text-latte-subtext hover:bg-white/40 hover:text-latte-text transition-all">
                <Settings size={22} />
            </button>
        </aside>
    );
}
