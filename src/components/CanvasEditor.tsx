"use client";

import React, { useRef, useEffect, useState, useImperativeHandle, forwardRef } from 'react';
import { cn } from '@/lib/utils';

export interface CanvasEditorHandle {
    getProcessedImage: () => string | null;
}

interface MosaicRegion {
    x: number; // relative to image coord
    y: number;
    w: number;
    h: number;
    type: 'blur' | 'pixel' | 'white';
    strength: number;
    feather?: number;
}

interface CanvasEditorProps {
    image: string | null;
    mosaicType: 'blur' | 'pixel' | 'white';
    strength: number;
    feather: number;
    mosaics: MosaicRegion[];
    onAddMosaic: (region: MosaicRegion) => void;
    placeholderText?: string;
}

const CanvasEditor = forwardRef<CanvasEditorHandle, CanvasEditorProps>((
    { image, mosaicType, strength, feather, mosaics, onAddMosaic, placeholderText },
    ref
) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [imgObj, setImgObj] = useState<HTMLImageElement | null>(null);
    const [selection, setSelection] = useState<{ x: number, y: number, w: number, h: number } | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

    useImperativeHandle(ref, () => ({
        getProcessedImage: () => {
            if (!imgObj) return null;

            const saveCanvas = document.createElement('canvas');
            saveCanvas.width = imgObj.width;
            saveCanvas.height = imgObj.height;
            const ctx = saveCanvas.getContext('2d');
            if (!ctx) return null;

            // Draw original
            ctx.drawImage(imgObj, 0, 0);

            // Draw mosaics at original scale (dx=0, dy=0, scale=1)
            mosaics.forEach(m => {
                renderMosaic(ctx, m, 0, 0, 1, true); // No scale needed, isFinalRender = true
            });

            return saveCanvas.toDataURL('image/png');
        }
    }));

    // Load image
    useEffect(() => {
        if (!image) {
            setImgObj(null);
            return;
        }
        const img = new Image();
        img.src = image;
        img.onload = () => setImgObj(img);
    }, [image]);

    // Main Draw Loop
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || !imgObj) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Clear and match container
        const container = canvas.parentElement;
        if (container) {
            canvas.width = container.clientWidth;
            canvas.height = container.clientHeight;
        }

        // Calculate scale to fit
        const scale = Math.min(canvas.width / imgObj.width, canvas.height / imgObj.height, 1);
        const dw = imgObj.width * scale;
        const dh = imgObj.height * scale;
        const dx = (canvas.width - dw) / 2;
        const dy = (canvas.height - dh) / 2;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Draw Base Image
        ctx.drawImage(imgObj, dx, dy, dw, dh);

        // Render applied mosaics
        mosaics.forEach(m => {
            renderMosaic(ctx, m, dx, dy, scale);
        });

        // Draw Current Selection Rectangle
        if (selection) {
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
            ctx.lineWidth = 1.5;
            ctx.setLineDash([4, 4]);
            ctx.strokeRect(selection.x, selection.y, selection.w, selection.h);
            ctx.setLineDash([]);

            // Highlight current selection with chosen effect (real-time preview)
            const rectInImg = screenToImg(selection.x, selection.y, selection.w, selection.h, dx, dy, scale);
            if (rectInImg) {
                renderMosaic(ctx, { ...rectInImg, type: mosaicType, strength, feather }, dx, dy, scale);
            }
        }

    }, [imgObj, selection, mosaics, mosaicType, strength, feather]);

    const screenToImg = (sx: number, sy: number, sw: number, sh: number, dx: number, dy: number, scale: number) => {
        const ix = (sx - dx) / scale;
        const iy = (sy - dy) / scale;
        const iw = sw / scale;
        const ih = sh / scale;
        if (iw <= 0 || ih <= 0) return null;
        return { x: ix, y: iy, w: iw, h: ih };
    };

    const renderMosaic = (ctx: CanvasRenderingContext2D, m: MosaicRegion, dx: number, dy: number, scale: number, isHighRes = false) => {
        if (!imgObj) return;

        const sx = dx + m.x * scale;
        const sy = dy + m.y * scale;
        const sw = Math.ceil(m.w * scale);
        const sh = Math.ceil(m.h * scale);

        if (sw < 1 || sh < 1) return;

        // Resolution-aware intensity scaling
        const resFactor = Math.max(imgObj.width, imgObj.height) / 1000;
        const f = (m.feather || 0) * scale;

        // Sane intensities
        const blurRadius = (m.strength / 2) * resFactor;
        const pixelSize = Math.max(2, Math.floor((m.strength / 1.5) * resFactor));

        ctx.save();

        // 1. Clip the main canvas to the selection (with rounded corners)
        const finalRadius = Math.min(20, sw / 10, sh / 10);
        ctx.beginPath();
        ctx.moveTo(sx + finalRadius, sy);
        ctx.arcTo(sx + sw, sy, sx + sw, sy + sh, finalRadius);
        ctx.arcTo(sx + sw, sy + sh, sx, sy + sh, finalRadius);
        ctx.arcTo(sx, sy + sh, sx, sy, finalRadius);
        ctx.arcTo(sx, sy, sx + sw, sy, finalRadius);
        ctx.closePath();
        ctx.clip();

        // 2. Offscreen canvas for the effect
        const off = document.createElement('canvas');
        off.width = sw;
        off.height = sh;
        const octx = off.getContext('2d');
        if (!octx) return;

        if (m.type === 'pixel') {
            const gridX = Math.floor(m.x / pixelSize) * pixelSize;
            const gridY = Math.floor(m.y / pixelSize) * pixelSize;
            const gridW = Math.ceil((m.x + m.w) / pixelSize) * pixelSize - gridX;
            const gridH = Math.ceil((m.y + m.h) / pixelSize) * pixelSize - gridY;

            const pCanvas = document.createElement('canvas');
            pCanvas.width = Math.max(1, Math.ceil(gridW / pixelSize));
            pCanvas.height = Math.max(1, Math.ceil(gridH / pixelSize));
            const pCtx = pCanvas.getContext('2d');
            if (pCtx) {
                pCtx.drawImage(imgObj, gridX, gridY, gridW, gridH, 0, 0, pCanvas.width, pCanvas.height);
                octx.imageSmoothingEnabled = false;
                octx.drawImage(
                    pCanvas,
                    0, 0, pCanvas.width, pCanvas.height,
                    (gridX - m.x) * scale, (gridY - m.y) * scale, gridW * scale, gridH * scale
                );
            }
        } else if (m.type === 'blur') {
            // Draw larger source to prevent transparent edges when blurring
            const pad = blurRadius * 2;
            const temp = document.createElement('canvas');
            temp.width = sw + pad * 2;
            temp.height = sh + pad * 2;
            const tctx = temp.getContext('2d');
            if (tctx) {
                tctx.filter = `blur(${blurRadius}px)`;
                // Draw selection + padding
                tctx.drawImage(
                    imgObj,
                    m.x - pad / scale, m.y - pad / scale, m.w + pad * 2 / scale, m.h + pad * 2 / scale,
                    0, 0, temp.width, temp.height
                );
                // Draw to offscreen canvas
                octx.drawImage(temp, -pad, -pad);
            }
        } else if (m.type === 'white') {
            const alpha = Math.min(1.0, m.strength / 10);
            octx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
            octx.fillRect(0, 0, sw, sh);
        }

        // 3. Apply Spray / Feathering mask
        if (f > 0) {
            octx.globalCompositeOperation = 'destination-in';
            const maskCanvas = document.createElement('canvas');
            maskCanvas.width = sw;
            maskCanvas.height = sh;
            const mctx = maskCanvas.getContext('2d');
            if (mctx) {
                // Fixed Pixel Feathering:
                // We use 'f' directly as the pixel radius for the blur.
                // To keep the effect consistent on high-res images, scale f by resFactor
                const pixelFeather = f * resFactor;

                mctx.filter = `blur(${pixelFeather}px)`;
                mctx.fillStyle = 'white';

                // Draw the solid shape inside. 
                // To prevent the blur from reaching the very edge (which causes sharp cuts),
                // we leave a margin equal to the blur radius.
                const margin = pixelFeather * 1.5;
                const rw = Math.max(1, sw - margin * 2);
                const rh = Math.max(1, sh - margin * 2);
                const rx = (sw - rw) / 2;
                const ry = (sh - rh) / 2;

                // radius for rounded corners of the mask itself
                const rr = Math.min(20, rw / 2, rh / 2);

                mctx.beginPath();
                mctx.moveTo(rx + rr, ry);
                mctx.arcTo(rx + rw, ry, rx + rw, ry + rh, rr);
                mctx.arcTo(rx + rw, ry + rh, rx, ry + rh, rr);
                mctx.arcTo(rx, ry + rh, rx, ry, rr);
                mctx.arcTo(rx, ry, rx + rw, ry, rr);
                mctx.closePath();
                mctx.fill();

                octx.drawImage(maskCanvas, 0, 0);
            }
        }

        ctx.drawImage(off, sx, sy);
        ctx.restore();
    };

    const handleMouseDown = (e: React.MouseEvent) => {
        const rect = canvasRef.current?.getBoundingClientRect();
        if (!rect) return;
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        setDragStart({ x, y });
        setIsDragging(true);
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isDragging) return;
        const rect = canvasRef.current?.getBoundingClientRect();
        if (!rect) return;
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        setSelection({
            x: Math.min(x, dragStart.x),
            y: Math.min(y, dragStart.y),
            w: Math.abs(x - dragStart.x),
            h: Math.abs(y - dragStart.y)
        });
    };

    const handleMouseUp = () => {
        if (!isDragging || !selection) {
            setIsDragging(false);
            return;
        }

        const canvas = canvasRef.current;
        if (canvas && imgObj) {
            const scale = Math.min(canvas.width / imgObj.width, canvas.height / imgObj.height, 1);
            const dx = (canvas.width - imgObj.width * scale) / 2;
            const dy = (canvas.height - imgObj.height * scale) / 2;

            const region = screenToImg(selection.x, selection.y, selection.w, selection.h, dx, dy, scale);
            if (region && region.w > 2 && region.h > 2) {
                onAddMosaic({ ...region, type: mosaicType, strength, feather });
            }
        }

        setIsDragging(false);
        setSelection(null);
    };

    return (
        <div className="flex-1 relative overflow-hidden bg-latte-surface/10 rounded-2xl shadow-inner border border-latte-border m-4">
            {!imgObj && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-latte-subtext gap-4">
                    <div className="w-20 h-20 rounded-full bg-latte-surface/50 flex items-center justify-center border-2 border-dashed border-latte-border">
                        <span className="text-4xl">📸</span>
                    </div>
                    <p className="font-bold">{placeholderText || "Select a directory to start refining"}</p>
                </div>
            )}
            <canvas
                ref={canvasRef}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                className="w-full h-full cursor-crosshair no-drag"
            />
        </div>
    );
});

export default CanvasEditor;
