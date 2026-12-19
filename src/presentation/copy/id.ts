import type {
  DrinkSizeId,
  MenuCategory,
  MilkId,
  PickupMethod,
  PickupTimeSlot,
  SweetnessId,
  TemperatureId,
} from '@/domain/types';

export const CATEGORY_LABELS: Readonly<Record<MenuCategory | 'all', string>> = {
  all: 'Semua Menu',
  espresso: 'Espresso',
  manual_brew: 'Manual Brew',
  non_coffee: 'Non-Kopi',
  coffee_beans: 'Biji Kopi',
  pastry: 'Pastri',
};

export const SIZE_LABELS: Readonly<Record<DrinkSizeId, string>> = {
  regular: 'Reguler',
  large: 'Besar',
};

export const TEMPERATURE_LABELS: Readonly<Record<TemperatureId, string>> = {
  hot: 'Panas',
  iced: 'Es',
};

export const MILK_LABELS: Readonly<Record<MilkId, string>> = {
  full_cream: 'Full Cream',
  oat: 'Oat Milk',
  almond: 'Almond Milk',
};

export const SWEETNESS_LABELS: Readonly<Record<SweetnessId, string>> = {
  normal: 'Normal',
  less_sweet: 'Sedikit Gula',
  no_sugar: 'Tanpa Gula',
};

export const PICKUP_METHOD_LABELS: Readonly<Record<PickupMethod, string>> = {
  counter: 'Ambil di Kasir',
  dine_in: 'Makan di Tempat',
};

export function formatPickupSlotLabel(slot: PickupTimeSlot): string {
  if (slot === 'asap') {
    return 'Segera · 10–15 menit';
  }
  return `Pukul ${slot} WIB`;
}

