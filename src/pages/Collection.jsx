import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useStore } from '../context/FirebaseStoreContext';
import ProductCard from '../components/ProductCard';
import { getSubcategories, inferSubcategory } from '../data/categories';

export default function Collection() {
  const { department = 'all' } = useParams();
  const [searchParams] = useSearchParams();
  const requestedSubcategory = searchParams.get('subcategory') || 'All';
  const { db } = useStore();
  const [cat, setCat] = useState(searchParams.get('style') || 'All');
  const [season, setSeason] = useState('All');
  const [fabric, setFabric] = useState('All');
  const [minPrice, setMinPrice] = useState('3499');
  const [maxPrice, setMaxPrice] = useState('34000');
  const [sort, setSort] = useState('Featured');
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const nav = useNavigate();
  useEffect(() => {
    setQuery(searchParams.get('q') || '');
  }, [searchParams]);
  const title =
    department === 'all'
      ? 'The Footwear Collection'
      : `${department[0].toUpperCase() + department.slice(1)}'s Footwear`;
  const scopedProducts = db.products.filter(
    p => department === 'all' || p.department.toLowerCase() === department,
  );
  const subcategoryOptions =
    department === 'all'
      ? ['All', ...new Set(scopedProducts.map(inferSubcategory))]
      : ['All', ...getSubcategories(department[0].toUpperCase() + department.slice(1))];
  const activeSubcategory = subcategoryOptions.includes(requestedSubcategory)
    ? requestedSubcategory
    : 'All';
  const fabrics = ['All', ...new Set(scopedProducts.map(p => p.material).filter(Boolean))];
  const list = useMemo(() => {
    let items = scopedProducts.filter(
      p => activeSubcategory === 'All' || inferSubcategory(p) === activeSubcategory,
    );
    if (cat !== 'All') items = items.filter(p => p.category === cat);
    if (season !== 'All')
      items = items.filter(
        p =>
          (p.season ||
            (/summer|sandal|flat/i.test(`${p.tag} ${p.category}`) ? 'Summer' : 'Winter')) ===
            season || p.season === 'All Season',
      );
    if (fabric !== 'All') items = items.filter(p => p.material === fabric);
    const lowerPrice = Math.min(34000, Math.max(3499, Number(minPrice || 3499)));
    const upperPrice = Math.max(
      lowerPrice,
      Math.min(34000, Math.max(3499, Number(maxPrice || 34000))),
    );
    items = items.filter(
      p => Number(p.price || 0) >= lowerPrice && Number(p.price || 0) <= upperPrice,
    );
    if (query) {
      const term = query.trim().toLowerCase();
      const normalizeSku = value =>
        String(value || '')
          .toUpperCase()
          .replace(/[^A-Z0-9]/g, '')
          .replace(/^([A-Z]+)0+(?=\d)/, '$1');
      const skuTerm = normalizeSku(term);
      items = items.filter(
        p =>
          `${p.name} ${p.category} ${p.color || ''} ${p.material || ''}`
            .toLowerCase()
            .includes(term) ||
          (skuTerm &&
            (normalizeSku(p.id).includes(skuTerm) || normalizeSku(p.sku).includes(skuTerm))),
      );
    }
    if (sort === 'Price: Low to High') items.sort((a, b) => a.price - b.price);
    if (sort === 'Price: High to Low') items.sort((a, b) => b.price - a.price);
    if (sort === 'Newest First') items.reverse();
    return items;
  }, [scopedProducts, activeSubcategory, cat, season, fabric, minPrice, maxPrice, query, sort]);
  const cats = [
    'All',
    ...new Set(
      scopedProducts
        .filter(p => activeSubcategory === 'All' || inferSubcategory(p) === activeSubcategory)
        .map(p => p.category),
    ),
  ];
  function chooseSubcategory(value) {
    nav(
      value === 'All'
        ? `/collections/${department}`
        : `/collections/${department}?subcategory=${encodeURIComponent(value)}`,
    );
    setCat('All');
  }
  return (
    <div className="collection-page collection-refresh">
      <div className="collection-hero">
        <div className="collection-hero-inner">
          <span className="eyebrow">GUL MUHAMMAD · THE FOOTWEAR EDIT</span>
          <h1>{activeSubcategory === 'All' ? title : `${activeSubcategory} ${title}`}</h1>
          <p>
            Shop handcrafted leather shoes in Pakistan — from timeless Oxfords and loafers to modern
            everyday essentials, made with comfort and lasting quality in mind.
          </p>
          <div className="collection-hero-foot">
            <span>HAND-FINISHED IN PAKISTAN</span>
            <span>01 — {String(scopedProducts.length).padStart(2, '0')} STYLES</span>
          </div>
        </div>
      </div>
      <div className="wrap collection-toolbar">
        <div className="collection-filter-group">
          <span className="filter-caption">DEPARTMENT EDIT</span>
          <div className="subcategory-chips">
            {subcategoryOptions.map(c => (
              <button
                className={activeSubcategory === c ? 'active' : ''}
                onClick={() => chooseSubcategory(c)}
                key={c}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
        <div className="collection-filter-group">
          <span className="filter-caption">SHOP BY STYLE</span>
          <div className="chips style-chips">
            {cats.map(c => (
              <button className={cat === c ? 'active' : ''} onClick={() => setCat(c)} key={c}>
                {c}
              </button>
            ))}
          </div>
        </div>
        <div className="collection-advanced-filters">
          <label>
            Season
            <select value={season} onChange={e => setSeason(e.target.value)}>
              <option>All</option>
              <option>Summer</option>
              <option>Winter</option>
            </select>
          </label>
          <label>
            Material / Fabric
            <select value={fabric} onChange={e => setFabric(e.target.value)}>
              {fabrics.map(value => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </label>
          <label>
            Minimum price (PKR)
            <input
              type="number"
              min="3499"
              max="34000"
              value={minPrice}
              onChange={e => setMinPrice(e.target.value)}
              onBlur={() => {
                const value = Math.min(34000, Math.max(3499, Number(minPrice || 3499)));
                setMinPrice(String(value));
                if (value > Number(maxPrice || 34000)) setMaxPrice(String(value));
              }}
            />
          </label>
          <label>
            Maximum price (PKR)
            <input
              type="number"
              min="3499"
              max="34000"
              value={maxPrice}
              onChange={e => setMaxPrice(e.target.value)}
              onBlur={() =>
                setMaxPrice(
                  String(
                    Math.max(
                      Number(minPrice || 3499),
                      Math.min(34000, Math.max(3499, Number(maxPrice || 34000))),
                    ),
                  ),
                )
              }
            />
          </label>
          <label>
            Sort
            <select value={sort} onChange={e => setSort(e.target.value)}>
              <option>Featured</option>
              <option>Newest First</option>
              <option>Price: Low to High</option>
              <option>Price: High to Low</option>
            </select>
          </label>
          <label className="collection-search">
            Search
            <input
              placeholder="Search name, style or SKU (e.g. GM-8)…"
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
          </label>
        </div>
      </div>
      <div className="wrap collection-count">
        <b>{list.length} PAIRS</b>
        <span>DESIGNED FOR COMFORT · FINISHED TO LAST</span>
        <button
          type="button"
          onClick={() => {
            setCat('All');
            setSeason('All');
            setFabric('All');
            setMinPrice('3499');
            setMaxPrice('34000');
            setSort('Featured');
            setQuery('');
          }}
        >
          Reset filters ↺
        </button>
      </div>
      <div className="wrap product-grid collection-grid">
        {list.map(p => (
          <ProductCard key={p.id} product={p} onOpen={p => nav(`/product/${p.id}`)} />
        ))}
      </div>
      {!list.length && (
        <div className="empty-state">
          No pairs match that selection. Adjust your price range or other filters.
        </div>
      )}
    </div>
  );
}
