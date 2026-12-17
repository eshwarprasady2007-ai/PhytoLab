export interface ProcessedImagePayload {
  previewDataUrl: string;
  thumbnailDataUrl: string;
  base64Data: string;
  mimeType: string;
  width: number;
  height: number;
}

function renderToCanvas(
  img: HTMLImageElement,
  maxDimension: number,
  quality: number
): { dataUrl: string; width: number; height: number } {
  const scale = Math.min(1, maxDimension / Math.max(img.naturalWidth, img.naturalHeight));
  const width = Math.max(1, Math.round(img.naturalWidth * scale));
  const height = Math.max(1, Math.round(img.naturalHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Browser canvas context is unavailable.');
  }
  ctx.drawImage(img, 0, 0, width, height);
  return {
    dataUrl: canvas.toDataURL('image/jpeg', quality),
    width,
    height,
  };
}

function loadImageFromSrc(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to decode specimen image.'));
    img.src = src;
  });
}

export async function fileToProcessedPayload(file: File): Promise<ProcessedImagePayload> {
  const supported = ['image/jpeg', 'image/png', 'image/webp'];
  if (!supported.includes(file.type)) {
    throw new Error('Unsupported format. Please upload a JPEG, PNG, or WebP leaf photograph.');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageFromSrc(objectUrl);
    const main = renderToCanvas(img, 1440, 0.88);
    const thumb = renderToCanvas(img, 200, 0.72);
    const base64Data = main.dataUrl.split(',')[1] || '';

    return {
      previewDataUrl: main.dataUrl,
      thumbnailDataUrl: thumb.dataUrl,
      base64Data,
      mimeType: 'image/jpeg',
      width: main.width,
      height: main.height,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function urlToProcessedPayload(url: string): Promise<ProcessedImagePayload> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Unable to load bundled specimen image.');
  }
  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  try {
    const img = await loadImageFromSrc(objectUrl);
    const main = renderToCanvas(img, 1440, 0.9);
    const thumb = renderToCanvas(img, 200, 0.72);
    const base64Data = main.dataUrl.split(',')[1] || '';

    return {
      previewDataUrl: main.dataUrl,
      thumbnailDataUrl: thumb.dataUrl,
      base64Data,
      mimeType: 'image/jpeg',
      width: main.width,
      height: main.height,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
