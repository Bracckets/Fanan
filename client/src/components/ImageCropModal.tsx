import { useState, useRef, useCallback, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ZoomIn, ZoomOut, Check, X } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

interface ImageCropModalProps {
  open: boolean;
  onClose: () => void;
  src: string;
  aspect: number;
  circular?: boolean;
  onCrop: (croppedDataUrl: string) => void;
}

export function ImageCropModal({ open, onClose, src, aspect, circular, onCrop }: ImageCropModalProps) {
  const { t } = useLanguage();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0, ox: 0, oy: 0 });
  const imageRef = useRef<HTMLImageElement | null>(null);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [canvasSize, setCanvasSize] = useState({ w: 400, h: 400 });

  useEffect(() => {
    if (!open) return;
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    setImageLoaded(false);

    const img = new Image();
    img.onload = () => {
      imageRef.current = img;
      setImageLoaded(true);
    };
    img.src = src;
  }, [open, src]);

  useEffect(() => {
    if (!containerRef.current) return;
    const w = containerRef.current.offsetWidth || 400;
    const h = Math.round(w / aspect);
    setCanvasSize({ w, h });
  }, [open, aspect]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const img = imageRef.current;
    if (!canvas || !img) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { w, h } = canvasSize;
    canvas.width = w;
    canvas.height = h;

    ctx.clearRect(0, 0, w, h);

    const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight) * zoom;
    const drawW = img.naturalWidth * scale;
    const drawH = img.naturalHeight * scale;

    const maxOffX = Math.abs(drawW - w) / 2;
    const maxOffY = Math.abs(drawH - h) / 2;
    const clampedX = Math.min(maxOffX, Math.max(-maxOffX, offset.x));
    const clampedY = Math.min(maxOffY, Math.max(-maxOffY, offset.y));

    const x = (w - drawW) / 2 + clampedX;
    const y = (h - drawH) / 2 + clampedY;

    if (circular) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, Math.min(w, h) / 2, 0, Math.PI * 2);
      ctx.clip();
    }

    ctx.drawImage(img, x, y, drawW, drawH);

    // Draw canvas borders
    ctx.strokeStyle = "rgba(255, 255, 255, 0.8)";
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, w, h);

    // Draw guides (Rule of Thirds)
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
    ctx.lineWidth = 1;
    
    // Vertical lines
    ctx.beginPath();
    ctx.moveTo(w / 3, 0);
    ctx.lineTo(w / 3, h);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo((2 * w) / 3, 0);
    ctx.lineTo((2 * w) / 3, h);
    ctx.stroke();
    
    // Horizontal lines
    ctx.beginPath();
    ctx.moveTo(0, h / 3);
    ctx.lineTo(w, h / 3);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, (2 * h) / 3);
    ctx.lineTo(w, (2 * h) / 3);
    ctx.stroke();
    ctx.setLineDash([]);

    if (circular) {
      ctx.restore();
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, Math.min(w, h) / 2, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255,255,255,0.8)";
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    ctx.fillStyle = "rgba(0,0,0,0.4)";
    if (circular) {
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      ctx.arc(w / 2, h / 2, Math.min(w, h) / 2, 0, Math.PI * 2, true);
      ctx.fill("evenodd");
    }
  }, [canvasSize, zoom, offset, circular]);

  useEffect(() => {
    if (imageLoaded) draw();
  }, [draw, imageLoaded]);

  const onMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    dragStart.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y };
  };

  const onMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    setOffset({ x: dragStart.current.ox + dx, y: dragStart.current.oy + dy });
  };

  const onMouseUp = () => setIsDragging(false);

  const onTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    setIsDragging(true);
    dragStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY, ox: offset.x, oy: offset.y };
  };

  const onTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - dragStart.current.x;
    const dy = e.touches[0].clientY - dragStart.current.y;
    setOffset({ x: dragStart.current.ox + dx, y: dragStart.current.oy + dy });
  };

  const onWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    setZoom(z => Math.min(4, Math.max(0.1, z - e.deltaY * 0.001)));
  };

  const handleApply = () => {
    const canvas = canvasRef.current;
    const img = imageRef.current;
    if (!canvas || !img) return;

    const output = document.createElement("canvas");
    const { w, h } = canvasSize;
    output.width = w;
    output.height = h;
    const ctx = output.getContext("2d");
    if (!ctx) return;

    const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight) * zoom;
    const drawW = img.naturalWidth * scale;
    const drawH = img.naturalHeight * scale;
    const maxOffX = Math.abs(drawW - w) / 2;
    const maxOffY = Math.abs(drawH - h) / 2;
    const clampedX = Math.min(maxOffX, Math.max(-maxOffX, offset.x));
    const clampedY = Math.min(maxOffY, Math.max(-maxOffY, offset.y));
    const x = (w - drawW) / 2 + clampedX;
    const y = (h - drawH) / 2 + clampedY;

    if (circular) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, Math.min(w, h) / 2, 0, Math.PI * 2);
      ctx.clip();
    }

    ctx.drawImage(img, x, y, drawW, drawH);
    if (circular) ctx.restore();

    onCrop(output.toDataURL("image/jpeg", 0.92));
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="sm:max-w-lg rounded-3xl p-0 overflow-hidden">
        <DialogHeader className="px-6 pt-6 pb-2">
          <DialogTitle className="font-display text-xl">{t('adjustImage')}</DialogTitle>
        </DialogHeader>

        <div
          ref={containerRef}
          className="w-full bg-zinc-950 select-none py-6 flex items-center justify-center"
          style={{ cursor: isDragging ? "grabbing" : "grab" }}
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={onMouseUp}
          onMouseLeave={onMouseUp}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={() => setIsDragging(false)}
          onWheel={onWheel}
        >
          <canvas
            ref={canvasRef}
            width={canvasSize.w}
            height={canvasSize.h}
            className="block shadow-2xl border-2 border-white/10"
            style={{ width: canvasSize.w, height: canvasSize.h }}
          />
        </div>

        <div className="px-6 py-4 space-y-4">
          <div className="flex items-center gap-3">
            <ZoomOut className="w-4 h-4 text-muted-foreground shrink-0" />
            <input
              type="range"
              min={10}
              max={400}
              step={1}
              value={Math.round(zoom * 100)}
              onChange={(e) => setZoom(Number(e.target.value) / 100)}
              className="flex-1 accent-primary"
            />
            <ZoomIn className="w-4 h-4 text-muted-foreground shrink-0" />
          </div>
          <p className="text-xs text-center text-muted-foreground">{t('dragToReposition')}</p>

          <div className="flex gap-3 justify-end">
            <Button variant="outline" className="rounded-xl" onClick={onClose}>
              <X className="w-4 h-4 mr-2" /> {t('cancel')}
            </Button>
            <Button className="rounded-xl" onClick={handleApply}>
              <Check className="w-4 h-4 mr-2" /> {t('apply')}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
