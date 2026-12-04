export interface CompressedImageResult {
  dataUrl: string;
  originalBytes: number;
  compressedBytes: number;
  savingsPercent: number;
  width: number;
  height: number;
  filename: string;
  mimeType: string;
}

export async function compressImageFile(
  file: File,
  options: { maxDimension?: number; quality?: number; preferWebp?: boolean } = {}
): Promise<CompressedImageResult> {
  const maxDimension = options.maxDimension ?? 900;
  const quality = options.quality ?? 0.72;
  const preferWebp = options.preferWebp ?? true;

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Invalid image format'));
    image.src = dataUrl;
  });

  let { width, height } = img;
  if (width > maxDimension || height > maxDimension) {
    if (width >= height) {
      height = Math.round((height * maxDimension) / width);
      width = maxDimension;
    } else {
      width = Math.round((width * maxDimension) / height);
      height = maxDimension;
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, width, height);

  let mimeType = preferWebp ? 'image/webp' : 'image/jpeg';
  let outputDataUrl = canvas.toDataURL(mimeType, quality);

  // Fallback to JPEG if WebP encoding is unsupported in older Android WebViews
  if (preferWebp && !outputDataUrl.startsWith('data:image/webp')) {
    mimeType = 'image/jpeg';
    outputDataUrl = canvas.toDataURL(mimeType, quality);
  }

  const base64Length = outputDataUrl.split(',')[1]?.length || 0;
  const compressedBytes = Math.round((base64Length * 3) / 4);
  const originalBytes = file.size;
  const savingsPercent =
    originalBytes > 0
      ? Math.max(0, Math.round(((originalBytes - compressedBytes) / originalBytes) * 100))
      : 0;

  const baseName = file.name.replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '_');
  const ext = mimeType === 'image/webp' ? 'webp' : 'jpg';

  return {
    dataUrl: outputDataUrl,
    originalBytes,
    compressedBytes,
    savingsPercent,
    width,
    height,
    filename: `${baseName || 'pixvid_img'}.${ext}`,
    mimeType,
  };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}
