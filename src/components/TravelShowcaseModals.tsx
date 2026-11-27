import React, { useState, useEffect } from 'react';
import {
  X,
  Image as ImageIcon,
  Video,
  Building2,
  MapPin,
  Phone,
  Mail,
  Clock,
  Navigation,
  Plus,
  Trash2,
  Play,
  CheckCircle2,
  Pencil,
  Upload,
  ArrowLeft,
  Lock,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  Language,
  GalleryPhotoItem,
  TourVideoItem,
  HeadOfficeInfo,
} from '../types/travel';
import {
  DEFAULT_GALLERY_PHOTOS,
  DEFAULT_TOUR_VIDEOS,
  DEFAULT_HEAD_OFFICE_INFO,
} from '../utils/travelContentStore';
import coxsBazarImg from '../assets/images/tour_coxs_bazar_1794755953676.jpg';

const parseYouTubeEmbed = (url: string): string | null => {
  try {
    const trimmed = url.trim();
    if (!trimmed) return null;
    const match = trimmed.match(
      /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
    );
    return match ? `https://www.youtube.com/embed/${match[1]}?autoplay=1` : null;
  } catch {
    return null;
  }
};

const readImageAsDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image'));
    reader.onload = () => {
      const rawUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!rawUrl) {
        reject(new Error('Empty image'));
        return;
      }
      const img = new Image();
      img.onload = () => {
        try {
          const maxDim = 960;
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(rawUrl);
            return;
          }
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.76));
        } catch {
          resolve(rawUrl);
        }
      };
      img.onerror = () => resolve(rawUrl);
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });

const readFileAsDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Invalid file data'));
    };
    reader.readAsDataURL(file);
  });

