import { motion } from "framer-motion";
import {
  Upload,
  Camera,
  FileImage,
  ChevronRight as ChevronRightIcon,
  Crown,
  Sparkles,
  Clock,
  Leaf,
  ChefHat,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

/**
 * HeroVariantB — the "B" arm of the landing-page A/B test (`?variant=b`).
 *
 * Deliberately distinct from the original (variant "a") hero:
 *   - Headline: benefit/outcome framing ("Dinner is already in your fridge")
 *     instead of the original feature framing ("Transform Your Fridge Contents").
 *   - Layout: an asymmetric two-column split (copy + trust signals on the left,
 *     upload card on the right) instead of a single centered stack.
 *   - CTA: action-first "Cook Something Now" instead of "Generate Recipes".
 *
 * All upload behaviour is delegated to the parent via props so the two variants
 * share one source of truth for the actual recipe-generation logic.
 */
export interface HeroVariantBProps {
  isLoading: boolean;
  file: File | null;
  previewUrl: string | null;
  isDragging: boolean;
  user: unknown;
  hasActiveSubscription: boolean;
  onDragOver: (e: React.DragEvent<HTMLDivElement>) => void;
  onDragLeave: (e: React.DragEvent<HTMLDivElement>) => void;
  onDrop: (e: React.DragEvent<HTMLDivElement>) => void;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onUploadLabelClick: (e: React.MouseEvent) => void;
  onDemoImage: () => void;
  onSubmit: () => void;
}

const HeroVariantB = ({
  isLoading,
  file,
  previewUrl,
  isDragging,
  user,
  hasActiveSubscription,
  onDragOver,
  onDragLeave,
  onDrop,
  onFileChange,
  onUploadLabelClick,
  onDemoImage,
  onSubmit,
}: HeroVariantBProps) => {
  return (
    <section className="relative py-20 md:py-28 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-green-100/60 via-white to-emerald-50" />
      <div className="absolute -top-24 -right-24 w-96 h-96 bg-green-200/40 rounded-full blur-3xl" />
      <div className="absolute -bottom-32 -left-24 w-96 h-96 bg-emerald-200/40 rounded-full blur-3xl" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
          {/* Left: copy + trust signals */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center lg:text-left"
          >
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/80 backdrop-blur text-green-700 rounded-full text-sm font-medium mb-5 shadow-sm">
              <Sparkles className="h-3.5 w-3.5" /> AI recipes from a single photo
              {hasActiveSubscription && (
                <span className="ml-1 inline-flex items-center bg-green-100 text-green-700 px-2 py-0.5 rounded-full text-xs">
                  <Crown className="h-3 w-3 mr-1" /> Premium
                </span>
              )}
            </span>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-gray-900 mb-6 leading-[1.05]">
              Dinner is already
              <br className="hidden md:block" /> in your{" "}
              <span className="text-green-600">fridge.</span>
            </h1>

            <p className="text-lg md:text-xl text-gray-600 mb-8 max-w-xl mx-auto lg:mx-0">
              Snap a photo, and our AI turns whatever you already have into a
              real, step-by-step recipe. Zero waste, zero "what's for dinner?"
              stress.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start mb-8">
              <Button
                onClick={onSubmit}
                disabled={isLoading}
                className="py-6 px-8 text-lg font-semibold bg-green-600 hover:bg-green-700 text-white shadow-lg shadow-green-600/20"
              >
                {isLoading ? (
                  "Cooking up your recipe…"
                ) : (
                  <span className="flex items-center justify-center">
                    <ChefHat className="mr-2 h-5 w-5" /> Cook Something Now
                  </span>
                )}
              </Button>
              <Button
                onClick={onDemoImage}
                variant="outline"
                className="py-6 px-6 text-lg font-medium bg-white/80"
              >
                <FileImage className="mr-2 h-5 w-5" /> Try a demo
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 justify-center lg:justify-start text-sm text-gray-500">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-green-600" /> Recipe in ~30s
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Leaf className="h-4 w-4 text-green-600" /> Cut food waste
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Camera className="h-4 w-4 text-green-600" /> One photo, that's it
              </span>
            </div>
          </motion.div>

          {/* Right: upload card */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.6 }}
            className={`bg-white rounded-2xl shadow-xl p-6 md:p-8 ${
              hasActiveSubscription ? "border-2 border-green-200" : ""
            }`}
          >
            {hasActiveSubscription && (
              <div className="mb-4 -mt-2 flex justify-center">
                <Badge className="bg-green-600 flex items-center gap-1 py-1 px-3">
                  <Crown className="h-3.5 w-3.5" />
                  <span>Premium Access</span>
                  <span className="bg-white text-green-600 text-xs rounded-full px-1.5 ml-1">
                    Unlimited
                  </span>
                </Badge>
              </div>
            )}

            <div className="text-left mb-5">
              <h3 className="text-xl font-semibold text-gray-800">
                Upload your fridge photo
              </h3>
              <p className="text-gray-500 text-sm">JPEG or PNG, up to 20MB</p>
            </div>

            <div
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              onDrop={onDrop}
              className={`border-2 border-dashed rounded-xl p-6 h-44 flex flex-col items-center justify-center text-center transition-all cursor-pointer mb-4 ${
                isDragging
                  ? "border-green-500 bg-green-50 scale-[1.01]"
                  : "border-gray-200 hover:border-green-300"
              }`}
            >
              <Input
                type="file"
                id="fridge-photo-b"
                className="hidden"
                accept="image/jpeg, image/png"
                onChange={onFileChange}
              />
              <Label
                htmlFor="fridge-photo-b"
                className="w-full h-full flex flex-col items-center justify-center cursor-pointer"
                onClick={onUploadLabelClick}
              >
                <Upload className="h-9 w-9 text-green-500 mb-2" />
                <span className="text-gray-800 font-medium">
                  {isDragging
                    ? "Drop it like it's hot!"
                    : file
                    ? file.name
                    : "Drag & drop or click to browse"}
                </span>
                <span className="text-sm text-gray-500 mt-1">
                  {file
                    ? `${(file.size / (1024 * 1024)).toFixed(2)} MB`
                    : "Or use the demo image"}
                </span>
              </Label>
            </div>

            <div className="border border-gray-200 rounded-xl h-40 flex items-center justify-center bg-gray-50 overflow-hidden mb-5">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Preview"
                  className="object-cover w-full h-full"
                />
              ) : (
                <div className="text-gray-400 text-center p-4">
                  <Camera className="h-9 w-9 mx-auto mb-2" />
                  <p className="text-sm">Image preview will appear here</p>
                </div>
              )}
            </div>

            <Button
              onClick={onSubmit}
              disabled={isLoading}
              className="w-full py-6 text-lg font-medium bg-green-600 hover:bg-green-700 text-white"
            >
              {isLoading ? (
                "Processing your ingredients… (This may take 30+ seconds)"
              ) : (
                <span className="flex items-center justify-center">
                  Generate Recipes <ChevronRightIcon className="ml-2" />
                </span>
              )}
            </Button>
            {!user && (
              <p className="text-center text-xs text-gray-400 mt-3">
                Free to try — no credit card needed.
              </p>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default HeroVariantB;
