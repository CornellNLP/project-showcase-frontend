import React, {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useSyncExternalStore,
} from 'react';
import { X } from 'lucide-react';
import { Button } from './button';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showCloseButton?: boolean;
  closeOnOverlayClick?: boolean;
  zIndex?: number;
}

// Track open modals so only the topmost one renders the dark overlay. Nested
// modals (e.g. offering -> new semester) otherwise dim and blur twice.
let modalStack: string[] = [];
const modalStackListeners = new Set<() => void>();

const subscribeModalStack = (listener: () => void) => {
  modalStackListeners.add(listener);
  return () => {
    modalStackListeners.delete(listener);
  };
};

const getModalStackSnapshot = () => modalStack;

const notifyModalStack = () => {
  modalStackListeners.forEach((listener) => listener());
};

// Nested modals must not unlock body scroll when the inner modal closes.
let bodyLockCount = 0;

const lockBodyScroll = () => {
  if (bodyLockCount === 0) {
    document.body.style.overflow = 'hidden';
  }
  bodyLockCount += 1;
};

const unlockBodyScroll = () => {
  bodyLockCount = Math.max(0, bodyLockCount - 1);
  if (bodyLockCount === 0) {
    document.body.style.overflow = '';
  }
};

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  size = 'md',
  showCloseButton = true,
  closeOnOverlayClick = true,
  zIndex = 50,
}) => {
  const titleId = useId();
  const modalId = useId();
  const modalRef = useRef<HTMLDivElement>(null);
  const stack = useSyncExternalStore(
    subscribeModalStack,
    getModalStackSnapshot,
    getModalStackSnapshot
  );
  const isTopModal = stack[stack.length - 1] === modalId;

  useLayoutEffect(() => {
    if (!isOpen) return;

    modalStack = [...modalStack, modalId];
    notifyModalStack();

    return () => {
      modalStack = modalStack.filter((id) => id !== modalId);
      notifyModalStack();
    };
  }, [isOpen, modalId]);

  useEffect(() => {
    if (!isOpen) return;

    lockBodyScroll();
    return () => unlockBodyScroll();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !isTopModal) return;

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, isTopModal, onClose]);

  useEffect(() => {
    if (isOpen && isTopModal) {
      modalRef.current?.focus();
    }
  }, [isOpen, isTopModal]);

  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget && closeOnOverlayClick) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 flex items-center justify-center"
      style={{ zIndex }}
    >
      {/* Only the topmost modal dims the page once. */}
      {isTopModal && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm"
          onClick={handleOverlayClick}
          style={{ zIndex: zIndex - 1 }}
        />
      )}

      {/* Modal */}
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`relative mx-4 max-h-[90vh] w-full overflow-hidden rounded-lg border bg-card text-card-foreground shadow-xl outline-none ${sizeClasses[size]}`}
        style={{ zIndex }}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b px-6 py-4">
          <h2 id={titleId} className="text-lg font-semibold text-foreground">
            {title}
          </h2>
          {showCloseButton && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="h-8 w-8 p-0"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>

        {/* Content */}
        <div className="max-h-[calc(90vh-80px)] overflow-y-auto p-6">
          {children}
        </div>
      </div>
    </div>
  );
};

// Modal Footer component for consistent button placement
interface ModalFooterProps {
  children: React.ReactNode;
  className?: string;
}

export const ModalFooter: React.FC<ModalFooterProps> = ({
  children,
  className = '',
}) => {
  return (
    <div
      className={`flex items-center justify-end gap-3 border-t px-6 py-4 ${className}`}
    >
      {children}
    </div>
  );
};

export default Modal;
