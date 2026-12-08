import React, { useState, useCallback, useEffect, createContext } from 'react';
import ReactDOM from 'react-dom';

export interface IModalControls {
  onConfirm: (data?: any) => void;
  onClose: (data?: any) => void;
}

export interface IModalResult<T = any> {
  isConfirm: boolean;
  data: T | undefined;
}

export interface IOpenModalProps {
  /** Your own modal component. It receives `onConfirm` and `onClose`. */
  Modal?: React.ComponentType<IModalControls>;
  header?: React.ReactNode;
  body?: React.ReactNode;
  /** Close when the overlay is clicked. Default: `false`. */
  overlayClose?: boolean;
  /** Close when the Escape key is pressed. Default: `false`. */
  escClose?: boolean;
  closeButton?: boolean;
  overlayStyle?: React.CSSProperties;
  /** Label of the confirm button in the default modal. Default: `확인`. */
  confirmText?: React.ReactNode;
  /** Label of the cancel button in the default modal. Default: `취소`. */
  cancelText?: React.ReactNode;
  onOk?: () => void;
  onCancel?: () => void;
}

export interface IModalContextValue {
  openModal: (props: IOpenModalProps) => Promise<IModalResult>;
}

type TModalState = IOpenModalProps & IModalControls & { id: string };

export const ModalContext = createContext<IModalContextValue>({
  openModal: () =>
    Promise.reject(new Error('watery-ui: wrap your app in <ModalProvider>.')),
});

let modalSeq = 0;

const styles: { [key: string]: React.CSSProperties } = {
  overlay: {
    position: 'fixed',
    inset: 0,
    display: 'grid',
    placeItems: 'center',
    zIndex: 1001,
    backgroundColor: 'rgba(255, 255, 255, 0.75)',
  },
  box: {
    position: 'relative',
    minWidth: '280px',
    maxWidth: 'calc(100vw - 32px)',
    background: '#fff',
    borderRadius: '8px',
    border: '1px solid #6b7280',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06)',
  },
  closeButton: {
    position: 'absolute',
    top: '4px',
    right: '4px',
    padding: '8px',
    border: 0,
    borderRadius: '9999px',
    background: 'transparent',
    cursor: 'pointer',
  },
  header: {
    display: 'grid',
    placeItems: 'center',
    minHeight: '64px',
    padding: '0 64px',
    borderBottom: '1px solid #6b7280',
  },
  title: { margin: 0, color: '#374151', fontSize: '1.25rem', fontWeight: 500 },
  body: { padding: '32px 64px', fontSize: '1.125rem' },
  footer: { display: 'flex', gap: '4px', padding: '8px' },
  confirm: {
    flexGrow: 1,
    padding: '8px',
    border: 0,
    borderRadius: '6px',
    background: '#374151',
    color: '#fff',
    fontSize: '1.125rem',
    cursor: 'pointer',
  },
  cancel: {
    flexGrow: 1,
    padding: '8px',
    border: 0,
    borderRadius: '6px',
    background: 'transparent',
    color: '#374151',
    cursor: 'pointer',
  },
};

export function ModalProvider({ children }: { children: React.ReactNode }) {
  const [modals, setModals] = useState<TModalState[]>([]);

  const closeModal = useCallback((id: string) => {
    setModals((modalState) => modalState.filter((d) => d.id !== id));
  }, []);

  const openModal = useCallback(
    (props: IOpenModalProps): Promise<IModalResult> => {
      return new Promise((resolve) => {
        const id = `watery-ui-modal-${++modalSeq}`;
        let settled = false;

        const settle = (isConfirm: boolean, data: any) => {
          if (settled) return;
          settled = true;
          if (isConfirm) props.onOk?.();
          else props.onCancel?.();
          closeModal(id);
          resolve({ isConfirm, data });
        };

        const modal: TModalState = {
          overlayClose: false,
          escClose: false,
          closeButton: false,
          ...props,
          id,
          onConfirm: (data) => settle(true, data),
          onClose: (data) => settle(false, data),
        };

        setModals((prevState) => [...prevState, modal]);
      });
    },
    [closeModal],
  );

  // Escape closes only the top-most modal.
  const topModal = modals[modals.length - 1];
  useEffect(() => {
    if (!topModal || !topModal.escClose) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') topModal.onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [topModal]);

  return (
    <ModalContext.Provider value={{ openModal }}>
      {modals.map((modal) => (
        <ModalPortal key={modal.id}>
          <ModalView {...modal} />
        </ModalPortal>
      ))}
      {children}
    </ModalContext.Provider>
  );
}

function ModalView({
  id,
  Modal,
  header,
  body,
  overlayClose,
  closeButton,
  overlayStyle,
  confirmText = '확인',
  cancelText = '취소',
  onCancel,
  onConfirm,
  onClose,
}: TModalState) {
  const titleId = `${id}-title`;

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (overlayClose && e.target === e.currentTarget) onClose();
  };

  return (
    <div
      className="watery-ui-modal-wrapper"
      style={{ ...styles.overlay, ...overlayStyle }}
      onClick={handleBackdropClick}
    >
      {Modal ? (
        <Modal onConfirm={onConfirm} onClose={onClose} />
      ) : (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={header ? titleId : undefined}
          className="watery-ui-modal"
          style={styles.box}
        >
          {closeButton && (
            <button
              type="button"
              aria-label="Close"
              style={styles.closeButton}
              onClick={() => onClose()}
            >
              X
            </button>
          )}

          {header && (
            <div style={styles.header}>
              <h2 id={titleId} style={styles.title}>
                {header}
              </h2>
            </div>
          )}

          <div style={styles.body}>
            {React.isValidElement(body)
              ? React.cloneElement(body as React.ReactElement<any>, { onConfirm, onClose })
              : body}
          </div>

          <div style={styles.footer}>
            <button type="button" style={styles.confirm} onClick={() => onConfirm()}>
              {confirmText}
            </button>
            {(closeButton || onCancel) && (
              <button type="button" style={styles.cancel} onClick={() => onClose()}>
                {cancelText}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function ModalPortal({ children }: { children: React.ReactNode }) {
  const [container, setContainer] = useState<HTMLElement | null>(null);

  useEffect(() => {
    let root = document.getElementById('modal-root');
    if (!root) {
      root = document.createElement('div');
      root.id = 'modal-root';
      document.body.insertBefore(root, document.body.firstChild);
    }
    setContainer(root);
  }, []);

  return container ? ReactDOM.createPortal(children, container) : null;
}
