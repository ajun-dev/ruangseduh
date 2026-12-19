import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { JSX } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Badge } from '@/presentation/components/ui/Badge';
import { Button } from '@/presentation/components/ui/Button';
import { Dialog } from '@/presentation/components/ui/Dialog';
import { Drawer } from '@/presentation/components/ui/Drawer';
import { ErrorBoundary } from '@/presentation/components/ui/ErrorBoundary';
import { Input } from '@/presentation/components/ui/Input';

function ThrowingComponent(): JSX.Element {
  throw new Error('Simulated render crash');
}

describe('accessible UI primitives', () => {
  it('renders native Button, Badge, and labeled Input with accessible error association', () => {
    render(
      <div>
        <Button variant="primary">Simpan</Button>
        <Badge tone="accent">Single Origin</Badge>
        <Input label="Nama Pemesan" error="Nama pemesan minimal 2 karakter." />
      </div>,
    );

    const button = screen.getByRole('button', { name: 'Simpan' });
    expect(button).toHaveAttribute('type', 'button');

    const input = screen.getByLabelText('Nama Pemesan');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Nama pemesan minimal 2 karakter.');
    expect(screen.getByText('Single Origin')).toBeInTheDocument();
  });

  it('opens and closes native Dialog and Drawer primitives via accessible close button', async () => {
    const user = userEvent.setup();
    const onDialogClose = vi.fn();
    const onDrawerClose = vi.fn();

    render(
      <div>
        <Dialog open title="Atur Minuman" closeLabel="Tutup modal" onClose={onDialogClose}>
          <p>Isi kustomisasi</p>
        </Dialog>
        <Drawer open title="Keranjang Pesanan" closeLabel="Tutup keranjang" onClose={onDrawerClose}>
          <p>Daftar pesanan</p>
        </Drawer>
      </div>,
    );

    expect(screen.getByText('Atur Minuman')).toBeInTheDocument();
    expect(screen.getByText('Keranjang Pesanan')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Tutup modal' }));
    expect(onDialogClose).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Tutup keranjang' }));
    expect(onDrawerClose).toHaveBeenCalledTimes(1);
  });

  it('catches render errors cleanly in ErrorBoundary with Bahasa Indonesia recovery UI', () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    render(
      <ErrorBoundary>
        <ThrowingComponent />
      </ErrorBoundary>,
    );

    expect(screen.getByText('Terjadi Gangguan Tak Terduga')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Muat Ulang Tampilan' })).toBeInTheDocument();

    consoleErrorSpy.mockRestore();
  });
});
