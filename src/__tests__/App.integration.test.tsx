import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from '@/App';
import { InMemoryCartRepository } from '@/infrastructure/cartRepository';
import { InMemoryMenuCatalogProvider } from '@/infrastructure/httpMenuCatalogProvider';
import { InMemoryOrderHistoryRepository } from '@/infrastructure/orderHistoryRepository';

function renderRuangSeduh(): void {
  render(
    <App
      catalogProvider={new InMemoryMenuCatalogProvider()}
      cartRepository={new InMemoryCartRepository()}
      orderHistoryRepository={new InMemoryOrderHistoryRepository()}
    />,
  );
}

describe('RuangSeduh end-to-end user workflows', () => {
  it('completes customize drink -> cart deduplication -> apply promo -> checkout receipt -> order history', async () => {
    const user = userEvent.setup();
    renderRuangSeduh();

    // Wait for menu catalog to load
    await waitFor(() => {
      expect(screen.getByText('Es Kopi Susu Gula Aren')).toBeInTheDocument();
    });

    // Open Drink Customizer for Es Kopi Susu Gula Aren
    const kopiSusuHeading = screen.getByRole('heading', { name: 'Es Kopi Susu Gula Aren' });
    const kopiSusuCard = kopiSusuHeading.closest('article');
    expect(kopiSusuCard).not.toBeNull();
    if (kopiSusuCard === null) {
      return;
    }

    await user.click(within(kopiSusuCard).getByRole('button', { name: 'Atur & Tambah' }));

    // Customize: Besar (+Rp6.000), Oat Milk (+Rp8.000), Sedikit Gula, Extra Shot (+Rp7.000), note
    await user.click(screen.getByLabelText(/Besar/));
    await user.click(screen.getByLabelText(/Oat Milk/));
    await user.click(screen.getByLabelText(/Sedikit Gula/));
    await user.click(screen.getByLabelText(/Extra Espresso Shot/));
    await user.type(screen.getByLabelText(/Catatan Barista/), 'Es sedikit');
    await user.click(screen.getByRole('button', { name: 'Tambah jumlah gelas' }));

    // Unit price: 28.000 + 6.000 + 8.000 + 7.000 = Rp49.000 -> 2 cups = Rp98.000
    expect(screen.getByText('Rp49.000')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Tambahkan ke Keranjang/ }));

    // Add non-customizable pastry directly to cart (+Rp28.000)
    const croissantCard = screen
      .getByRole('heading', { name: 'Croissant Mentega' })
      .closest('article');
    expect(croissantCard).not.toBeNull();
    if (croissantCard === null) {
      return;
    }
    await user.click(within(croissantCard).getByRole('button', { name: 'Tambah ke Keranjang' }));

    // Open Cart Drawer
    await user.click(screen.getByRole('button', { name: /Keranjang \(3 item\)/ }));

    // Verify both lines appear and apply SEDUHPAGI (15% of Rp126.000 = Rp18.900)
    expect(
      screen.getByText(/Besar · Es · Oat Milk · Sedikit Gula · Extra Shot/),
    ).toBeInTheDocument();
    await user.type(screen.getByLabelText('Kode Promo'), 'seduhpagi');
    await user.click(screen.getByRole('button', { name: 'Terapkan' }));

    expect(screen.getAllByText(/Kode SEDUHPAGI diterapkan/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('−Rp18.900')).toBeInTheDocument();

    // Proceed to pickup checkout
    await user.click(screen.getByRole('button', { name: 'Lanjut ke Pengambilan' }));
    expect(screen.getByText(/Simulasi pemesanan frontend/)).toBeInTheDocument();

    // Validate empty/short name error in Bahasa Indonesia
    await user.type(screen.getByLabelText('Nama Pemesan'), 'A');
    await user.click(screen.getByRole('button', { name: 'Buat Tiket Pengambilan' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Nama pemesan minimal 2 karakter.');

    // Enter valid name and submit
    const nameInput = screen.getByLabelText('Nama Pemesan');
    await user.clear(nameInput);
    await user.type(nameInput, 'Alya Pratama');
    await user.click(screen.getByLabelText('Makan di Tempat'));
    await user.click(screen.getByRole('button', { name: 'Buat Tiket Pengambilan' }));

    // Digital pickup receipt renders with deterministic #RS-XXXX ticket and Pesanan Diterima status
    expect(screen.getByText('Struk Pengambilan Digital')).toBeInTheDocument();
    expect(screen.getByText(/^#RS-\d{4}$/)).toBeInTheDocument();
    expect(screen.getByText('Pesanan Diterima')).toBeInTheDocument();
    expect(screen.getByText('Alya Pratama')).toBeInTheDocument();

    // Close receipt and check Order History tab
    await user.click(screen.getByRole('button', { name: 'Selesai' }));
    await user.click(screen.getByRole('button', { name: /Riwayat Pesanan/ }));
    expect(screen.getByRole('heading', { name: 'Riwayat Pesanan' })).toBeInTheDocument();
    expect(screen.getByText(/Alya Pratama/)).toBeInTheDocument();
  });

  it('filters catalog by tasting notes and computes manual brew ratios interactively', async () => {
    const user = userEvent.setup();
    renderRuangSeduh();

    await waitFor(() => {
      expect(screen.getByText('V60 Gayo Pantan Musara')).toBeInTheDocument();
    });

    // Search by tasting note "floral" and filter by Single Origin
    await user.click(screen.getByRole('button', { name: 'Single Origin' }));
    await user.type(screen.getByLabelText('Cari menu atau catatan rasa'), 'floral');

    await waitFor(() => {
      expect(screen.queryByText('Es Kopi Susu Gula Aren')).not.toBeInTheDocument();
    });
    expect(screen.getByText('V60 Gayo Pantan Musara')).toBeInTheDocument();

    // Switch to Manual Brew Ratio Calculator
    await user.click(screen.getByRole('button', { name: 'Kalkulator Seduh' }));
    expect(
      screen.getByRole('heading', { name: 'Kalkulator Rasio Manual Brew' }),
    ).toBeInTheDocument();

    // Select French Press, switch to Target Air (ml), set 400 ml and 1:16 -> 25 g dose, 50 ml bloom
    await user.click(screen.getByLabelText(/French Press/));
    await user.click(screen.getByLabelText('Target Air (ml)'));

    const waterInput = screen.getByLabelText('Target Volume Air (ml)');
    await user.clear(waterInput);
    await user.type(waterInput, '400');
    await user.click(screen.getByLabelText('1:16'));

    expect(screen.getByText('25 g')).toBeInTheDocument();
    expect(screen.getByText('400 ml')).toBeInTheDocument();
    expect(screen.getByText('50 ml')).toBeInTheDocument();
    expect(screen.getByText('Kasar (Coarse)')).toBeInTheDocument();
  });
});
