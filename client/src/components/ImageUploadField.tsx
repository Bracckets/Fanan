import { useState, useRef } from "react";
import { useLanguage } from "@/lib/i18n";
import { Upload, X } from "lucide-react";
import { Label } from "@/components/ui/label";

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  aspect: number;
  testId?: string;
  className?: string;
}

export function ImageUploadField({ label, value, onChange, aspect, testId, className }: ImageUploadFieldProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { t } = useLanguage();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        // Fallback to direct upload since react-image-crop is failing to install
        onChange(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
    e.target.value = "";
  };

  return (
    <div className={`space-y-2 ${className}`}>
      <Label>{label}</Label>
      <div 
        className="relative group cursor-pointer"
        onClick={() => fileInputRef.current?.click()}
      >
        <div className={`w-full overflow-hidden border border-border bg-muted/10 hover:bg-muted/20 transition-all ${aspect === 1 ? 'aspect-square rounded-full max-w-[120px] mx-auto' : 'aspect-[3/1] rounded-2xl'}`}>
          {value ? (
            <img src={value} alt={label} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground gap-1">
              <Upload className="w-5 h-5" />
              <span className="text-[10px] uppercase font-bold tracking-wider">{t('uploadImage')}</span>
            </div>
          )}
        </div>
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-inherit">
           <Upload className="w-6 h-6 text-white" />
        </div>
        {value && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChange("");
            }}
            className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground rounded-full p-1 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <X className="w-3 h-3" />
          </button>
        )}
      </div>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
        data-testid={testId}
      />
    </div>
  );
}
