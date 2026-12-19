import { useCallback, useEffect, useMemo, useState, type JSX } from 'react';
import { useCart } from '@/application/useCart';
import { useMenuCatalog } from '@/application/useMenuCatalog';
import { useOrderHistory } from '@/application/useOrderHistory';
import type { CartRepository, MenuCatalogProvider, OrderHistoryRepository } from '@/domain/ports';
import { createPickupOrder } from '@/domain/ticket';
import type { CheckoutInput, DrinkCustomization, MenuItem, PickupOrder } from '@/domain/types';
import { LocalStorageCartRepository } from '@/infrastructure/cartRepository';
import { HttpMenuCatalogProvider } from '@/infrastructure/httpMenuCatalogProvider';
import { LocalStorageOrderHistoryRepository } from '@/infrastructure/orderHistoryRepository';
import { Toast } from '@/presentation/components/ui/Toast';
import { BrewCalculatorSection } from '@/presentation/features/brew/BrewCalculatorSection';
import { CartDrawer } from '@/presentation/features/cart/CartDrawer';
import { CheckoutDialog } from '@/presentation/features/checkout/CheckoutDialog';
import { OrderHistorySection } from '@/presentation/features/checkout/OrderHistorySection';
import { ReceiptDialog } from '@/presentation/features/checkout/ReceiptDialog';
import { DrinkCustomizerDialog } from '@/presentation/features/customizer/DrinkCustomizerDialog';
import { RoasteryFooter } from '@/presentation/features/layout/RoasteryFooter';
import { RoasteryHeader, type ActiveTab } from '@/presentation/features/layout/RoasteryHeader';
import { RoasteryHero } from '@/presentation/features/layout/RoasteryHero';
import { MenuSection } from '@/presentation/features/menu/MenuSection';

export interface AppProps {
  readonly catalogProvider?: MenuCatalogProvider;
  readonly cartRepository?: CartRepository;
  readonly orderHistoryRepository?: OrderHistoryRepository;
}

export function App({
  catalogProvider,
  cartRepository,
  orderHistoryRepository,
}: AppProps = {}): JSX.Element {
  const resolvedCatalogProvider = useMemo(
    () => catalogProvider ?? new HttpMenuCatalogProvider(),
    [catalogProvider],
  );
  const resolvedCartRepository = useMemo(
    () => cartRepository ?? new LocalStorageCartRepository(),
    [cartRepository],
  );
  const resolvedOrderHistoryRepository = useMemo(
    () => orderHistoryRepository ?? new LocalStorageOrderHistoryRepository(),
    [orderHistoryRepository],
  );

  const [activeTab, setActiveTab] = useState<ActiveTab>('menu');
  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState<boolean>(false);
  const [activeReceipt, setActiveReceipt] = useState<PickupOrder | null>(null);
  const [toastMessage, setToastMessage] = useState<string>('');

  const { catalog, status, noticeMessage, reload } = useMenuCatalog(resolvedCatalogProvider);
  const cart = useCart(resolvedCartRepository, catalog?.taxRatePercent);
  const history = useOrderHistory(resolvedOrderHistoryRepository);

  useEffect(() => {
    if (cart.liveAnnouncement.length === 0) {
      return;
    }
    setToastMessage(cart.liveAnnouncement);
    const timerId = globalThis.setTimeout(() => {
      setToastMessage('');
    }, 3200);
    return () => {
      globalThis.clearTimeout(timerId);
    };
  }, [cart.liveAnnouncement]);

  const handleSelectMenuItem = useCallback(
    (item: MenuItem) => {
      if (item.customization.isCustomizable) {
        setCustomizingItem(item);
        return;
      }
      cart.addItem(item, null, 1);
    },
    [cart],
  );

  const handleConfirmCustomization = useCallback(
    (item: MenuItem, customization: DrinkCustomization, quantity: number) => {
      cart.addItem(item, customization, quantity);
    },
    [cart],
  );

  const handleProceedCheckout = useCallback(() => {
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  }, []);

  const handleBackToCart = useCallback(() => {
    setIsCheckoutOpen(false);
    setIsCartOpen(true);
  }, []);

  const handleSubmitOrder = useCallback(
    (input: CheckoutInput) => {
      const createdOrder = createPickupOrder({
        input,
        items: cart.items,
        appliedPromoCode: cart.totals.discountIdr > 0 ? cart.appliedPromoCode : null,
        totals: cart.totals,
        createdAtIso: new Date().toISOString(),
        sequenceSeed: history.orders.length + 1,
      });

      history.recordOrder(createdOrder);
      cart.clearCart();
      setIsCheckoutOpen(false);
      setActiveReceipt(createdOrder);
      setToastMessage(`Tiket pengambilan ${createdOrder.ticketNumber} berhasil dibuat.`);
    },
    [cart, history],
  );

  const handleExploreMenu = useCallback(() => {
    setActiveTab('menu');
    const menuSection = document.getElementById('katalog-menu');
    menuSection?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <RoasteryHeader
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        cartItemCount={cart.itemCount}
        cartSubtotalIdr={cart.totals.subtotalIdr}
        orderHistoryCount={history.orders.length}
        onOpenCart={() => {
          setIsCartOpen(true);
        }}
      />

      <main id="main-content" className="flex-1">
        {activeTab === 'menu' ? (
          <>
            <RoasteryHero
              onExploreMenu={handleExploreMenu}
              onOpenBrewCalculator={() => {
                setActiveTab('brew');
              }}
            />
            <MenuSection
              catalog={catalog}
              status={status}
              noticeMessage={noticeMessage}
              onReload={reload}
              onSelectItem={handleSelectMenuItem}
            />
          </>
        ) : null}

        {activeTab === 'brew' ? <BrewCalculatorSection /> : null}

        {activeTab === 'history' ? (
          <OrderHistorySection
            orders={history.orders}
            onViewReceipt={(order) => {
              setActiveReceipt(order);
            }}
            onClearHistory={history.clearHistory}
            onBrowseMenu={() => {
              setActiveTab('menu');
            }}
          />
        ) : null}
      </main>

      <RoasteryFooter />

      <DrinkCustomizerDialog
        item={customizingItem}
        onClose={() => {
          setCustomizingItem(null);
        }}
        onConfirm={handleConfirmCustomization}
      />

      <CartDrawer
        open={isCartOpen}
        items={cart.items}
        appliedPromoCode={cart.appliedPromoCode}
        promoFeedback={cart.promoFeedback}
        totals={cart.totals}
        onClose={() => {
          setIsCartOpen(false);
        }}
        onUpdateQuantity={cart.updateQuantity}
        onRemoveItem={cart.removeItem}
        onClearCart={cart.clearCart}
        onApplyPromo={cart.applyPromoCode}
        onRemovePromo={cart.removePromoCode}
        onProceedCheckout={handleProceedCheckout}
      />

      <CheckoutDialog
        open={isCheckoutOpen}
        items={cart.items}
        totals={cart.totals}
        appliedPromoCode={cart.totals.discountIdr > 0 ? cart.appliedPromoCode : null}
        onClose={() => {
          setIsCheckoutOpen(false);
        }}
        onBackToCart={handleBackToCart}
        onSubmitOrder={handleSubmitOrder}
      />

      <ReceiptDialog
        order={activeReceipt}
        onClose={() => {
          setActiveReceipt(null);
        }}
      />

      <Toast message={toastMessage} />
    </div>
  );
}
