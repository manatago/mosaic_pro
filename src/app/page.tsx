"use client";

import React, { useState, useRef } from 'react';
import CanvasEditor, { CanvasEditorHandle } from '@/components/CanvasEditor';
import { PremiumSegmentedControl, PremiumSlider } from '@/components/Controls';
import { Save, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MosaicRegion {
  x: number;
  y: number;
  w: number;
  h: number;
  type: 'blur' | 'pixel' | 'white';
  strength: number;
  feather?: number;
}

const translations = {
  ja: {
    blur: 'すりガラス',
    pixel: 'モザイク',
    white: '白塗り',
    style: 'モザイクスタイル',
    strength: 'フィルター強度',
    feather: 'ソフトエッジ (境界線)',
    openFolder: 'フォルダを開く',
    revert: '元に戻す',
    save: '保存',
    saved: '保存しました',
    placeholder: 'ディレクトリを選択して開始してください'
  },
  en: {
    blur: 'Frosted Glass',
    pixel: 'Mosaic',
    white: 'Solid White',
    style: 'Mosaic Style',
    strength: 'Filter Strength',
    feather: 'Soft Edges (Feather)',
    openFolder: 'Open Directory',
    revert: 'Revert',
    save: 'Save',
    saved: 'Saved successfully',
    placeholder: 'Select a directory to start refining'
  }
};

export default function Home() {
  const [lang, setLang] = useState<'ja' | 'en'>('ja');
  const t = translations[lang];

  const [images, setImages] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentImageBase64, setCurrentImageBase64] = useState<string | null>(null);
  const [filename, setFilename] = useState('');
  const [mosaicType, setMosaicType] = useState<'blur' | 'pixel' | 'white'>('blur');
  const [strength, setStrength] = useState(50);
  const [feather, setFeather] = useState(5);
  const [mosaicsPerImage, setMosaicsPerImage] = useState<Record<string, MosaicRegion[]>>({});

  const editorRef = useRef<CanvasEditorHandle>(null);

  const currentPath = images[currentIndex];
  const currentMosaics = mosaicsPerImage[currentPath] || [];

  const handleAddMosaic = (region: MosaicRegion) => {
    setMosaicsPerImage(prev => ({
      ...prev,
      [currentPath]: [...(prev[currentPath] || []), { ...region, feather }]
    }));
  };

  const handleRevert = () => {
    setMosaicsPerImage(prev => ({
      ...prev,
      [currentPath]: []
    }));
  };

  const handleSave = async () => {
    if (!editorRef.current || !currentPath) return;
    const base64 = editorRef.current.getProcessedImage();
    if (base64 && window.electron) {
      const success = await window.electron.saveFile(currentPath, base64);
      if (success) {
        alert(t.saved);
      }
    }
  };

  const loadFile = async (path: string) => {
    if (window.electron) {
      const base64 = await window.electron.readFile(path);
      setCurrentImageBase64(base64);
      setFilename(path.split('/').pop() || '');
    }
  };

  const handleOpenFolder = async () => {
    if (window.electron) {
      const dirPath = await window.electron.openDirectory();
      if (dirPath) {
        const fileList = await window.electron.listFiles(dirPath);
        setImages(fileList);
        setCurrentIndex(0);
        if (fileList.length > 0) {
          loadFile(fileList[0]);
        }
      }
    }
  };

  const nextImage = () => {
    if (images.length === 0) return;
    const nextIdx = (currentIndex + 1) % images.length;
    setCurrentIndex(nextIdx);
    loadFile(images[nextIdx]);
  };

  const prevImage = () => {
    if (images.length === 0) return;
    const nextIdx = (currentIndex - 1 + images.length) % images.length;
    setCurrentIndex(nextIdx);
    loadFile(images[nextIdx]);
  };

  return (
    <main className="flex h-screen bg-latte-base overflow-hidden font-sans">
      <section className="flex-1 flex flex-col min-w-0">
        <div className="flex-1 flex overflow-hidden">
          {/* Main Workspace */}
          <div className="flex-1 flex flex-col bg-latte-surface/5 relative">
            <CanvasEditor
              ref={editorRef}
              image={currentImageBase64}
              mosaicType={mosaicType}
              strength={strength}
              feather={feather}
              mosaics={currentMosaics}
              onAddMosaic={handleAddMosaic}
              placeholderText={t.placeholder}
            />

            {/* Bottom Nav */}
            <div className="h-20 px-8 flex items-center justify-between border-t border-latte-border bg-white/30 glass no-drag">
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <button
                    onClick={prevImage}
                    className="p-2 rounded-full hover:bg-white/50 text-latte-subtext transition-all"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <span className="text-xs font-black tracking-widest text-latte-subtext uppercase">
                    {images.length > 0 ? `${(currentIndex + 1).toString().padStart(2, '0')} / ${images.length}` : '00 / 00'}
                  </span>
                  <button
                    onClick={nextImage}
                    className="p-2 rounded-full hover:bg-white/50 text-latte-subtext transition-all"
                  >
                    <ChevronRight size={20} />
                  </button>
                </div>
                {filename && (
                  <span className="text-xs font-medium text-latte-subtext/60 truncate max-w-[200px]">
                    {filename}
                  </span>
                )}
              </div>

              <div className="flex gap-4">
                <button
                  onClick={handleRevert}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-latte-surface/50 border border-latte-border text-latte-text text-sm font-bold hover:bg-white transition-all"
                >
                  <RotateCcw size={16} /> {t.revert}
                </button>
                <button
                  onClick={handleSave}
                  className="flex items-center gap-2 px-8 py-2.5 rounded-xl bg-latte-accent text-white text-sm font-bold shadow-lg shadow-latte-accent/30 hover:scale-105 transition-all"
                >
                  <Save size={16} /> {t.save}
                </button>
              </div>
            </div>
          </div>

          {/* Right Inspector */}
          <aside className="w-80 border-l border-latte-border bg-white/40 glass p-8 flex flex-col gap-10 no-drag z-10">
            <div className="flex justify-end mb-2">
              <button
                onClick={() => setLang(lang === 'ja' ? 'en' : 'ja')}
                className="text-[10px] font-black tracking-widest text-latte-accent/60 uppercase hover:text-latte-accent transition-colors border border-latte-accent/20 px-2 py-0.5 rounded-md"
              >
                {lang === 'ja' ? 'English' : '日本語'}
              </button>
            </div>
            <div className="space-y-6">
              <PremiumSegmentedControl
                label={t.style}
                variable={mosaicType}
                onChange={(val: any) => setMosaicType(val)}
                options={[
                  { label: t.blur, value: 'blur' },
                  { label: t.pixel, value: 'pixel' },
                  { label: t.white, value: 'white' }
                ]}
              />

              <PremiumSlider
                label={t.strength}
                value={strength}
                min={5}
                max={100}
                onChange={setStrength}
              />

              <PremiumSlider
                label={t.feather}
                value={feather}
                min={0}
                max={50}
                onChange={setFeather}
              />
            </div>

            <div className="mt-auto pt-6 border-t border-latte-border/30">
              <button
                onClick={handleOpenFolder}
                className="w-full py-4 rounded-2xl bg-white border border-latte-border text-latte-text font-bold text-sm shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
              >
                📂 {t.openFolder}
              </button>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