export const COPY_ID = {
  brand: {
    name: 'RuangSeduh',
    subtitle: 'Kedai Kopi Spesialti & Sangrai',
    operatingHours: 'Buka Setiap Hari · 07:00–21:00 WIB',
    locationLine: 'Jl. Kemang Utara No. 18, Jakarta Selatan',
  },
  navigation: {
    skipToMain: 'Langsung ke konten utama',
    menuTab: 'Katalog Menu',
    brewTab: 'Kalkulator Seduh',
    historyTab: 'Riwayat Pesanan',
    cartButton: 'Keranjang',
  },
  hero: {
    eyebrow: 'SANGRAI KECIL · PANEN NUSANTARA',
    heading: 'Seduhan spesialti dari kebun pilihan, diracik sesuai takaran Anda.',
    description:
      'Pesan kopi seduh manual, espresso harian, dan pastri panggang pagi untuk diambil langsung di bar kami—atau hitung rasio seduhan rumah Anda secara presisi.',
    primaryCta: 'Jelajahi Menu',
    secondaryCta: 'Buka Kalkulator Rasio',
  },
  menu: {
    sectionTitle: 'Katalog Menu Spesialti',
    sectionSubtitle: 'Harga dalam Rupiah (IDR), belum termasuk PPN 11% saat penyelesaian pesanan.',
    searchLabel: 'Cari menu atau catatan rasa',
    searchPlaceholder: 'Cari menu atau rasa (mis. cokelat, floral, karamel)...',
    sortLabel: 'Urutkan menu',
    sortOptions: {
      featured: 'Pilihan Roastery',
      price_asc: 'Harga Terendah',
      price_desc: 'Harga Tertinggi',
      name_asc: 'Nama A–Z',
    },
    attributeFilters: {
      oatMilk: 'Oat Milk Tersedia',
      singleOrigin: 'Single Origin',
      caffeineFree: 'Non-Kafein',
    },
    resetFilters: 'Atur Ulang Filter',
    customizeButton: 'Atur & Tambah',
    quickAddButton: 'Tambah ke Keranjang',
    emptyTitle: 'Menu tidak ditemukan',
    emptyDescription:
      'Tidak ada sajian yang cocok dengan kata kunci atau filter aktif saat ini. Coba ubah pencarian Anda.',
    errorTitle: 'Gagal memuat katalog menu',
    retryButton: 'Muat Ulang Katalog',
    loadingLabel: 'Memuat katalog menu RuangSeduh...',
  },
  customizer: {
    titlePrefix: 'Atur Minuman',
    sizeLegend: 'Ukuran Gelas',
    temperatureLegend: 'Suhu Penyajian',
    milkLegend: 'Jenis Susu',
    milkIncludedLabel: 'Sudah termasuk',
    sweetnessLegend: 'Tingkat Kemanisan',
    addonLegend: 'Tambahan',
    extraShotLabel: 'Extra Espresso Shot',
    noteLabel: 'Catatan Barista (opsional)',
    notePlaceholder: 'Contoh: es sedikit, tanpa sedotan, atau suhu hangat',
    noteHint: 'Maksimal 80 karakter.',
    unitPriceLabel: 'Harga Satuan',
    quantityLabel: 'Jumlah',
    addToCartButton: 'Tambahkan ke Keranjang',
    cancelButton: 'Batal',
  },
  cart: {
    title: 'Keranjang Pesanan',
    closeLabel: 'Tutup keranjang',
    emptyTitle: 'Keranjang masih kosong',
    emptyDescription:
      'Pilih kopi, biji sangrai, atau pastri dari katalog untuk mulai menyusun pesanan ambil-di-kedai.',
    browseMenuCta: 'Lihat Katalog Menu',
    clearCartButton: 'Kosongkan Keranjang',
    removeItemLabel: 'Hapus item',
    promoLabel: 'Kode Promo',
    promoPlaceholder: 'Masukkan kode (SEDUHPAGI / HEMAT10K)',
    promoApplyButton: 'Terapkan',
    promoRemoveButton: 'Lepas',
    promoHint:
      'Kode aktif: SEDUHPAGI (15% maks Rp25.000, min Rp50.000) atau HEMAT10K (min Rp45.000).',
    subtotalLabel: 'Subtotal',
    discountLabel: 'Potongan Promo',
    taxLabel: 'PPN 11%',
    totalLabel: 'Total Pembayaran',
    proceedCheckoutButton: 'Lanjut ke Pengambilan',
  },
  checkout: {
    title: 'Konfirmasi Ambil-di-Kedai',
    closeLabel: 'Tutup formulir pengambilan',
    simulationNotice:
      'Simulasi pemesanan frontend: tidak ada pembayaran daring maupun pemotongan saldo nyata pada tahap ini.',
    customerNameLabel: 'Nama Pemesan',
    customerNamePlaceholder: 'Contoh: Alya Pratama',
    pickupMethodLegend: 'Metode Pengambilan',
    pickupSlotLabel: 'Waktu Pengambilan (WIB)',
    summaryHeading: 'Ringkasan Pesanan',
    submitButton: 'Buat Tiket Pengambilan',
    backButton: 'Kembali ke Keranjang',
  },
  receipt: {
    title: 'Struk Pengambilan Digital',
    closeLabel: 'Tutup struk digital',
    ticketLabel: 'Nomor Tiket',
    statusLabel: 'Status Pesanan',
    statusReceived: 'Pesanan Diterima',
    statusStepReceived: 'Diterima',
    statusStepBrewing: 'Disiapkan Barista',
    statusStepReady: 'Siap Diambil',
    customerLabel: 'Pemesan',
    methodLabel: 'Metode',
    pickupTimeLabel: 'Waktu Pengambilan',
    createdAtLabel: 'Waktu Pesan',
    simulationFootnote:
      'Struk simulasi pemesanan RuangSeduh · Tidak ada transaksi pembayaran nyata yang diproses.',
    printButton: 'Cetak Struk',
    doneButton: 'Selesai',
  },
  history: {
    sectionTitle: 'Riwayat Pesanan',
    sectionSubtitle: 'Tersimpan secara lokal di peramban Anda untuk akses struk cepat.',
    emptyTitle: 'Belum ada riwayat pesanan',
    emptyDescription:
      'Setiap tiket pengambilan yang Anda selesaikan akan tercatat rapi di halaman ini.',
    viewReceiptButton: 'Lihat Struk',
    clearHistoryButton: 'Hapus Riwayat',
  },
  brew: {
    sectionTitle: 'Kalkulator Rasio Manual Brew',
    sectionSubtitle:
      'Hitung takaran air, volume blooming 2× dosis kopi, tingkat gilingan, dan suhu seduh secara akurat.',
    methodLegend: 'Pilih Metode Seduh',
    modeLegend: 'Hitung Berdasarkan',
    modeDose: 'Dosis Kopi (gram)',
    modeWater: 'Target Air (ml)',
    doseLabel: 'Dosis Kopi (g)',
    waterLabel: 'Target Volume Air (ml)',
    ratioLabel: 'Rasio Seduh (Kopi : Air)',
    resetButton: 'Kembalikan Takaran Bawaan',
    resultHeading: 'Resep Seduhan Terhitung',
    coffeeResultLabel: 'Dosis Kopi',
    waterResultLabel: 'Total Air Seduh',
    bloomResultLabel: 'Air Blooming (2×)',
    remainingPourLabel: 'Sisa Tuangan',
    grindResultLabel: 'Ukuran Gilingan',
    tempResultLabel: 'Suhu Air',
    timeResultLabel: 'Estimasi Waktu',
    guidanceHeading: 'Panduan Tuangan Barista',
  },
  errorBoundary: {
    title: 'Terjadi Gangguan Tak Terduga',
    description:
      'Halaman mengalami kendala saat dirender. Data keranjang Anda tetap aman tersimpan secara lokal.',
    retryButton: 'Muat Ulang Tampilan',
  },
} as const;