export const GalleryModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  photos?: GalleryPhotoItem[];
  onAddPhoto?: (photo: GalleryPhotoItem) => void;
  onUpdatePhoto?: (photo: GalleryPhotoItem) => void;
  onDeletePhoto?: (id: string) => void;
  onRestoreDefaultPhotos?: () => void;
  canEdit?: boolean;
  sourceView?: 'traveler' | 'admin';
}> = ({
  isOpen,
  onClose,
  lang,
  photos: controlledPhotos,
  onAddPhoto,
  onUpdatePhoto,
  onDeletePhoto,
  onRestoreDefaultPhotos,
  canEdit,
  sourceView = 'traveler',
}) => {
  const isBn = lang === 'bn';
  const canManage = canEdit ?? sourceView === 'admin';
  const [localPhotos, setLocalPhotos] = useState<GalleryPhotoItem[]>(DEFAULT_GALLERY_PHOTOS);
  const photos = controlledPhotos ?? localPhotos;

  const [selectedPhoto, setSelectedPhoto] = useState<GalleryPhotoItem | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const selectedIndex = selectedPhoto
    ? photos.findIndex((p) => p.id === selectedPhoto.id)
    : -1;

  const handlePrevPhoto = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (photos.length === 0 || selectedIndex < 0) return;
    const prevIdx = (selectedIndex - 1 + photos.length) % photos.length;
    setSelectedPhoto(photos[prevIdx]);
    setConfirmDeleteId(null);
  };

  const handleNextPhoto = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (photos.length === 0 || selectedIndex < 0) return;
    const nextIdx = (selectedIndex + 1) % photos.length;
    setSelectedPhoto(photos[nextIdx]);
    setConfirmDeleteId(null);
  };

  useEffect(() => {
    if (!isOpen) return;
    setNotice(null);
    setConfirmDeleteId(null);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && ['s', 'u'].includes(e.key.toLowerCase())) {
        e.preventDefault();
        return;
      }
      if (e.key === 'Escape') {
        if (confirmDeleteId) setConfirmDeleteId(null);
        else if (selectedPhoto) setSelectedPhoto(null);
        else onClose();
      } else if (selectedPhoto && e.key === 'ArrowLeft') {
        const idx = photos.findIndex((p) => p.id === selectedPhoto.id);
        if (idx >= 0 && photos.length > 0) {
          setSelectedPhoto(photos[(idx - 1 + photos.length) % photos.length]);
        }
      } else if (selectedPhoto && e.key === 'ArrowRight') {
        const idx = photos.findIndex((p) => p.id === selectedPhoto.id);
        if (idx >= 0 && photos.length > 0) {
          setSelectedPhoto(photos[(idx + 1) % photos.length]);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, selectedPhoto, confirmDeleteId, photos, onClose]);

  if (!isOpen) return null;

  const blockDownloadAction = (e: React.SyntheticEvent) => {
    e.preventDefault();
  };

  const handleUploadPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!canManage || files.length === 0) return;

    setIsUploading(true);
    setNotice(null);
    let addedCount = 0;

    for (const file of files) {
      if (!file.type.startsWith('image/') && !/\.(jpg|jpeg|png|webp|gif|heic)$/i.test(file.name)) {
        continue;
      }
      try {
        const dataUrl = await readImageAsDataUrl(file);
        const created: GalleryPhotoItem = {
          id: `GAL-${Date.now().toString().slice(-5)}-${Math.random().toString(36).slice(2, 5)}`,
          title: '',
          location: '',
          url: dataUrl,
          addedFrom: sourceView,
          createdAt: new Date().toISOString(),
        };
        if (onAddPhoto) {
          onAddPhoto(created);
        } else {
          setLocalPhotos((prev) => [created, ...prev]);
        }
        addedCount += 1;
      } catch {
        const objUrl = URL.createObjectURL(file);
        const created: GalleryPhotoItem = {
          id: `GAL-${Date.now().toString().slice(-5)}`,
          title: '',
          location: '',
          url: objUrl,
          addedFrom: sourceView,
          createdAt: new Date().toISOString(),
        };
        if (onAddPhoto) onAddPhoto(created);
        else setLocalPhotos((prev) => [created, ...prev]);
        addedCount += 1;
      }
    }

    setIsUploading(false);
    if (addedCount > 0) {
      setNotice(
        isBn
          ? `${addedCount}টি ছবি গ্যালারিতে যুক্ত হয়েছে ও ভ্রমণ ফোল্ডারে অটো সেভ হয়েছে!`
          : `${addedCount} photo(s) added!`
      );
    }
  };

  const handleReplacePhoto = async (
    photo: GalleryPhotoItem,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!canManage || !file) return;

    setIsUploading(true);
    setNotice(null);
    let nextUrl = photo.url;
    try {
      nextUrl = await readImageAsDataUrl(file);
    } catch {
      nextUrl = URL.createObjectURL(file);
    }

    const updated: GalleryPhotoItem = {
      ...photo,
      title: '',
      location: '',
      url: nextUrl,
    };

    if (onUpdatePhoto) {
      onUpdatePhoto(updated);
    } else {
      setLocalPhotos((prev) => prev.map((p) => (p.id === photo.id ? updated : p)));
    }
    if (selectedPhoto?.id === photo.id) {
      setSelectedPhoto(updated);
    }
    setIsUploading(false);
    setConfirmDeleteId(null);
    setNotice(isBn ? 'ছবিটি সফলভাবে ইডিট/পরিবর্তন করা হয়েছে!' : 'Photo updated successfully!');
  };

  const handleConfirmDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!canManage) return;
    const currentIdx = photos.findIndex((p) => p.id === id);
    const remaining = photos.filter((p) => p.id !== id);
    if (onDeletePhoto) {
      onDeletePhoto(id);
    } else {
      setLocalPhotos(remaining);
    }
    setConfirmDeleteId(null);
    if (selectedPhoto?.id === id) {
      if (remaining.length > 0) {
        const nextIdx = Math.min(currentIdx, remaining.length - 1);
        setSelectedPhoto(remaining[Math.max(0, nextIdx)]);
      } else {
        setSelectedPhoto(null);
      }
    }
    setNotice(isBn ? 'ছবিটি গ্যালারি থেকে ডিলিট করা হয়েছে।' : 'Photo deleted from gallery.');
  };

  const handleRestoreDefaultPhotos = () => {
    if (!canManage) return;
    if (onRestoreDefaultPhotos) {
      onRestoreDefaultPhotos();
    } else if (onAddPhoto) {
      DEFAULT_GALLERY_PHOTOS.slice().reverse().forEach((item) => onAddPhoto(item));
    } else {
      setLocalPhotos(DEFAULT_GALLERY_PHOTOS);
    }
    setNotice(isBn ? 'ডিফল্ট গ্যালারি ছবি ফিরিয়ে আনা হয়েছে।' : 'Default photos restored.');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-5 overflow-y-auto no-print select-none"
      onClick={onClose}
      onContextMenu={blockDownloadAction}
      onDragStart={blockDownloadAction}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-6xl max-h-[92vh] flex flex-col overflow-hidden select-none"
        onClick={(e) => e.stopPropagation()}
        onContextMenu={blockDownloadAction}
        onDragStart={blockDownloadAction}
      >
        <div className="bg-linear-to-r from-blue-700 via-indigo-700 to-slate-900 text-white px-4 sm:px-5 py-4 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => (selectedPhoto ? setSelectedPhoto(null) : onClose())}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold border border-white/25 transition-colors cursor-pointer shrink-0"
              aria-label={isBn ? 'ব্যাক' : 'Back'}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{isBn ? 'ব্যাক' : 'Back'}</span>
            </button>
            <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
              <ImageIcon className="w-5 h-5 text-amber-300" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-black tracking-tight truncate">
                {isBn ? 'টোটো কম্পানি ভ্রমণ ফটো গ্যালারি' : 'Toto Company Photo Gallery'}
              </h2>
              <p className="text-[11px] sm:text-xs text-blue-100 truncate flex items-center gap-1.5">
                <Lock className="w-3 h-3 text-amber-300 shrink-0" />
                <span className="truncate">
                  {canManage
                    ? isBn
                      ? `মোট ${photos.length}টি ভ্রমণ স্মৃতি · ইডিট ও ডিলিট চালু · ডাউনলোড সংরক্ষিত`
                      : `${photos.length} Tour Photos · Edit & Delete Ready · Download Protected`
                    : isBn
                      ? `মোট ${photos.length}টি ভ্রমণ স্মৃতি · ডাউনলোড সংরক্ষিত`
                      : `${photos.length} Tour Photos · Download Protected`}
                </span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-white/15 hover:bg-rose-600 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label={isBn ? 'বন্ধ করুন' : 'Close gallery'}
            title={isBn ? 'বন্ধ করুন' : 'Close'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-slate-50">
          {notice && (
            <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{notice}</span>
              </div>
              <button type="button" onClick={() => setNotice(null)} className="cursor-pointer">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Clean Protection Strip (+ Upload only for Admin & Members) */}
          <div className="bg-white rounded-2xl border border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
            <div className="flex items-center gap-2 text-xs text-slate-600 font-semibold">
              <Lock className="w-3.5 h-3.5 text-blue-700 shrink-0" />
              <span>
                {canManage
                  ? isBn
                    ? `টোটো কম্পানি ভ্রমণ স্মৃতি (${photos.length}টি ছবি) — ছবির উপরে ইডিট ও ডিলিট বাটন রয়েছে`
                    : `Toto Company Tour Gallery (${photos.length} photos) — Use Edit/Delete on any photo`
                  : isBn
                    ? `টোটো কম্পানি ভ্রমণ স্মৃতি (${photos.length}টি ছবি) — বড় করে দেখতে ছবির উপরে ক্লিক করুন`
                    : `Toto Company Tour Gallery (${photos.length} photos) — Tap any photo to preview`}
              </span>
            </div>
            {canManage && (
              <label className="relative overflow-hidden px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0 shadow-xs">
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => void handleUploadPhoto(e)}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  aria-label={isBn ? 'গ্যালারি থেকে ছবি যোগ' : 'Choose photo from gallery'}
                />
                <Upload className="w-4 h-4" />
                <span>
                  {isUploading
                    ? isBn
                      ? 'আপডেট হচ্ছে...'
                      : 'Uploading...'
                    : isBn
                      ? 'গ্যালারি থেকে ছবি যোগ'
                      : 'Add Photo'}
                </span>
              </label>
            )}
          </div>

          {photos.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center space-y-3">
              <ImageIcon className="w-10 h-10 text-slate-400 mx-auto" />
              <p className="text-sm font-bold text-slate-700">
                {isBn ? 'গ্যালারিতে কোনো ছবি নেই।' : 'No photos in gallery.'}
              </p>
              {canManage && (
                <button
                  type="button"
                  onClick={handleRestoreDefaultPhotos}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
                >
                  {isBn ? 'ডিফল্ট ছবিগুলো ফিরিয়ে আনুন' : 'Restore Default Photos'}
                </button>
              )}
            </div>
          ) : (
            /* Pure Photo Masonry Grid (Zero Titles, Zero Location Labels, Download Protected, Edit & Delete Enabled) */
            <div className="columns-2 sm:columns-3 lg:columns-4 gap-3.5 space-y-3.5">
              {photos.map((photo) => {
                const isConfirming = confirmDeleteId === photo.id;
                return (
                  <div
                    key={photo.id}
                    onClick={() => {
                      setConfirmDeleteId(null);
                      setSelectedPhoto(photo);
                    }}
                    onContextMenu={blockDownloadAction}
                    onDragStart={blockDownloadAction}
                    className="break-inside-avoid rounded-2xl overflow-hidden bg-slate-200 border border-slate-200/90 shadow-2xs hover:shadow-lg transition-all duration-200 group relative cursor-pointer select-none"
                  >
                    <img
                      src={photo.url}
                      alt={isBn ? 'টোটো কম্পানি ভ্রমণ ছবি' : 'Toto Company Tour Photo'}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      referrerPolicy="no-referrer"
                      onContextMenu={blockDownloadAction}
                      onDragStart={blockDownloadAction}
                      className="w-full h-auto block object-cover tctt-protected-photo group-hover:scale-[1.03] transition-transform duration-300"
                    />
                    {/* Protective invisible shield prevents right-click Save As, mobile long-press save, & drag */}
                    <div
                      className="absolute inset-0 z-10 bg-transparent select-none"
                      onContextMenu={blockDownloadAction}
                      onDragStart={blockDownloadAction}
                      aria-hidden="true"
                    />

                    {/* Edit (Replace Photo) & Delete Controls — Admin & Member ONLY */}
                    {canManage && (
                      <div
                        className="absolute top-2 right-2 z-20 flex items-center gap-1.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {isConfirming ? (
                          <div className="flex items-center gap-1 bg-slate-950/90 backdrop-blur-xs px-2 py-1 rounded-xl border border-rose-400/50 shadow-md">
                            <button
                              type="button"
                              onClick={(e) => handleConfirmDelete(photo.id, e)}
                              className="px-2 py-0.5 rounded-md bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-bold cursor-pointer"
                            >
                              {isBn ? 'ডিলিট' : 'Delete'}
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setConfirmDeleteId(null);
                              }}
                              className="px-1.5 py-0.5 rounded-md bg-white/15 hover:bg-white/25 text-white text-[10px] font-bold cursor-pointer"
                            >
                              {isBn ? 'না' : 'No'}
                            </button>
                          </div>
                        ) : (
                          <>
                            <label
                              className="relative overflow-hidden px-2 py-1 rounded-lg bg-slate-900/80 hover:bg-blue-600 text-white text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer shadow-sm border border-white/20 transition-colors"
                              title={isBn ? 'ছবি ইডিট / পরিবর্তন করুন' : 'Edit / Replace Photo'}
                              onClick={(e) => e.stopPropagation()}
                            >
                              <input
                                type="file"
                                accept="image/*"
                                onClick={(e) => e.stopPropagation()}
                                onChange={(e) => void handleReplacePhoto(photo, e)}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                aria-label={isBn ? 'ছবি পরিবর্তন করুন' : 'Replace photo'}
                              />
                              <Pencil className="w-3 h-3" />
                              <span>{isBn ? 'ইডিট' : 'Edit'}</span>
                            </label>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setConfirmDeleteId(photo.id);
                              }}
                              className="p-1.5 rounded-lg bg-slate-900/80 hover:bg-rose-600 text-white cursor-pointer shadow-sm border border-white/20 transition-colors"
                              title={isBn ? 'ছবি ডিলিট করুন' : 'Delete photo'}
                              aria-label={isBn ? 'ছবি মুছুন' : 'Delete photo'}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Gallery Modal Footer */}
        <div className="px-5 py-3 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{isBn ? 'ব্যাক' : 'Back'}</span>
          </button>
          <span className="text-[11px] font-semibold text-slate-500 hidden sm:inline">
            {isBn
              ? 'গ্যালারির সকল ছবি কপিরাইট ও ডাউনলোড সংরক্ষিত'
              : 'All gallery photos are download-protected'}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>{isBn ? 'বন্ধ করুন' : 'Close'}</span>
          </button>
        </div>
      </div>

      {/* Fullscreen Lightbox Preview (Clean Image Only — Zero Titles, Zero Locations, Zero Download, With Edit/Delete) */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 z-60 bg-slate-950/95 backdrop-blur-sm flex flex-col items-center justify-between p-3 sm:p-6 select-none"
          onClick={(e) => {
            e.stopPropagation();
            setSelectedPhoto(null);
            setConfirmDeleteId(null);
          }}
          onContextMenu={blockDownloadAction}
          onDragStart={blockDownloadAction}
        >
          {/* Lightbox Top Bar */}
          <div
            className="w-full max-w-6xl flex flex-wrap items-center justify-between gap-2.5 text-white z-20"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => {
                setSelectedPhoto(null);
                setConfirmDeleteId(null);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/15 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{isBn ? 'গ্যালারিতে ফিরুন' : 'Back to Gallery'}</span>
            </button>

            <span className="text-xs font-bold text-slate-300 font-mono-numbers">
              {selectedIndex + 1} / {photos.length}
            </span>

            <div className="flex items-center gap-2">
              {canManage && (
                <>
                  <label
                    className="relative overflow-hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-600/90 hover:bg-blue-600 text-white text-xs font-bold border border-blue-400/40 cursor-pointer transition-colors"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <input
                      type="file"
                      accept="image/*"
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => void handleReplacePhoto(selectedPhoto, e)}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      aria-label={isBn ? 'ছবি পরিবর্তন' : 'Replace photo'}
                    />
                    <Pencil className="w-3.5 h-3.5" />
                    <span>{isBn ? 'ছবি পরিবর্তন' : 'Edit Photo'}</span>
                  </label>

                  {confirmDeleteId === selectedPhoto.id ? (
                    <div className="flex items-center gap-1 bg-rose-950/90 px-2.5 py-1.5 rounded-xl border border-rose-500">
                      <button
                        type="button"
                        onClick={(e) => handleConfirmDelete(selectedPhoto.id, e)}
                        className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                      >
                        {isBn ? 'নিশ্চিত ডিলিট' : 'Confirm'}
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setConfirmDeleteId(null);
                        }}
                        className="px-2 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-bold cursor-pointer"
                      >
                        {isBn ? 'না' : 'Cancel'}
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setConfirmDeleteId(selectedPhoto.id);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-600/85 hover:bg-rose-600 text-white text-xs font-bold border border-rose-400/40 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{isBn ? 'ডিলিট' : 'Delete'}</span>
                    </button>
                  )}
                </>
              )}

              <button
                type="button"
                onClick={() => {
                  setSelectedPhoto(null);
                  setConfirmDeleteId(null);
                }}
                className="w-9 h-9 rounded-xl bg-white/10 hover:bg-rose-600 text-white flex items-center justify-center transition-colors cursor-pointer"
                aria-label={isBn ? 'ছবি বন্ধ করুন' : 'Close preview'}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Center Protected Photo Stage */}
          <div
            className="relative flex-1 w-full max-w-5xl flex items-center justify-center my-3 min-h-0"
            onClick={(e) => e.stopPropagation()}
          >
            {photos.length > 1 && (
              <button
                type="button"
                onClick={handlePrevPhoto}
                className="absolute left-1 sm:left-3 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-black/60 hover:bg-blue-600 text-white border border-white/20 flex items-center justify-center transition-colors cursor-pointer shadow-lg"
                aria-label={isBn ? 'আগের ছবি' : 'Previous photo'}
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            <div className="relative inline-flex items-center justify-center max-h-[76vh] max-w-full rounded-2xl overflow-hidden shadow-2xl border border-white/10 bg-black/40">
              <img
                src={selectedPhoto.url}
                alt={isBn ? 'টোটো কম্পানি ভ্রমণ ছবি' : 'Toto Company Tour Photo'}
                draggable={false}
                referrerPolicy="no-referrer"
                onContextMenu={blockDownloadAction}
                onDragStart={blockDownloadAction}
                className="max-h-[76vh] max-w-full w-auto h-auto object-contain tctt-protected-photo"
              />
              <div
                className="absolute inset-0 z-10 bg-transparent select-none"
                onContextMenu={blockDownloadAction}
                onDragStart={blockDownloadAction}
                aria-hidden="true"
              />
            </div>

            {photos.length > 1 && (
              <button
                type="button"
                onClick={handleNextPhoto}
                className="absolute right-1 sm:right-3 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-black/60 hover:bg-blue-600 text-white border border-white/20 flex items-center justify-center transition-colors cursor-pointer shadow-lg"
                aria-label={isBn ? 'পরের ছবি' : 'Next photo'}
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>

          <div
            className="text-[11px] text-slate-400 flex items-center gap-1.5 z-20"
            onClick={(e) => e.stopPropagation()}
          >
            <Lock className="w-3 h-3 text-amber-400" />
            <span>
              {isBn ? 'এই গ্যালারি থেকে ছবি ডাউনলোড করা যাবে না' : 'Photo download is disabled'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export const VideoModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  videos?: TourVideoItem[];
  onAddVideo?: (video: TourVideoItem) => void;
  onUpdateVideo?: (video: TourVideoItem) => void;
  onDeleteVideo?: (id: string) => void;
  canEdit?: boolean;
  sourceView?: 'traveler' | 'admin';
}> = ({
  isOpen,
  onClose,
  lang,
  videos: controlledVideos,
  onAddVideo,
  onUpdateVideo,
  onDeleteVideo,
  canEdit,
  sourceView = 'traveler',
}) => {
  const isBn = lang === 'bn';
  const canManage = canEdit ?? sourceView === 'admin';
  const [localVideos, setLocalVideos] = useState<TourVideoItem[]>(DEFAULT_TOUR_VIDEOS);
  const videos = controlledVideos ?? localVideos;

  const [activeVideo, setActiveVideo] = useState<TourVideoItem | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newThumb, setNewThumb] = useState<string>(coxsBazarImg);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editLocation, setEditLocation] = useState('');
  const [editDuration, setEditDuration] = useState('');
  const [editUrl, setEditUrl] = useState('');
  const [editThumb, setEditThumb] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setEditingId(null);
    setConfirmDeleteId(null);
    setNotice(null);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (confirmDeleteId) setConfirmDeleteId(null);
        else if (editingId) setEditingId(null);
        else onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, editingId, confirmDeleteId, onClose]);

  if (!isOpen) return null;

  const currentVideo =
    (activeVideo && videos.find((v) => v.id === activeVideo.id)) || videos[0];
  const ytEmbed = currentVideo?.videoUrl ? parseYouTubeEmbed(currentVideo.videoUrl) : null;
  const isDirectVideoFile = Boolean(currentVideo?.videoUrl && !ytEmbed);

  const handleSelectNewThumb = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!canManage || !file) return;
    try {
      const dataUrl = await readImageAsDataUrl(file);
      setNewThumb(dataUrl);
    } catch {
      setNewThumb(URL.createObjectURL(file));
    }
  };

  const handleAddVideo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManage || (!newTitle.trim() && !newUrl.trim())) return;
    const created: TourVideoItem = {
      id: `VID-${Date.now().toString().slice(-5)}`,
      title: newTitle.trim() || (isBn ? 'টোটো কম্পানি ট্যুর ভিডিও' : 'TCTT Tour Video'),
      location: newLocation.trim() || (isBn ? 'টোটো কম্পানি ভ্রমণ ভিডিও' : 'TCTT Tour Video'),
      duration: 'নতুন',
      thumbnail: newThumb || coxsBazarImg,
      videoUrl: newUrl.trim() || undefined,
      highlights: ['গ্রুপ ট্যুর মোমেন্টস', 'হাই-কোয়ালিটি ভ্রমণ স্মৃতি'],
      addedFrom: sourceView,
      createdAt: new Date().toISOString(),
    };
    if (onAddVideo) {
      onAddVideo(created);
    } else {
      setLocalVideos((prev) => [created, ...prev]);
    }
    setActiveVideo(created);
    setNewTitle('');
    setNewLocation('');
    setNewUrl('');
    setNewThumb(coxsBazarImg);
    setNotice(isBn ? 'ভিডিও সফলভাবে যুক্ত হয়েছে ও ভ্রমণ ফোল্ডারে সিঙ্ক হয়েছে!' : 'Video added!');
  };

  const handleUploadVideoFromGallery = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!canManage || !file) return;

    setIsUploading(true);
    setNotice(null);
    try {
      const videoSrc =
        file.size <= 1.5 * 1024 * 1024 ? await readFileAsDataUrl(file) : URL.createObjectURL(file);
      const cleanName = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
      const created: TourVideoItem = {
        id: `VID-${Date.now().toString().slice(-5)}`,
        title: newTitle.trim() || cleanName || (isBn ? 'গ্যালারি ভ্রমণ ভিডিও' : 'Gallery Tour Video'),
        location: newLocation.trim() || (isBn ? 'ভ্রমণ গ্যালারি ভিডিও' : 'Gallery Upload'),
        duration: 'গ্যালারি',
        thumbnail: newThumb || coxsBazarImg,
        videoUrl: videoSrc,
        highlights: ['ডিভাইস গ্যালারি থেকে যুক্ত', 'টোটো কম্পানি ভ্রমণ স্মৃতি'],
        addedFrom: sourceView,
        createdAt: new Date().toISOString(),
      };
      if (onAddVideo) {
        onAddVideo(created);
      } else {
        setLocalVideos((prev) => [created, ...prev]);
      }
      setActiveVideo(created);
      setNewTitle('');
      setNewLocation('');
      setNewThumb(coxsBazarImg);
      setNotice(
        isBn
          ? 'গ্যালারি থেকে ভিডিও যুক্ত হয়েছে ও অটো ভ্রমণ ফোল্ডারে সেভ হয়েছে!'
          : 'Video uploaded from gallery!'
      );
    } catch {
      const objUrl = URL.createObjectURL(file);
      const created: TourVideoItem = {
        id: `VID-${Date.now().toString().slice(-5)}`,
        title: newTitle.trim() || file.name || 'ভ্রমণ ভিডিও',
        location: newLocation.trim() || 'গ্যালারি আপলোড',
        duration: 'গ্যালারি',
        thumbnail: newThumb || coxsBazarImg,
        videoUrl: objUrl,
        highlights: ['ডিভাইস গ্যালারি থেকে যুক্ত'],
        addedFrom: sourceView,
        createdAt: new Date().toISOString(),
      };
      if (onAddVideo) onAddVideo(created);
      else setLocalVideos((prev) => [created, ...prev]);
      setActiveVideo(created);
    } finally {
      setIsUploading(false);
    }
  };

  const handleStartEdit = (v: TourVideoItem, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!canManage) return;
    setConfirmDeleteId(null);
    setEditingId(v.id);
    setEditTitle(v.title);
    setEditLocation(v.location);
    setEditDuration(v.duration);
    setEditUrl(v.videoUrl || '');
    setEditThumb(v.thumbnail);
    setTimeout(() => {
      document.getElementById(`video-card-${v.id}`)?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }, 40);
  };

  const handleReplaceEditThumb = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!canManage || !file) return;
    try {
      const dataUrl = await readImageAsDataUrl(file);
      setEditThumb(dataUrl);
    } catch {
      setEditThumb(URL.createObjectURL(file));
    }
  };

  const handleReplaceEditVideoFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!canManage || !file) return;
    setIsUploading(true);
    try {
      const videoSrc =
        file.size <= 1.5 * 1024 * 1024 ? await readFileAsDataUrl(file) : URL.createObjectURL(file);
      setEditUrl(videoSrc);
      setNotice(isBn ? 'নতুন ভিডিও ফাইল লোড হয়েছে — এবার সেভ বাটনে চাপুন।' : 'New video loaded. Click Save.');
    } catch {
      setEditUrl(URL.createObjectURL(file));
    } finally {
      setIsUploading(false);
    }
  };

  const handleSaveEdit = (v: TourVideoItem, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!canManage) return;
    const updated: TourVideoItem = {
      ...v,
      title: editTitle.trim() || v.title,
      location: editLocation.trim() || v.location,
      duration: editDuration.trim() || v.duration,
      thumbnail: editThumb || v.thumbnail,
      videoUrl: editUrl.trim() ? editUrl.trim() : undefined,
    };
    if (onUpdateVideo) {
      onUpdateVideo(updated);
    } else {
      setLocalVideos((prev) => prev.map((item) => (item.id === v.id ? updated : item)));
    }
    if (activeVideo?.id === v.id) setActiveVideo(updated);
    setEditingId(null);
    setNotice(isBn ? 'ভিডিও ও ছবি সফলভাবে ইডিট/আপডেট হয়েছে!' : 'Video updated successfully!');
  };

  const handleConfirmDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!canManage) return;
    const remaining = videos.filter((item) => item.id !== id);
    if (onDeleteVideo) {
      onDeleteVideo(id);
    } else {
      setLocalVideos(remaining);
    }
    if (activeVideo?.id === id) setActiveVideo(remaining[0] || null);
    if (editingId === id) setEditingId(null);
    setConfirmDeleteId(null);
    setNotice(isBn ? 'ভিডিওটি ডিলিট করা হয়েছে।' : 'Video deleted.');
  };

  const handleRestoreDefaultVideos = () => {
    if (!canManage) return;
    if (onAddVideo) {
      DEFAULT_TOUR_VIDEOS.slice().reverse().forEach((item) => onAddVideo(item));
    } else {
      setLocalVideos(DEFAULT_TOUR_VIDEOS);
    }
    setActiveVideo(DEFAULT_TOUR_VIDEOS[0]);
    setNotice(isBn ? 'ডিফল্ট ভিডিওগুলো ফিরিয়ে আনা হয়েছে।' : 'Default videos restored.');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto no-print"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-linear-to-r from-rose-700 via-red-700 to-slate-900 text-white px-4 sm:px-5 py-4 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => (editingId ? setEditingId(null) : onClose())}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold border border-white/25 transition-colors cursor-pointer shrink-0"
              aria-label={isBn ? 'ব্যাক' : 'Back'}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{isBn ? 'ব্যাক' : 'Back'}</span>
            </button>
            <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
              <Video className="w-5 h-5 text-amber-300" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-black tracking-tight truncate">
                {isBn ? 'ভ্রমণ ভিডিও ও ট্যুর হাইলাইটস' : 'Tour Videos & Highlights'}
              </h2>
              <p className="text-[11px] sm:text-xs text-rose-100 truncate">
                {canManage
                  ? isBn
                    ? 'ভিডিও ও কভার ছবি যোগ, ইডিট ও ডিলিট করুন — ভ্রমণ ফোল্ডারে অটো সেভ হবে'
                    : 'Add, edit or delete videos and cover photos (auto-synced to Vromon folder)'
                  : isBn
                    ? 'টোটো কম্পানি ট্যুর ও ভ্রমণ হাইলাইটস ভিডিও সমূহ দেখুন'
                    : 'Watch Toto Company tour videos and highlights'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-white/15 hover:bg-rose-600 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label={isBn ? 'বন্ধ করুন' : 'Close video modal'}
            title={isBn ? 'বন্ধ করুন' : 'Close'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-slate-50">
          {notice && (
            <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{notice}</span>
              </div>
              <button type="button" onClick={() => setNotice(null)} className="cursor-pointer">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Active Video Stage */}
          {currentVideo && (
            <div className="bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 shadow-lg">
              {ytEmbed ? (
                <div className="aspect-video w-full">
                  <iframe
                    src={ytEmbed}
                    title={currentVideo.title}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : isDirectVideoFile ? (
                <div className="bg-black flex flex-col">
                  <video
                    key={currentVideo.id}
                    src={currentVideo.videoUrl}
                    controls
                    playsInline
                    className="w-full max-h-[380px] mx-auto bg-black"
                  />
                  <div className="p-3 bg-slate-900 text-white flex items-center justify-between text-xs">
                    <div>
                      <strong className="text-sm block">{currentVideo.title}</strong>
                      <span className="text-slate-300">{currentVideo.location}</span>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-rose-600 text-[10px] font-bold">
                      {currentVideo.duration}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="relative h-64 sm:h-80 overflow-hidden">
                  <img
                    src={currentVideo.thumbnail}
                    alt={currentVideo.title}
                    className="w-full h-full object-cover opacity-80"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-slate-950 via-slate-950/35 to-transparent flex flex-col justify-end p-5 text-white">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-600 text-[11px] font-bold w-fit mb-2">
                      <Play className="w-3 h-3 fill-current" />
                      {currentVideo.location} • {currentVideo.duration}
                    </span>
                    <h3 className="text-base sm:text-xl font-black">{currentVideo.title}</h3>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {currentVideo.highlights.map((h) => (
                        <span
                          key={h}
                          className="text-[11px] bg-white/15 px-2.5 py-0.5 rounded-full text-amber-200 font-semibold"
                        >
                          ★ {h}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Quick Edit & Delete Bar — Admin & Member ONLY */}
              {canManage && (
                <div className="px-4 py-2.5 bg-slate-900 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-slate-300 font-semibold truncate">
                    {currentVideo.title}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => handleStartEdit(currentVideo, e)}
                      className="px-3 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" />
                      <span>{isBn ? 'ভিডিও ও ছবি ইডিট' : 'Edit Video & Photo'}</span>
                    </button>
                    {confirmDeleteId === currentVideo.id ? (
                      <div className="flex items-center gap-1 bg-rose-950 px-2 py-0.5 rounded-lg border border-rose-500">
                        <button
                          type="button"
                          onClick={(e) => handleConfirmDelete(currentVideo.id, e)}
                          className="px-2 py-0.5 bg-rose-600 text-white rounded text-[11px] font-bold cursor-pointer"
                        >
                          {isBn ? 'নিশ্চিত' : 'Confirm'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-1.5 py-0.5 text-slate-200 text-[11px] font-bold cursor-pointer"
                        >
                          {isBn ? 'না' : 'No'}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(currentVideo.id)}
                        className="px-3 py-1 rounded-lg bg-rose-600/85 hover:bg-rose-600 text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>{isBn ? 'ডিলিট' : 'Delete'}</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Add Video Bar — Admin & Member ONLY */}
          {canManage && (
            <form
              onSubmit={handleAddVideo}
              className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 shadow-2xs"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder={isBn ? 'ভিডিওর শিরোনাম লিখুন' : 'Video title'}
                  className="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900"
                />
                <input
                  type="text"
                  value={newLocation}
                  onChange={(e) => setNewLocation(e.target.value)}
                  placeholder={isBn ? 'স্থানের নাম' : 'Location'}
                  className="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900"
                />
                <input
                  type="url"
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  placeholder={isBn ? 'ইউটিউব লিংক (যদি থাকে)' : 'YouTube URL (optional)'}
                  className="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <label className="relative overflow-hidden px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-xs">
                  <input
                    type="file"
                    accept="video/*"
                    onChange={(e) => void handleUploadVideoFromGallery(e)}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    aria-label={isBn ? 'গ্যালারি থেকে ভিডিও যোগ করুন' : 'Upload video from gallery'}
                  />
                  <Upload className="w-4 h-4" />
                  <span>
                    {isUploading
                      ? isBn
                        ? 'ভিডিও যুক্ত হচ্ছে...'
                        : 'Uploading...'
                      : isBn
                        ? 'গ্যালারি থেকে ভিডিও যোগ'
                        : 'Upload Video'}
                  </span>
                </label>

                <label className="relative overflow-hidden px-3.5 py-2.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => void handleSelectNewThumb(e)}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  />
                  <ImageIcon className="w-4 h-4" />
                  <span>{isBn ? 'কভার ছবি বাছুন' : 'Cover Photo'}</span>
                </label>

                <button
                  type="submit"
                  className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{isBn ? 'লিংক / নাম দিয়ে যোগ' : 'Add by Link/Title'}</span>
                </button>
              </div>
            </form>
          )}

          {videos.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center space-y-3">
              <Video className="w-10 h-10 text-slate-400 mx-auto" />
              <p className="text-sm font-bold text-slate-700">
                {isBn ? 'কোনো ভিডিও নেই।' : 'No videos yet.'}
              </p>
              {canManage && (
                <button
                  type="button"
                  onClick={handleRestoreDefaultVideos}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                >
                  {isBn ? 'ডিফল্ট ভিডিওগুলো ফিরিয়ে আনুন' : 'Restore Default Videos'}
                </button>
              )}
            </div>
          ) : (
            /* Video List Grid */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {videos.map((v) => {
                const isSelected = currentVideo?.id === v.id;
                const isEditing = canManage && editingId === v.id;
                const isConfirmingDel = canManage && confirmDeleteId === v.id;
                return (
                  <div
                    id={`video-card-${v.id}`}
                    key={v.id}
                    onClick={() => !isEditing && setActiveVideo(v)}
                    className={`bg-white rounded-2xl border overflow-hidden cursor-pointer transition-all flex flex-col justify-between ${
                      isSelected
                        ? 'border-rose-500 ring-2 ring-rose-200 shadow-md'
                        : 'border-slate-200 hover:shadow-sm'
                    }`}
                  >
                    <div className="relative h-28 bg-slate-900">
                      <img
                        src={isEditing && editThumb ? editThumb : v.thumbnail}
                        alt={v.title}
                        className="w-full h-full object-cover opacity-85"
                      />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="w-9 h-9 rounded-full bg-rose-600/90 text-white flex items-center justify-center shadow-md">
                          <Play className="w-4 h-4 fill-current ml-0.5" />
                        </span>
                      </div>
                      {v.addedFrom === 'traveler' && (
                        <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-blue-600 text-white text-[9px] font-bold">
                          {isBn ? 'ভ্রমণ সাইট' : 'Traveler'}
                        </span>
                      )}
                      <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-slate-950/80 text-white text-[10px] font-mono-numbers">
                        {v.duration}
                      </span>
                    </div>
                    <div className="p-3 space-y-2">
                      {isEditing ? (
                        <div className="space-y-1.5" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="text"
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            className="w-full px-2 py-1 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900"
                            placeholder={isBn ? 'শিরোনাম' : 'Title'}
                          />
                          <div className="grid grid-cols-2 gap-1">
                            <input
                              type="text"
                              value={editLocation}
                              onChange={(e) => setEditLocation(e.target.value)}
                              className="w-full px-2 py-1 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900"
                              placeholder={isBn ? 'স্থান' : 'Location'}
                            />
                            <input
                              type="text"
                              value={editDuration}
                              onChange={(e) => setEditDuration(e.target.value)}
                              className="w-full px-2 py-1 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900"
                              placeholder={isBn ? 'সময়কাল' : 'Duration'}
                            />
                          </div>
                          <input
                            type="url"
                            value={editUrl}
                            onChange={(e) => setEditUrl(e.target.value)}
                            className="w-full px-2 py-1 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900"
                            placeholder={isBn ? 'ইউটিউব / ভিডিও লিংক' : 'YouTube / Video URL'}
                          />
                          <div className="grid grid-cols-2 gap-1">
                            <label className="relative overflow-hidden py-1 px-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-md text-[10px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer">
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => void handleReplaceEditThumb(e)}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                              />
                              <ImageIcon className="w-3 h-3 shrink-0" />
                              <span className="truncate">{isBn ? 'ছবি বদল' : 'Photo'}</span>
                            </label>
                            <label className="relative overflow-hidden py-1 px-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-md text-[10px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer">
                              <input
                                type="file"
                                accept="video/*"
                                onChange={(e) => void handleReplaceEditVideoFile(e)}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                              />
                              <Upload className="w-3 h-3 shrink-0" />
                              <span className="truncate">{isBn ? 'ভিডিও ফাইল' : 'Video'}</span>
                            </label>
                          </div>
                          <div className="flex items-center gap-1 pt-0.5">
                            <button
                              type="button"
                              onClick={(e) => handleSaveEdit(v, e)}
                              className="flex-1 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-[11px] font-bold cursor-pointer"
                            >
                              {isBn ? 'সেভ করুন' : 'Save'}
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingId(null);
                              }}
                              className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md text-[11px] font-bold cursor-pointer"
                            >
                              {isBn ? 'বাতিল' : 'Cancel'}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div>
                            <h4 className="text-xs font-black text-slate-900 line-clamp-2">{v.title}</h4>
                            <span className="text-[11px] text-slate-500 block truncate mt-0.5">
                              {v.location}
                            </span>
                          </div>
                          {canManage && (
                            <div
                              className="flex items-center justify-end gap-1 pt-1 border-t border-slate-100"
                              onClick={(e) => e.stopPropagation()}
                            >
                              {isConfirmingDel ? (
                                <div className="flex items-center gap-1 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200">
                                  <button
                                    type="button"
                                    onClick={(e) => handleConfirmDelete(v.id, e)}
                                    className="px-2 py-0.5 bg-rose-600 text-white rounded text-[10px] font-bold cursor-pointer"
                                  >
                                    {isBn ? 'নিশ্চিত' : 'Yes'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setConfirmDeleteId(null);
                                    }}
                                    className="px-1.5 py-0.5 text-slate-700 text-[10px] font-bold cursor-pointer"
                                  >
                                    {isBn ? 'না' : 'No'}
                                  </button>
                                </div>
                              ) : (
                                <>
                                  <button
                                    type="button"
                                    onClick={(e) => handleStartEdit(v, e)}
                                    className="px-2 py-1 rounded-md text-[10px] font-bold text-slate-700 hover:text-blue-700 hover:bg-blue-50 inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    <Pencil className="w-3 h-3" />
                                    <span>{isBn ? 'ইডিট' : 'Edit'}</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setConfirmDeleteId(v.id);
                                    }}
                                    className="px-2 py-1 rounded-md text-[10px] font-bold text-rose-600 hover:bg-rose-50 inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                    <span>{isBn ? 'ডিলিট' : 'Del'}</span>
                                  </button>
                                </>
                              )}
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Video Modal Footer */}
        <div className="px-5 py-3 bg-white border-t border-slate-200 flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{isBn ? 'ব্যাক' : 'Back'}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>{isBn ? 'বন্ধ করুন' : 'Close'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export const HeadOfficeModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  headOffice?: HeadOfficeInfo;
}> = ({ isOpen, onClose, lang, headOffice = DEFAULT_HEAD_OFFICE_INFO }) => {
  const isBn = lang === 'bn';

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto no-print"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-linear-to-r from-slate-900 via-blue-900 to-indigo-900 text-white px-4 sm:px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold border border-white/25 transition-colors cursor-pointer shrink-0"
              aria-label={isBn ? 'ব্যাক' : 'Back'}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{isBn ? 'ব্যাক' : 'Back'}</span>
            </button>
            <div className="w-10 h-10 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-black tracking-tight truncate">
                {isBn ? headOffice.titleBn : headOffice.titleEn}
              </h2>
              <p className="text-[11px] sm:text-xs text-blue-200 truncate">
                {isBn ? headOffice.subtitleBn : headOffice.subtitleEn}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-white/15 hover:bg-rose-600 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label={isBn ? 'বন্ধ করুন' : 'Close head office'}
            title={isBn ? 'বন্ধ করুন' : 'Close'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-4 bg-slate-50">
          {/* ঠিকানা (Address) */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-start gap-3.5 shadow-2xs">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5" />
            </div>
            <div className="space-y-1.5">
              <span className="text-[11px] font-extrabold text-blue-700 uppercase tracking-wider block">
                {isBn ? 'অফিস ঠিকানাসমূহ (Office Addresses)' : 'Office Addresses'}
              </span>
              <p className="text-xs sm:text-sm font-black text-slate-900 leading-relaxed">
                🏢 {isBn ? headOffice.addressBn : headOffice.addressEn}
              </p>
              <p className="text-xs sm:text-sm font-bold text-slate-700 leading-relaxed">
                🏢 {isBn ? headOffice.office2AddressBn || headOffice.branchNoteBn : headOffice.office2AddressEn || headOffice.branchNoteEn}
              </p>
            </div>
          </div>

          {/* লোকেশন (Location & Landmarks) */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-start gap-3.5 shadow-2xs">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
              <Navigation className="w-5 h-5" />
            </div>
            <div className="space-y-1.5 flex-1">
              <span className="text-[11px] font-extrabold text-emerald-700 uppercase tracking-wider block">
                {isBn ? 'লোকেশন ও নির্দেশনা (Location)' : 'Location & Landmark'}
              </span>
              <p className="text-xs sm:text-sm font-bold text-slate-800">
                {isBn ? headOffice.locationBn : headOffice.locationEn}
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-mono-numbers">
                <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold">
                  GPS: {headOffice.gps}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-semibold inline-flex items-center gap-1">
                  <Clock className="w-3 h-3 text-blue-600" />
                  {isBn ? headOffice.officeHoursBn : headOffice.officeHoursEn}
                </span>
              </div>
            </div>
          </div>

          {/* নাম্বার (Phone Numbers & WhatsApp) */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 shadow-2xs">
            <div className="flex items-center gap-2 text-xs font-extrabold text-rose-700 uppercase tracking-wider">
              <Phone className="w-4 h-4" />
              <span>{isBn ? 'অফিসিয়াল মোবাইল নাম্বারসমূহ' : 'Official Contact Numbers'}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <a
                href={`tel:${headOffice.hotlinePhone.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d))).replace(/[^\d+]/g, '')}`}
                className="p-3 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 transition-colors block"
              >
                <span className="text-[10px] font-bold text-blue-700 block">
                  {isBn ? 'হটলাইন নাম্বার' : 'Hotline'}
                </span>
                <span className="text-sm font-black font-mono-numbers text-slate-900">
                  {headOffice.hotlinePhone}
                </span>
              </a>
              <a
                href={`tel:${headOffice.bookingPhone.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d))).replace(/[^\d+]/g, '')}`}
                className="p-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors block"
              >
                <span className="text-[10px] font-bold text-emerald-700 block">
                  {isBn ? 'বুকিং ও গ্রুপ ট্যুর' : 'Booking Desk'}
                </span>
                <span className="text-sm font-black font-mono-numbers text-slate-900">
                  {headOffice.bookingPhone}
                </span>
              </a>
              <a
                href={`tel:${headOffice.managerPhone.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d))).replace(/[^\d+]/g, '')}`}
                className="p-3 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 transition-colors block"
              >
                <span className="text-[10px] font-bold text-amber-800 block">
                  {isBn ? 'অফিস ম্যানেজার' : 'Office Manager'}
                </span>
                <span className="text-sm font-black font-mono-numbers text-slate-900">
                  {headOffice.managerPhone}
                </span>
              </a>
            </div>

            <div className="p-2.5 rounded-xl bg-emerald-50/80 border border-emerald-200 text-xs font-bold text-emerald-900 flex flex-wrap items-center gap-2">
              <span>📞 WhatsApp:</span>
              <span className="font-mono-numbers">
                {headOffice.whatsappNumbers || '01961-462408, 01405-510511'}
              </span>
            </div>

            <a
              href={
                headOffice.facebookPageUrl ||
                'https://www.facebook.com/search/top?q=Toto%20Company%20Tour%20%26%20Travels%20-TCTT'
              }
              target="_blank"
              rel="noopener noreferrer"
              className="p-2.5 rounded-xl bg-sky-50/90 hover:bg-sky-100 border border-sky-200 text-xs font-bold text-sky-950 flex flex-wrap items-center gap-2 transition-colors"
            >
              <span
                className="w-4 h-4 rounded-sm bg-[#1877F2] text-white inline-flex items-center justify-center shrink-0"
                aria-hidden="true"
              >
                <svg className="w-2.5 h-2.5 fill-current" viewBox="0 0 24 24">
                  <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
                </svg>
              </span>
              <span>Facebook Page:</span>
              <span className="text-blue-700 underline decoration-blue-400/50 underline-offset-2">
                {headOffice.facebookPageName || 'Toto Company Tour & Travels -TCTT'}
              </span>
            </a>

            <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
              <a
                href={`mailto:${headOffice.email}`}
                className="inline-flex items-center gap-1.5 font-semibold hover:text-blue-700"
              >
                <Mail className="w-3.5 h-3.5 text-indigo-600" />
                {headOffice.email}
              </a>
              <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {isBn ? 'সরাসরি অফিসে এসে বুকিং সুবিধা' : 'Walk-in office booking open'}
              </span>
            </div>
          </div>
        </div>

        {/* Head Office Modal Footer */}
        <div className="px-5 py-3 bg-white border-t border-slate-200 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{isBn ? 'ব্যাক' : 'Back'}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>{isBn ? 'বন্ধ করুন' : 'Close'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
