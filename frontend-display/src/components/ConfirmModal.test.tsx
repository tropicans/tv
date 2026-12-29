import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ConfirmModal } from './ConfirmModal';

describe('ConfirmModal focus stability', () => {
  it('keeps focus on confirm button across parent re-renders with new onCancel references', () => {
    const { rerender } = render(
      <ConfirmModal
        open={true}
        title="Hapus Item"
        description="Yakin?"
        confirmLabel="Hapus"
        onCancel={() => {}}
        onConfirm={() => {}}
      />
    );

    const confirmBtn = screen.getByRole('button', { name: 'Hapus' });
    confirmBtn.focus();
    expect(document.activeElement).toBe(confirmBtn);

    // Simulate 1s useClock parent re-render passing new inline callbacks
    rerender(
      <ConfirmModal
        open={true}
        title="Hapus Item"
        description="Yakin?"
        confirmLabel="Hapus"
        onCancel={() => {}}
        onConfirm={() => {}}
      />
    );

    expect(document.activeElement).toBe(confirmBtn);

    const onCancelLatest = jest.fn();
    rerender(
      <ConfirmModal
        open={true}
        title="Hapus Item"
        description="Yakin?"
        confirmLabel="Hapus"
        onCancel={onCancelLatest}
        onConfirm={() => {}}
      />
    );

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onCancelLatest).toHaveBeenCalledTimes(1);
  });
});
