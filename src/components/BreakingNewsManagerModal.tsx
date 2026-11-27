import React, { useState, useEffect } from 'react';
import {
  X,
  Radio,
  Plus,
  Pencil,
  Trash2,
  Save,
  CheckCircle2,
  AlertTriangle,
  Eye,
  EyeOff,
  ArrowLeft,
} from 'lucide-react';
import { BreakingNewsItem, Language } from '../types/travel';

interface BreakingNewsEditorProps {
  items: BreakingNewsItem[];
  onSaveItems: (updated: BreakingNewsItem[]) => Promise<void>;
  editorName: string;
  lang: Language;
}

export const BreakingNewsEditor: React.FC<BreakingNewsEditorProps> = ({
  items,
  onSaveItems,
  editorName,
  lang,
}) => {
  const isBn = lang === 'bn';
  const [newText, setNewText] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const persistUpdate = async (nextItems: BreakingNewsItem[], successMsg: string) => {
    setIsSaving(true);
    setFeedback(null);
    try {
      await onSaveItems(nextItems);
      setFeedback({ type: 'success', text: successMsg });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : isBn ? 'সেভ করা যায়নি।' : 'Failed to save.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newText.trim();
    if (!trimmed) return;

    const created: BreakingNewsItem = {
      id: `BN-${Date.now().toString().slice(-6)}`,
      text: trimmed,
      isActive: true,
      updatedAt: new Date().toISOString(),
      updatedBy: editorName,
    };

    await persistUpdate(
      [created, ...items],
      isBn
        ? 'নতুন ব্রেকিং নিউজ ভ্রমণ সাইটে যুক্ত হয়েছে।'
        : 'Breaking news added to Traveler Site.'
    );
    setNewText('');
  };

  const handleSaveEdit = async (id: string) => {
    const trimmed = editingText.trim();
    if (!trimmed) return;

    const next = items.map((item) =>
      item.id === id
        ? {
            ...item,
            text: trimmed,
            updatedAt: new Date().toISOString(),
            updatedBy: editorName,
          }
        : item
    );

    await persistUpdate(
      next,
      isBn ? 'ব্রেকিং নিউজ সফলভাবে আপডেট করা হয়েছে।' : 'Breaking news updated.'
    );
    setEditingId(null);
    setEditingText('');
  };

  const handleToggleActive = async (id: string) => {
    const next = items.map((item) =>
      item.id === id
        ? {
            ...item,
            isActive: !item.isActive,
            updatedAt: new Date().toISOString(),
            updatedBy: editorName,
          }
        : item
    );

    await persistUpdate(
      next,
      isBn ? 'ব্রেকিং নিউজ স্ট্যাটাস পরিবর্তন হয়েছে।' : 'Breaking news status updated.'
    );
  };

  const handleDelete = async (id: string) => {
    const next = items.filter((item) => item.id !== id);
    setConfirmDeleteId(null);
    await persistUpdate(next, isBn ? 'ব্রেকিং নিউজ মুছে ফেলা হয়েছে।' : 'Breaking news deleted.');
  };

  return (
    <div className="space-y-4">
      {feedback && (
        <div
          className={`px-4 py-2.5 rounded-xl border text-xs font-bold flex items-center justify-between gap-2 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
              : 'bg-rose-50 border-rose-300 text-rose-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="cursor-pointer"
            aria-label="Dismiss"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Add Breaking News Form */}
      <form
        onSubmit={handleAdd}
        className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 shadow-2xs"
      >
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 flex items-center gap-2">
            <Radio className="w-4 h-4 text-rose-600" />
            <span>{isBn ? 'নতুন ব্রেকিং নিউজ লিখুন' : 'Add Breaking News'}</span>
          </h4>
          <span className="text-[11px] font-semibold text-slate-500">
            {isBn ? `সম্পাদক: ${editorName}` : `Editor: ${editorName}`}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
            placeholder={
              isBn
                ? 'যেমন: আগামী শুক্রবার কক্সবাজার স্পেশাল ট্যুরে বিশেষ ডিসকাউন্ট চলছে...'
                : 'Enter breaking news announcement...'
            }
            className="flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:bg-white"
          />
          <button
            type="submit"
            disabled={isSaving || !newText.trim()}
            className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 disabled:opacity-55 text-white rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>{isBn ? 'যুক্ত করুন' : 'Publish'}</span>
          </button>
        </div>
      </form>

      {/* Active & Paused Breaking News List */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between text-xs font-bold text-slate-700 px-1">
          <span>
            {isBn
              ? `সকল ব্রেকিং নিউজ (${items.length}টি)`
              : `Breaking News Items (${items.length})`}
          </span>
          <span className="text-[11px] text-slate-500">
            {isBn
              ? 'ভ্রমণ সাইটের একদম উপরে লাইভ দেখাবে'
              : 'Live at top of Traveler Site'}
          </span>
        </div>

        {items.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-500">
            {isBn
              ? 'এখনো কোনো ব্রেকিং নিউজ দেওয়া হয়নি। উপর থেকে নতুন নিউজ যুক্ত করুন।'
              : 'No breaking news yet. Add one above.'}
          </div>
        ) : (
          items.map((item) => {
            const isEditing = editingId === item.id;
            return (
              <div
                key={item.id}
                className={`bg-white rounded-2xl border p-4 space-y-2.5 shadow-2xs transition-colors ${
                  item.isActive ? 'border-slate-200' : 'border-slate-200 bg-slate-100/70 opacity-75'
                }`}
              >
                {isEditing ? (
                  <div className="space-y-2.5">
                    <textarea
                      rows={2}
                      value={editingText}
                      onChange={(e) => setEditingText(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-blue-400 rounded-xl text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(null);
                          setEditingText('');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                      >
                        {isBn ? 'বাতিল' : 'Cancel'}
                      </button>
                      <button
                        type="button"
                        disabled={isSaving || !editingText.trim()}
                        onClick={() => void handleSaveEdit(item.id)}
                        className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>{isBn ? 'সেভ করুন' : 'Save'}</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            item.isActive
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {item.isActive
                            ? isBn
                              ? 'চালু (লাইভ)'
                              : 'Active'
                            : isBn
                              ? 'বন্ধ'
                              : 'Hidden'}
                        </span>
                        {item.updatedBy && (
                          <span className="text-[10px] text-slate-500 font-medium">
                            {isBn ? `আপডেট: ${item.updatedBy}` : `By: ${item.updatedBy}`}
                          </span>
                        )}
                      </div>
                      <p className="text-xs sm:text-sm font-semibold text-slate-900 leading-relaxed">
                        {item.text}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() => void handleToggleActive(item.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                        title={item.isActive ? (isBn ? 'বন্ধ করুন' : 'Hide') : isBn ? 'চালু করুন' : 'Show'}
                      >
                        {item.isActive ? (
                          <>
                            <EyeOff className="w-3.5 h-3.5" />
                            <span>{isBn ? 'বন্ধ' : 'Hide'}</span>
                          </>
                        ) : (
                          <>
                            <Eye className="w-3.5 h-3.5 text-emerald-600" />
                            <span>{isBn ? 'চালু' : 'Show'}</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(item.id);
                          setEditingText(item.text);
                          setConfirmDeleteId(null);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-600 text-blue-700 hover:text-white border border-blue-200 text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>{isBn ? 'ইডিট' : 'Edit'}</span>
                      </button>

                      {confirmDeleteId === item.id ? (
                        <div className="inline-flex items-center gap-1 bg-rose-50 border border-rose-200 px-2 py-1 rounded-lg">
                          <button
                            type="button"
                            disabled={isSaving}
                            onClick={() => void handleDelete(item.id)}
                            className="px-2 py-0.5 bg-rose-600 text-white rounded text-[11px] font-bold cursor-pointer"
                          >
                            {isBn ? 'নিশ্চিত' : 'Yes'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-1.5 py-0.5 text-slate-600 text-[11px] font-bold cursor-pointer"
                          >
                            {isBn ? 'না' : 'No'}
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(item.id)}
                          className="p-2 rounded-lg bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 transition-colors cursor-pointer"
                          title={isBn ? 'ডিলিট' : 'Delete'}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

interface BreakingNewsManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: BreakingNewsItem[];
  onSaveItems: (updated: BreakingNewsItem[]) => Promise<void>;
  editorName: string;
  lang: Language;
}

export const BreakingNewsManagerModal: React.FC<BreakingNewsManagerModalProps> = ({
  isOpen,
  onClose,
  items,
  onSaveItems,
  editorName,
  lang,
}) => {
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
        className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-linear-to-r from-rose-700 via-red-700 to-slate-900 text-white px-4 sm:px-5 py-4 flex items-center justify-between gap-3 shrink-0">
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
            <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
              <Radio className="w-5 h-5 text-amber-300" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-black tracking-tight leading-tight truncate">
                {isBn
                  ? 'ব্রেকিং নিউজ ম্যানেজমেন্ট (এডমিন ও ইমপ্লয়ি)'
                  : 'Breaking News Manager'}
              </h2>
              <p className="text-[11px] sm:text-xs text-rose-100 truncate">
                {isBn
                  ? 'ভ্রমণ সাইটের উপরের ব্রেকিং নিউজ এখান থেকে যোগ, ইডিট ও ডিলিট করুন'
                  : 'Add, edit or toggle breaking news displayed on Traveler Site'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-white/15 hover:bg-rose-600 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label={isBn ? 'বন্ধ করুন' : 'Close modal'}
            title={isBn ? 'বন্ধ করুন' : 'Close'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 bg-slate-50">
          <BreakingNewsEditor
            items={items}
            onSaveItems={onSaveItems}
            editorName={editorName}
            lang={lang}
          />
        </div>

        {/* Modal Footer */}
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
