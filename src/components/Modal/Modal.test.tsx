import React from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, fireEvent, act, cleanup } from '@testing-library/react';
import { ModalProvider, useModal, IOpenModalProps, IModalResult } from './index';

afterEach(cleanup);

function setup() {
  let openModal!: (p: IOpenModalProps) => Promise<IModalResult>;
  function Grab() {
    openModal = useModal().openModal;
    return null;
  }
  render(
    <ModalProvider>
      <Grab />
    </ModalProvider>,
  );
  return (props: IOpenModalProps) => {
    let p!: Promise<IModalResult>;
    act(() => {
      p = openModal(props);
    });
    return p;
  };
}

describe('openModal', () => {
  it('renders the default modal without Tailwind and resolves on confirm', async () => {
    const open = setup();
    const result = open({ header: 'Title', body: 'Hello', onCancel: () => {} });

    const dialog = screen.getByRole('dialog', { name: 'Title' });
    expect(dialog.getAttribute('style')).toContain('background');
    expect(screen.getByText('Hello')).toBeTruthy();

    fireEvent.click(screen.getByText('확인'));
    await expect(result).resolves.toEqual({ isConfirm: true, data: undefined });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('passes data back from a custom Modal', async () => {
    const open = setup();
    const result = open({
      Modal: ({ onClose }) => <button onClick={() => onClose('bye')}>custom</button>,
    });
    fireEvent.click(screen.getByText('custom'));
    await expect(result).resolves.toEqual({ isConfirm: false, data: 'bye' });
  });

  it('gives each modal opened in the same tick its own id', async () => {
    const open = setup();
    const a = open({ body: 'A', confirmText: 'okA' });
    const b = open({ body: 'B', confirmText: 'okB' });
    expect(screen.getAllByRole('dialog')).toHaveLength(2);

    fireEvent.click(screen.getByText('okA'));
    await expect(a).resolves.toMatchObject({ isConfirm: true });
    expect(screen.getByText('B')).toBeTruthy();

    fireEvent.click(screen.getByText('okB'));
    await expect(b).resolves.toMatchObject({ isConfirm: true });
  });

  it('closes on overlay click only when overlayClose is set', async () => {
    const open = setup();
    open({ body: 'stay' });
    fireEvent.click(document.querySelector('.watery-ui-modal-wrapper')!);
    expect(screen.getByText('stay')).toBeTruthy();

    const result = open({ body: 'go', overlayClose: true });
    const wrappers = document.querySelectorAll('.watery-ui-modal-wrapper');
    fireEvent.click(wrappers[wrappers.length - 1]);
    await expect(result).resolves.toMatchObject({ isConfirm: false });
  });

  it('closes the top modal on Escape when escClose is set', async () => {
    const open = setup();
    open({ body: 'bottom', escClose: true });
    const top = open({ body: 'top', escClose: true });
    fireEvent.keyDown(document, { key: 'Escape' });
    await expect(top).resolves.toMatchObject({ isConfirm: false });
    expect(screen.getByText('bottom')).toBeTruthy();
  });

  it('runs onOk / onCancel once even if clicked twice', async () => {
    const open = setup();
    let ok = 0;
    open({ body: 'x', onOk: () => ok++ });
    const btn = screen.getByText('확인');
    fireEvent.click(btn);
    fireEvent.click(btn);
    expect(ok).toBe(1);
  });

  it('accepts non-element bodies such as numbers', () => {
    const open = setup();
    open({ body: 42 });
    expect(screen.getByText('42')).toBeTruthy();
  });
});
