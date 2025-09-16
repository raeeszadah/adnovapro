"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Upload, FileInput, FileCheck2, FilePenLine, PackagePlus, CircleCheckBig, Videotape } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

type ProductDetails = {
  title: string;
  description: string;
  price: string;
  features: string[];
  images: File[];
};

type ProductDetailsFormProps = {
  initialValues?: Partial<ProductDetails>;
  onGenerate?: (values: ProductDetails) => Promise<void> | void;
  maxImages?: number;
  maxFileSizeMB?: number;
  acceptedTypes?: string[]; // e.g. ["image/png","image/jpeg","image/webp"]
  className?: string; // Applied to outer wrapper only; inner layout styles are fixed
  disabled?: boolean;
};

type FeatureItem = {
  id: string;
  value: string;
};

const DEFAULT_ACCEPTED = ["image/png", "image/jpeg", "image/webp", "image/gif"];
const DEFAULT_MAX_IMAGES = 8;
const DEFAULT_MAX_SIZE_MB = 8;

export default function ProductDetailsForm({
  initialValues,
  onGenerate,
  maxImages = DEFAULT_MAX_IMAGES,
  maxFileSizeMB = DEFAULT_MAX_SIZE_MB,
  acceptedTypes = DEFAULT_ACCEPTED,
  className,
  disabled,
}: ProductDetailsFormProps) {
  const [title, setTitle] = useState(initialValues?.title ?? "");
  const [description, setDescription] = useState(initialValues?.description ?? "");
  const [price, setPrice] = useState(initialValues?.price ?? "");
  const [features, setFeatures] = useState<FeatureItem[]>(
    (initialValues?.features ?? [""]).map((f, i) => ({ id: `${i}`, value: f }))
  );
  const [images, setImages] = useState<File[]>(initialValues?.images ?? []);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Create and clean up object URLs for previews
  useEffect(() => {
    const urls = images.map((f) => URL.createObjectURL(f));
    setImagePreviews(urls);
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [images]);

  const requiredFilled = useMemo(() => {
    const hasTitle = title.trim().length > 2;
    const hasDescription = description.trim().length > 10;
    const hasValidPrice = parsePrice(price) !== null && parsePrice(price)! >= 0;
    const hasImage = images.length > 0;
    return hasTitle && hasDescription && hasValidPrice && hasImage;
  }, [title, description, price, images.length]);

  const progress = useMemo(() => {
    let score = 0;
    if (title.trim().length > 2) score += 25;
    if (description.trim().length > 10) score += 25;
    if (parsePrice(price) !== null) score += 25;
    if (images.length > 0) score += 25;
    return score;
  }, [title, description, price, images.length]);

  const remainingImages = Math.max(0, maxImages - images.length);

  function parsePrice(v: string): number | null {
    const cleaned = v.replace(/[^\d.,]/g, "").replace(",", ".");
    if (!cleaned) return null;
    const num = Number(cleaned);
    return Number.isFinite(num) ? num : null;
  }

  function formatCurrencyInput(v: string): string {
    // Keep user-friendly input; light clean-up for display, not strict currency formatting
    return v.replace(/[^\d.,]/g, "");
  }

  const validate = useCallback(() => {
    const e: Record<string, string | undefined> = {};
    if (title.trim().length < 3) e.title = "Title must be at least 3 characters.";
    if (description.trim().length < 11) e.description = "Description must be at least 11 characters.";
    const parsed = parsePrice(price);
    if (parsed === null || parsed < 0) e.price = "Enter a valid, non-negative price.";
    if (images.length === 0) e.images = "Please upload at least one product image.";
    setErrors(e);
    return Object.keys(e).length === 0;
  }, [title, description, price, images.length]);

  function handleAddFeature() {
    setFeatures((prev) => [...prev, { id: cryptoRandomId(), value: "" }]);
  }

  function handleFeatureChange(id: string, val: string) {
    setFeatures((prev) => prev.map((f) => (f.id === id ? { ...f, value: val } : f)));
  }

  function handleRemoveFeature(id: string) {
    setFeatures((prev) => prev.filter((f) => f.id !== id));
  }

  const handleFiles = useCallback(
    (files: FileList | File[]) => {
      const arr = Array.from(files);
      if (!arr.length) return;
      const current = images.length;
      let accepted: File[] = [];
      let rejectedCount = 0;

      for (const file of arr) {
        if (accepted.length + current >= maxImages) break;
        const validType = acceptedTypes.includes(file.type);
        const validSize = file.size <= maxFileSizeMB * 1024 * 1024;
        if (validType && validSize) {
          accepted.push(file);
        } else {
          rejectedCount += 1;
        }
      }

      if (rejectedCount > 0) {
        toast.error(`Some files were rejected. Ensure type and size (≤ ${maxFileSizeMB} MB).`);
      }
      if (accepted.length > 0) {
        setImages((prev) => [...prev, ...accepted]);
      }
    },
    [images.length, maxImages, acceptedTypes, maxFileSizeMB]
  );

  function onDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer?.files) {
      handleFiles(e.dataTransfer.files);
    }
  }

  function onDragOver(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(true);
  }

  function onDragLeave() {
    setIsDragging(false);
  }

  function triggerFileDialog() {
    if (fileInputRef.current) fileInputRef.current.click();
  }

  function removeImage(index: number) {
    setImages((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (disabled || submitting) return;
    const ok = validate();
    if (!ok) {
      toast.error("Please fix the highlighted fields.");
      return;
    }
    setSubmitting(true);
    try {
      const cleanedFeatures = features.map((f) => f.value.trim()).filter(Boolean);
      const values: ProductDetails = {
        title: title.trim(),
        description: description.trim(),
        price: String(parsePrice(price)),
        features: cleanedFeatures,
        images,
      };
      if (onGenerate) {
        await onGenerate(values);
      } else {
        // Simulate brief action if no handler provided
        await new Promise((res) => setTimeout(res, 800));
      }
      toast.success("Product details captured. Generating your ad...");
    } catch (err) {
      toast.error("Something went wrong while generating the ad.");
    } finally {
      setSubmitting(false);
    }
  }

  const sectionHintClass =
    "text-sm text-muted-foreground mt-1";
  const sectionHeaderClass =
    "flex items-center gap-2 text-sm font-medium text-muted-foreground tracking-wide uppercase";
  const cardClass =
    "w-full bg-card border border-border-subtle rounded-lg";
  const inputWrapperClass =
    "flex flex-col gap-2";
  const inputLabelClass =
    "text-foreground font-medium";
  const inputHelpClass =
    "text-sm text-muted-foreground";
  const gridTwoColClass =
    "grid grid-cols-1 md:grid-cols-2 gap-4";
  const subtleShadow =
    "shadow-[0_0_0_1px_rgba(42,49,75,0.6),0_8px_20px_rgba(0,0,0,0.25)]";

  return (
    <div className={className}>
      <TooltipProvider>
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-full"
          aria-describedby="form-help"
          noValidate
        >
          <div className={`${cardClass} ${subtleShadow}`}>
            <div className="p-5 md:p-6 border-b border-border-subtle">
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="text-lg md:text-xl font-semibold tracking-tight truncate">Product Details</h3>
                  <p id="form-help" className="text-sm text-muted-foreground mt-1">
                    Provide key product info to generate a tailored video ad.
                  </p>
                </div>
                <div className="hidden sm:flex items-center gap-3">
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">Completion</p>
                    <p className="text-sm font-medium text-foreground" aria-live="polite">{progress}%</p>
                  </div>
                  <Progress value={progress} className="w-36 h-2" />
                </div>
              </div>
            </div>

            <div className="p-5 md:p-6 space-y-8">
              {/* Basic Info */}
              <div className="space-y-4">
                <div className={sectionHeaderClass}>
                  <PackagePlus className="h-4 w-4 text-accent" aria-hidden="true" />
                  <span>Basic Information</span>
                </div>
                <div className={gridTwoColClass}>
                  <div className={inputWrapperClass}>
                    <div className="flex items-center justify-between">
                      <Label htmlFor="title" className={inputLabelClass}>Product Title</Label>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            type="button"
                            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                            aria-label="Tips for a clear product title"
                          >
                            Guidelines
                          </button>
                        </TooltipTrigger>
                        <TooltipContent side="top" align="end" className="max-w-xs">
                          Use a concise, descriptive title (e.g., “EcoFlow Water Bottle 32oz – Insulated”).
                        </TooltipContent>
                      </Tooltip>
                    </div>
                    <Input
                      id="title"
                      placeholder="Enter product name"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      aria-invalid={!!errors.title}
                      aria-describedby={errors.title ? "title-error" : undefined}
                      disabled={submitting || disabled}
                    />
                    {errors.title ? (
                      <p id="title-error" role="alert" className="text-sm text-destructive">{errors.title}</p>
                    ) : (
                      <p className={inputHelpClass}>At least 3 characters.</p>
                    )}
                  </div>

                  <div className={inputWrapperClass}>
                    <Label htmlFor="price" className={inputLabelClass}>Price</Label>
                    <Input
                      id="price"
                      inputMode="decimal"
                      placeholder="e.g., 29.99"
                      value={price}
                      onChange={(e) => setPrice(formatCurrencyInput(e.target.value))}
                      aria-invalid={!!errors.price}
                      aria-describedby={errors.price ? "price-error" : "price-help"}
                      disabled={submitting || disabled}
                    />
                    {errors.price ? (
                      <p id="price-error" role="alert" className="text-sm text-destructive">{errors.price}</p>
                    ) : (
                      <p id="price-help" className={inputHelpClass}>Enter a valid, non-negative number.</p>
                    )}
                  </div>
                </div>

                <div className={inputWrapperClass}>
                  <div className="flex items-center gap-2">
                    <FilePenLine className="h-4 w-4 text-accent" aria-hidden="true" />
                    <Label htmlFor="description" className={inputLabelClass}>Product Description</Label>
                  </div>
                  <Textarea
                    id="description"
                    placeholder="Describe the product, who it's for, and what makes it unique..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    aria-invalid={!!errors.description}
                    aria-describedby={errors.description ? "description-error" : "description-help"}
                    disabled={submitting || disabled}
                    className="min-h-28"
                  />
                  {errors.description ? (
                    <p id="description-error" role="alert" className="text-sm text-destructive">{errors.description}</p>
                  ) : (
                    <p id="description-help" className={sectionHintClass}>Aim for clarity and benefits-focused language.</p>
                  )}
                </div>
              </div>

              {/* Features */}
              <div className="space-y-4">
                <div className={sectionHeaderClass}>
                  <FileCheck2 className="h-4 w-4 text-accent" aria-hidden="true" />
                  <span>Key Features</span>
                </div>

                <div className="space-y-3">
                  {features.map((f, idx) => (
                    <div key={f.id} className="flex items-start gap-3">
                      <div className="flex-1 min-w-0">
                        <Label htmlFor={`feature-${f.id}`} className="sr-only">Feature {idx + 1}</Label>
                        <Textarea
                          id={`feature-${f.id}`}
                          placeholder={`Feature ${idx + 1} (e.g., “Keeps drinks cold for 24 hours”)`}
                          value={f.value}
                          onChange={(e) => handleFeatureChange(f.id, e.target.value)}
                          disabled={submitting || disabled}
                          className="min-h-20"
                        />
                      </div>
                      <div className="pt-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => handleRemoveFeature(f.id)}
                          disabled={submitting || disabled || features.length <= 1}
                          aria-label={`Remove feature ${idx + 1}`}
                        >
                          <CircleCheckBig className="h-4 w-4 rotate-45 opacity-70" aria-hidden="true" />
                        </Button>
                      </div>
                    </div>
                  ))}

                  <div>
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={handleAddFeature}
                      disabled={submitting || disabled || features.length >= 8}
                      className="gap-2"
                    >
                      <FileInput className="h-4 w-4" aria-hidden="true" />
                      Add Feature
                    </Button>
                    <p className={sectionHintClass}>Add up to 8 concise bullet points.</p>
                  </div>
                </div>
              </div>

              {/* Images */}
              <div className="space-y-4">
                <div className={sectionHeaderClass}>
                  <Upload className="h-4 w-4 text-accent" aria-hidden="true" />
                  <span>Product Images</span>
                </div>

                <div
                  onDrop={onDrop}
                  onDragOver={onDragOver}
                  onDragLeave={onDragLeave}
                  role="button"
                  tabIndex={0}
                  aria-label="Upload product images by dragging and dropping or browse files"
                  className={`relative rounded-lg border border-dashed ${
                    isDragging ? "border-accent bg-secondary/30" : "border-border-subtle bg-card"
                  } p-6 transition-colors ${subtleShadow}`}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      triggerFileDialog();
                    }
                  }}
                >
                  <div className="flex flex-col items-center justify-center text-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-md bg-secondary">
                      <Upload className="h-5 w-5 text-accent" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-sm text-foreground font-medium">Drag and drop images here</p>
                      <p className="text-sm text-muted-foreground">or</p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={triggerFileDialog}
                      disabled={submitting || disabled || remainingImages === 0}
                      className="gap-2"
                    >
                      <FileInput className="h-4 w-4" aria-hidden="true" />
                      Browse files
                    </Button>
                    <p className="text-xs text-muted-foreground">
                      Accepted: PNG, JPG, WEBP, GIF • Up to {maxFileSizeMB} MB each • {remainingImages} remaining
                    </p>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept={acceptedTypes.join(",")}
                    multiple
                    tabIndex={-1}
                    aria-hidden="true"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files) handleFiles(e.target.files);
                      e.currentTarget.value = "";
                    }}
                    disabled={submitting || disabled}
                  />
                </div>

                {errors.images && (
                  <p role="alert" className="text-sm text-destructive">{errors.images}</p>
                )}

                {images.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                    {imagePreviews.map((src, idx) => (
                      <div
                        key={`${src}-${idx}`}
                        className="relative rounded-md overflow-hidden bg-secondary border border-border-subtle group"
                      >
                        <img
                          src={src}
                          alt={`Uploaded preview ${idx + 1}`}
                          className="w-full h-36 object-cover"
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors" />
                        <div className="absolute top-1 right-1">
                          <Button
                            type="button"
                            size="icon"
                            variant="secondary"
                            onClick={() => removeImage(idx)}
                            disabled={submitting || disabled}
                            aria-label={`Remove image ${idx + 1}`}
                            className="h-7 w-7"
                          >
                            <CircleCheckBig className="h-4 w-4 rotate-45" aria-hidden="true" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Footer with Progress (mobile) and Submit */}
            <div className="p-5 md:p-6 border-t border-border-subtle">
              <div className="flex items-center gap-4 flex-wrap">
                <div className="flex items-center gap-3 sm:hidden">
                  <div className="w-28">
                    <Progress value={progress} className="h-2" />
                  </div>
                  <p className="text-xs text-muted-foreground">{progress}%</p>
                </div>

                <div className="ml-auto flex items-center gap-3">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div>
                        <Button
                          type="submit"
                          disabled={!requiredFilled || submitting || disabled}
                          className="gap-2 bg-primary text-primary-foreground hover:opacity-95"
                          aria-disabled={!requiredFilled || submitting || disabled}
                          aria-busy={submitting ? "true" : "false"}
                        >
                          {submitting ? (
                            <>
                              <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground/70 border-t-transparent" aria-hidden="true" />
                              Generating...
                            </>
                          ) : (
                            <>
                              <Videotape className="h-4 w-4" aria-hidden="true" />
                              Generate Ad
                            </>
                          )}
                        </Button>
                      </div>
                    </TooltipTrigger>
                    {!requiredFilled ? (
                      <TooltipContent side="top" align="end">
                        Complete required fields to enable.
                      </TooltipContent>
                    ) : null}
                  </Tooltip>
                </div>
              </div>
            </div>
          </div>
        </form>
      </TooltipProvider>
    </div>
  );
}

function cryptoRandomId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2);
}