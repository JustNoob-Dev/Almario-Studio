import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

export type NavTab =
  | 'dashboard'
  | 'imageStudio'
  | 'studio'
  | 'storyboard'
  | 'imageGallery'
  | 'gallery'
  | 'vault';

export const NAV_TAB_LABELS: Record<NavTab, string> = {
  dashboard: 'Home',
  imageStudio: 'Image Builder',
  studio: 'Video Builder',
  storyboard: 'Storyboard',
  imageGallery: 'Image Inspiration',
  gallery: 'Video Inspiration',
  vault: 'Prompt Vault'
};

interface NavigationDrawerProps {
  open: boolean;
  activeTab: NavTab;
  vaultCount: number;
  onSelect: (tab: NavTab) => void;
  onClose: () => void;
  triggerRef: React.RefObject<HTMLButtonElement>;
}

const MAIN_ITEMS: Array<{ id: NavTab; label: string }> = [
  { id: 'dashboard', label: 'Home' },
  { id: 'imageStudio', label: 'Image Builder' },
  { id: 'studio', label: 'Video Builder' },
  { id: 'storyboard', label: 'Storyboard' }
];

const LIBRARY_ITEMS: Array<{ id: NavTab; label: string }> = [
  { id: 'imageGallery', label: 'Image Inspiration' },
  { id: 'gallery', label: 'Video Inspiration' },
  { id: 'vault', label: 'Prompt Vault' }
];

export const NavigationDrawer: React.FC<NavigationDrawerProps> = ({
  open,
  activeTab,
  vaultCount,
  onSelect,
  onClose,
  triggerRef
}) => {
  const drawerRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (open) {
      wasOpenRef.current = true;
      closeButtonRef.current?.focus();

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          onClose();
          return;
        }
        if (event.key === 'Tab' && drawerRef.current) {
          const focusable = drawerRef.current.querySelectorAll<HTMLElement>(
            'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'
          );
          if (!focusable.length) return;
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        }
      };

      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      triggerRef.current?.focus();
    }
  }, [open, onClose, triggerRef]);

  return (
    <>
      <div
        className={`nav-drawer-backdrop ${open ? 'open' : ''}`}
        aria-hidden={!open}
        onClick={onClose}
      />
      <aside
        id="studio-drawer"
        ref={drawerRef}
        className={`nav-drawer ${open ? 'open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Workspace navigation"
        aria-hidden={!open}
      >
        <div className="nav-drawer-header">
          <div className="nav-drawer-brand">
            <img src="/almario-mark.png" alt="" width={24} height={24} className="nav-drawer-logo" />
            <span className="font-display">Almario Studio</span>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            className="icon-btn"
            aria-label="Close navigation menu"
            tabIndex={open ? 0 : -1}
            onClick={onClose}
          >
            <X size={16} />
          </button>
        </div>

        <nav className="nav-drawer-body" aria-label="Primary navigation">
          <div className="nav-section">
            <span className="nav-section-label">Main</span>
            {MAIN_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`nav-item ${isActive ? 'active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                  tabIndex={open ? 0 : -1}
                  onClick={() => onSelect(item.id)}
                >
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="nav-section">
            <span className="nav-section-label">Library</span>
            {LIBRARY_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`nav-item ${isActive ? 'active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                  tabIndex={open ? 0 : -1}
                  onClick={() => onSelect(item.id)}
                >
                  <span>{item.label}</span>
                  {item.id === 'vault' && (
                    <span className="nav-item-count font-mono">{vaultCount}</span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        <div className="nav-drawer-footer">
          <span>Prompt-building workspace</span>
        </div>
      </aside>
    </>
  );
};
