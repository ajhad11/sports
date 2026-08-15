import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { productApi } from '../../services/api';
import ProductCard from '../../components/product/ProductCard';
import ProductFilter from '../../components/product/ProductFilter';
import Pagination from '../../components/common/Pagination';
import { ProductCardSkeleton } from '../../components/common/SkeletonLoader';
import { Grid, List, Filter, X, ChevronRight, SlidersHorizontal, PackageX } from 'lucide-react';

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  // Filter & Search States from URL params
  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const brand = searchParams.get('brand') || '';
  const minPrice = searchParams.get('min_price') || 0;
  const maxPrice = searchParams.get('max_price') || 1000;
  const inStock = searchParams.get('in_stock') === 'true';
  const minRating = Number(searchParams.get('min_rating') || 0);
  const sizeParam = searchParams.get('size') || '';
  const colorParam = searchParams.get('color') || '';
  const ordering = searchParams.get('ordering') || '-created_at';
  const page = Number(searchParams.get('page') || 1);
  const isFeatured = searchParams.get('featured') === 'true';
  const isNewArrival = searchParams.get('new_arrival') === 'true';

  // Data states
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'

  // Load Categories & Brands
  useEffect(() => {
    productApi.getCategories().then((res) => setCategories(res.data || [])).catch(() => {});
    productApi.getBrands().then((res) => setBrands(res.data || [])).catch(() => {});
  }, []);

  // Fetch Products based on all active query parameters
  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      const params = {
        page,
        ordering,
      };

      if (search) params.search = search;
      if (category) params.category = category;
      if (brand) params.brand = brand;
      if (minPrice > 0) params.min_price = minPrice;
      if (maxPrice < 1000) params.max_price = maxPrice;
      if (inStock) params.in_stock = true;
      if (minRating > 0) params.min_rating = minRating;
      if (sizeParam) params.size = sizeParam;
      if (colorParam) params.color = colorParam;
      if (isFeatured) params.is_featured = true;
      if (isNewArrival) params.is_new_arrival = true;

      const res = await productApi.getProducts(params);
      
      // Support paginated or array response
      if (res.data?.results) {
        setProducts(res.data.results);
        setTotalCount(res.data.count || 0);
        setTotalPages(Math.ceil((res.data.count || 1) / 12));
      } else if (Array.isArray(res.data)) {
        setProducts(res.data);
        setTotalCount(res.data.length);
        setTotalPages(1);
      }
    } catch (err) {
      console.error('Failed to fetch products', err);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [search, category, brand, minPrice, maxPrice, inStock, minRating, sizeParam, colorParam, ordering, page, isFeatured, isNewArrival]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Helper to update search params
  const updateFilter = (key, value) => {
    const nextParams = new URLSearchParams(searchParams);
    if (value === '' || value === null || value === undefined || value === 0 || value === false) {
      nextParams.delete(key);
    } else {
      nextParams.set(key, value);
    }
    nextParams.set('page', '1'); // Reset to page 1 on filter change
    setSearchParams(nextParams);
  };

  const handleToggleSize = (size) => {
    const currentSizes = sizeParam ? sizeParam.split(',') : [];
    const updated = currentSizes.includes(size)
      ? currentSizes.filter((s) => s !== size)
      : [...currentSizes, size];
    updateFilter('size', updated.join(','));
  };

  const handleToggleColor = (color) => {
    const currentColors = colorParam ? colorParam.split(',') : [];
    const updated = currentColors.includes(color)
      ? currentColors.filter((c) => c !== color)
      : [...currentColors, color];
    updateFilter('color', updated.join(','));
  };

  const handleResetFilters = () => {
    setSearchParams({});
  };

  const currentCategoryObj = categories.find((c) => c.slug === category);

  return (
    <div className="container" style={{ padding: '2rem 1.5rem', minHeight: '80vh' }}>
      {/* Breadcrumb & Header */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: 'var(--text-subtle)' }}>
          <Link to="/" style={{ color: 'var(--text-muted)' }}>Home</Link>
          <ChevronRight size={14} />
          <span style={{ color: 'var(--text-main)', fontWeight: 600 }}>
            {currentCategoryObj ? currentCategoryObj.name : search ? `Search: "${search}"` : 'All Sports Equipment'}
          </span>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '2rem', fontWeight: 900, textTransform: 'uppercase' }}>
              {currentCategoryObj ? currentCategoryObj.name : search ? `Search results for "${search}"` : 'Sports Catalog'}
            </h1>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              Showing {totalCount} tournament-grade products
            </p>
          </div>

          {/* Controls: Mobile Filter Trigger, Ordering, View Mode */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button
              onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
              className="btn btn-secondary btn-sm show-mobile-btn"
              style={{ display: 'none', alignItems: 'center', gap: '6px' }}
            >
              <SlidersHorizontal size={16} />
              <span>Filters</span>
            </button>

            {/* Sort Dropdown */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <label style={{ fontSize: '0.85rem', color: 'var(--text-subtle)', whiteSpace: 'nowrap' }} className="hidden-mobile">
                Sort by:
              </label>
              <select
                value={ordering}
                onChange={(e) => updateFilter('ordering', e.target.value)}
                className="form-select"
                style={{ padding: '6px 12px', fontSize: '0.85rem', minWidth: '160px', background: 'var(--bg-card)' }}
              >
                <option value="-created_at">Newest Arrivals</option>
                <option value="price">Price: Low to High</option>
                <option value="-price">Price: High to Low</option>
                <option value="-rating">Top Customer Rating</option>
                <option value="name">Product Name (A-Z)</option>
              </select>
            </div>

            {/* View Grid / List buttons */}
            <div style={{ display: 'flex', gap: '4px', background: 'var(--bg-card)', padding: '4px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }} className="hidden-mobile">
              <button
                onClick={() => setViewMode('grid')}
                style={{
                  padding: '6px',
                  borderRadius: '4px',
                  background: viewMode === 'grid' ? 'var(--primary)' : 'transparent',
                  color: viewMode === 'grid' ? '#0B0F19' : 'var(--text-muted)',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex'
                }}
                title="Grid View"
              >
                <Grid size={16} />
              </button>
              <button
                onClick={() => setViewMode('list')}
                style={{
                  padding: '6px',
                  borderRadius: '4px',
                  background: viewMode === 'list' ? 'var(--primary)' : 'transparent',
                  color: viewMode === 'list' ? '#0B0F19' : 'var(--text-muted)',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex'
                }}
                title="List View"
              >
                <List size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Active Filters Tag Pills */}
      {(search || category || brand || inStock || minRating > 0 || sizeParam || colorParam) && (
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', marginBottom: '1.5rem', padding: '10px 14px', background: 'var(--bg-card)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-subtle)', textTransform: 'uppercase' }}>Active Filters:</span>
          {category && (
            <span className="badge badge-new" style={{ cursor: 'pointer' }} onClick={() => updateFilter('category', '')}>
              Category: {category} <X size={12} />
            </span>
          )}
          {brand && (
            <span className="badge badge-new" style={{ cursor: 'pointer' }} onClick={() => updateFilter('brand', '')}>
              Brand: {brand} <X size={12} />
            </span>
          )}
          {sizeParam && (
            <span className="badge badge-new" style={{ cursor: 'pointer' }} onClick={() => updateFilter('size', '')}>
              Sizes: {sizeParam} <X size={12} />
            </span>
          )}
          {colorParam && (
            <span className="badge badge-new" style={{ cursor: 'pointer' }} onClick={() => updateFilter('color', '')}>
              Colors: {colorParam} <X size={12} />
            </span>
          )}
          {minRating > 0 && (
            <span className="badge badge-new" style={{ cursor: 'pointer' }} onClick={() => updateFilter('min_rating', 0)}>
              Rating: {minRating}+ Stars <X size={12} />
            </span>
          )}
          {inStock && (
            <span className="badge badge-new" style={{ cursor: 'pointer' }} onClick={() => updateFilter('in_stock', false)}>
              In Stock Only <X size={12} />
            </span>
          )}
          <button
            onClick={handleResetFilters}
            style={{ fontSize: '0.78rem', color: 'var(--accent-red)', background: 'transparent', border: 'none', cursor: 'pointer', fontWeight: 600, marginLeft: 'auto' }}
          >
            Clear All Filters
          </button>
        </div>
      )}

      {/* Catalog Layout: Sidebar + Product Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: '2rem', alignItems: 'start' }} className="catalog-grid-layout">
        {/* Desktop Filter Sidebar */}
        <div className="filter-sidebar-wrapper">
          <ProductFilter
            categories={categories}
            brands={brands}
            selectedCategory={category}
            onSelectCategory={(cat) => updateFilter('category', cat)}
            selectedBrand={brand}
            onSelectBrand={(b) => updateFilter('brand', b)}
            priceRange={{ min: Number(minPrice), max: Number(maxPrice) }}
            onPriceChange={(r) => {
              const next = new URLSearchParams(searchParams);
              next.set('min_price', r.min);
              next.set('max_price', r.max);
              setSearchParams(next);
            }}
            selectedSizes={sizeParam ? sizeParam.split(',') : []}
            onToggleSize={handleToggleSize}
            selectedColors={colorParam ? colorParam.split(',') : []}
            onToggleColor={handleToggleColor}
            minRating={minRating}
            onRatingChange={(r) => updateFilter('min_rating', r)}
            inStockOnly={inStock}
            onToggleInStock={(val) => updateFilter('in_stock', val)}
            onResetFilters={handleResetFilters}
          />
        </div>

        {/* Main Product Catalog Display */}
        <div>
          {loading ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1.5rem' }}>
              {Array.from({ length: 6 }).map((_, idx) => (
                <ProductCardSkeleton key={idx} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '5rem 1rem', background: 'var(--bg-card)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)' }}>
              <PackageX size={60} color="var(--text-subtle)" style={{ marginBottom: '1.25rem' }} />
              <h3 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '0.5rem' }}>No Sports Gear Found</h3>
              <p style={{ color: 'var(--text-muted)', maxWidth: '400px', margin: '0 auto 1.5rem' }}>
                We couldn't find any products matching your specific filters or search keywords.
              </p>
              <button onClick={handleResetFilters} className="btn btn-primary">
                <span>Reset All Filters</span>
              </button>
            </div>
          ) : (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: viewMode === 'grid' ? 'repeat(auto-fill, minmax(260px, 1fr))' : '1fr', gap: '1.5rem' }}>
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* Pagination */}
              <Pagination
                currentPage={page}
                totalPages={totalPages}
                onPageChange={(p) => {
                  const next = new URLSearchParams(searchParams);
                  next.set('page', String(p));
                  setSearchParams(next);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </>
          )}
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .catalog-grid-layout {
            grid-template-columns: 1fr !important;
          }
          .filter-sidebar-wrapper {
            display: none !important;
          }
          .show-mobile-btn {
            display: flex !important;
          }
        }
      `}</style>
    </div>
  );
}
