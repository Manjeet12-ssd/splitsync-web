import { useEffect } from 'react';
import { useAppStore } from '../store/useAppStore';

interface ShortcutHandlers {
  onUndo: () => void;
  onRedo: () => void;
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  return tag === 'input' || tag === 'textarea' || tag === 'select' || target.isContentEditable;
}

export function useKeyboardShortcuts({ onUndo, onRedo }: ShortcutHandlers) {
  const setCommandOpen = useAppStore((s) => s.setCommandOpen);
  const openCreateModal = useAppStore((s) => s.openCreateModal);
  const closeCreateModal = useAppStore((s) => s.closeCreateModal);
  const setQueueDrawerOpen = useAppStore((s) => s.setQueueDrawerOpen);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;

      if (mod && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen(!useAppStore.getState().commandOpen);
        return;
      }

      if (mod && e.key.toLowerCase() === 'z' && !isEditableElement(e.target)) {
        e.preventDefault();
        if (e.shiftKey) {
          onRedo();
        } else {
          onUndo();
        }
        return;
      }

      if (e.key === 'Escape') {
        setCommandOpen(false);
        closeCreateModal();
        setQueueDrawerOpen(false);
        return;
      }

      if (!mod && !e.altKey && e.key.toLowerCase() === 'c' && !isEditableElement(e.target)) {
        e.preventDefault();
        openCreateModal('todo');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [closeCreateModal, onRedo, onUndo, openCreateModal, setCommandOpen, setQueueDrawerOpen]);
}
