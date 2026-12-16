import QRCode from 'qrcode';
import { buildRoomInviteUrl } from './utils/roomInvite';

export interface CozyQrApi {
  buildRoomInviteUrl: (currentHref: string, roomCode: string) => string;
  generateQrDataUrl: (text: string, size?: number) => Promise<string>;
  renderRoomQrToImg: (imgEl: HTMLImageElement | null, inviteUrl: string, size?: number) => Promise<void>;
}

export async function generateQrDataUrl(text: string, size = 256): Promise<string> {
  return QRCode.toDataURL(text, {
    width: size,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#0f172a',
      light: '#ffffff',
    },
  });
}

export async function renderRoomQrToImg(
  imgEl: HTMLImageElement | null,
  inviteUrl: string,
  size = 256
): Promise<void> {
  if (!imgEl || !inviteUrl) return;
  if (imgEl.dataset.qrUrl === inviteUrl && imgEl.src.startsWith('data:image/')) {
    return;
  }
  imgEl.dataset.qrUrl = inviteUrl;
  const dataUrl = await generateQrDataUrl(inviteUrl, size);
  if (imgEl.dataset.qrUrl === inviteUrl) {
    imgEl.src = dataUrl;
  }
}

declare global {
  interface Window {
    __cozyQr?: CozyQrApi;
  }
}

if (typeof window !== 'undefined') {
  window.__cozyQr = {
    buildRoomInviteUrl,
    generateQrDataUrl,
    renderRoomQrToImg,
  };
  window.dispatchEvent(new CustomEvent('cozy-qr-ready'));
}
