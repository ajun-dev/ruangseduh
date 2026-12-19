# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-12-19

### Added

- **Architecture, Tooling & Contracts:** React 19, TypeScript 5.x strict mode (`noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`), Vite, Tailwind CSS v4, Vitest, React Testing Library, ESLint (Airbnb + TypeScript Strict + JSX a11y Strict), Prettier, strict CSP `<meta>` baseline in `index.html`, OpenAPI 3.1.0 specification (`docs/openapi/coffee-menu.openapi.yaml`), and 14-item curated Indonesian specialty catalog (`public/api/v1/menu.json`).
- **Domain & Infrastructure Layers:** Pure integer-IDR pricing and deterministic PPN 11% rounding, canonical cart line signatures, Open/Closed promo strategy engine (`SEDUHPAGI`, `HEMAT10K`), manual brew ratio calculator (`V60`, `French Press`, `AeroPress`), deterministic `#RS-XXXX` ticket generator, Zod boundary schemas with natural Bahasa Indonesia validation messages, RFC 9457 `ProblemDetails` catalog error normalization with offline fallback, and Zod-validated `localStorage` / in-memory repositories.
- **Application Hooks & Accessible UI Primitives:** DI-backed hooks (`useMenuCatalog`, `useCart`, `useOrderHistory`, `useBrewCalculator`, `useDebouncedValue`), WCAG 2.2 AA primitives (`Button`, `Badge`, `Input`, `Dialog`, `Drawer`, `Toast`, `ErrorBoundary`), warm editorial roastery design tokens with `@media print` receipt layout, centralized Bahasa Indonesia copy dictionary, and bespoke inline SVG coffee/pastry illustrations.
- **Feature Views & End-to-End Integration Tests:** Filterable and searchable specialty menu grid, interactive Drink Customizer modal, persistent Cart Drawer with promo engine, simulated pickup checkout with printable digital receipt and local Order History, interactive Manual Brew Ratio Calculator, and comprehensive unit + React Testing Library integration tests.
