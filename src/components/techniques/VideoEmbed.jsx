import { useState } from "react";
import { Play, ExternalLink } from "lucide-react";

function getEmbedUrl(url) {
  if (!url) return null;

  // YouTube
  const ytMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}`;

  // Instagram
  const igMatch = url.match(/instagram\.com\/(p|reel|tv)\/([A-Za-z0-9_-]+)/);
  if (igMatch) return `https://www.instagram.com/${igMatch[1]}/${igMatch[2]}/embed`;

  // Vimeo
  const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
  if (vimeoMatch) return `https://player.vimeo.com/video/${vimeoMatch[1]}`;

  // TikTok - not embeddable via iframe easily, just show link
  return null;
}

export default function VideoEmbed({ url }) {
  const [show, setShow] = useState(false);
  const embedUrl = getEmbedUrl(url);

  if (!url) return null;

  // Direct video file (uploaded)
  if (!embedUrl && /\.(mp4|mov|webm|avi|mkv)/i.test(url)) {
    return (
      <div className="mt-3 rounded-xl overflow-hidden w-full">
        <video src={url} controls className="w-full rounded-xl" style={{ maxHeight: 240 }} />
      </div>
    );
  }

  if (!embedUrl) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-1.5 text-violet-400 hover:text-violet-300 text-xs mt-3"
      >
        <ExternalLink size={12} />
        Watch Video
      </a>
    );
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-1.5 text-violet-400 hover:text-violet-300 text-xs mt-3"
    >
      <Play size={12} />
      Watch Video
    </a>
  );
}