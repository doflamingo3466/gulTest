import { useState, useEffect } from 'react';
import { useStore } from '../context/FirebaseStoreContext';
import { Plus, Trash2, Edit3, Loader2 } from '../components/Icons';
import { departments, getSubcategories, inferSubcategory } from '../data/categories';
import { notify } from '../utils/notify';
import { productsService, deletedSeedProductsService } from '../services/firebaseService';
import { seedProducts } from '../data/products';

const blank = {
  id: '',
  name: '',
  department: 'Men',
  subCategory: 'Formal',
  category: 'Oxfords',
  price: '',
  stock: 10,
  onSale: false,
  salePrice: '',
  saleLabel: 'SHOEMAKERS SALE',
  color: '',
  material: 'Full-grain leather',
  season: 'Winter',
  secondaryImage: '',
  construction: 'Goodyear welt',
  sizes: 'UK 6, UK 7, UK 8, UK 9, UK 10',
  image:
    'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?auto=format&fit=crop&w=900&q=85',
  description: 'Hand-finished leather footwear from the Gul Muhammad shoemakers.',
};

export default function ProductsAdmin() {
  const { db, saveProduct, deleteProduct, addDeletedSeedProduct } = useStore();
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  function updateField(key, value) {
    setForm(current => ({
      ...current,
      [key]: value,
      ...(key === 'department' ? { subCategory: getSubcategories(value)[0] } : {}),
    }));
  }

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    setFormError('');

    const normalizedId = String(form.id || '')
      .trim()
      .toUpperCase();
    const collision = db.products.some(
      x => String(x.id).toUpperCase() === normalizedId && x.id !== editingId,
    );
    if (!normalizedId || collision) {
      setFormError('That SKU already exists. Enter a unique SKU code.');
      setSaving(false);
      return;
    }

    const p = {
      ...form,
      id: normalizedId,
      price: Math.min(34000, Math.max(3499, Number(form.price))),
      stock: Math.max(0, Math.floor(Number(form.stock || 0))),
      salePrice:
        form.salePrice === '' ? 0 : Math.min(34000, Math.max(3499, Number(form.salePrice))),
      onSale: Boolean(form.onSale),
      sizes:
        typeof form.sizes === 'string'
          ? form.sizes
              .split(',')
              .map(x => x.trim())
              .filter(Boolean)
          : form.sizes,
    };

    const result = await saveProduct(p);
    if (result.ok) {
      setForm(blank);
      setEditing(false);
      setEditingId(null);
      notify(
        editingId ? 'Product updated successfully.' : 'Product published successfully.',
        'success',
      );
    } else {
      setFormError(result.message || 'Failed to save product.');
    }
    setSaving(false);
  }

  function edit(p) {
    setEditingId(p.id);
    setForm({
      ...p,
      stock: Number.isFinite(Number(p.stock)) ? Number(p.stock) : 10,
      salePrice: p.salePrice || '',
      saleLabel: p.saleLabel || 'SHOEMAKERS SALE',
      subCategory: inferSubcategory(p),
      sizes: Array.isArray(p.sizes) ? p.sizes.join(', ') : p.sizes,
      season: p.season || 'Winter',
      secondaryImage: p.secondaryImage || '',
    });
    setEditing(true);
    window.scrollTo(0, 0);
  }

  async function remove(id) {
    if (!confirm('Remove this product?')) return;

    setDeletingId(id);
    const isSeed = seedProducts.some(product => product.id === id);

    if (isSeed) {
      await addDeletedSeedProduct(id);
    }

    const result = await deleteProduct(id);
    if (result.ok) {
      notify('Product removed.', 'success');
    } else {
      notify(result.message || 'Failed to remove product.', 'error');
    }
    setDeletingId(null);
  }

  return (
    <div className="admin-content">
      <div className="admin-page-title">
        <div>
          <span className="eyebrow">INVENTORY MANAGEMENT</span>
          <h1>Catalog & Stock</h1>
          <p>Create, classify, update and remove footwear styles.</p>
        </div>
        <span className="admin-count">{db.products.length} PRODUCTS</span>
      </div>
      <form className="admin-form" onSubmit={save}>
        <h2>{editing ? 'Edit Product' : 'Add New Product'}</h2>
        {formError && (
          <p className="form-error" role="alert">
            {formError}
          </p>
        )}
        <p className="form-hint">
          Choose the department first, then assign its shopping category. Customers will find this
          product in the matching mega-menu and collection filter.
        </p>
        <div className="admin-form-grid">
          <label>
            SKU Code
            <input
              required
              disabled={editing}
              value={form.id}
              onChange={e => updateField('id', e.target.value)}
              placeholder="GM-101"
            />
          </label>
          <label>
            Product Title
            <input
              required
              value={form.name}
              onChange={e => updateField('name', e.target.value)}
              placeholder="The Heritage Oxford"
            />
          </label>
          <label>
            Department
            <select
              value={form.department}
              onChange={e => updateField('department', e.target.value)}
            >
              {departments.map(d => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </label>
          <label>
            Subcategory
            <select
              value={form.subCategory}
              onChange={e => updateField('subCategory', e.target.value)}
            >
              {getSubcategories(form.department).map(c => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label>
            Footwear Style / Type
            <input
              required
              value={form.category}
              onChange={e => updateField('category', e.target.value)}
              placeholder="Oxfords, Loafers, Sandals…"
            />
            <small className="field-help">Specific style shown as a product detail/filter.</small>
          </label>
          <label>
            Regular Price (PKR)
            <input
              type="number"
              min="3499"
              max="34000"
              step="1"
              required
              value={form.price}
              onChange={e => updateField('price', e.target.value)}
            />
          </label>
          <label>
            Stock Quantity
            <input
              type="number"
              min="0"
              step="1"
              required
              value={form.stock}
              onChange={e => updateField('stock', e.target.value)}
            />
            <small className="field-help">
              Number of pairs currently available. Use 0 for out of stock.
            </small>
          </label>
          <label className="sale-toggle">
            Sale price (PKR)
            <input
              type="number"
              min="3499"
              max="34000"
              step="1"
              value={form.salePrice}
              onChange={e => updateField('salePrice', e.target.value)}
              placeholder="Leave blank when not on sale"
            />
            <small className="field-help">
              Enter a lower price to feature this item on the Sale page.
            </small>
          </label>
          <label className="check-line">
            <input
              type="checkbox"
              checked={!!form.onSale}
              onChange={e => updateField('onSale', e.target.checked)}
            />{' '}
            Show this product on the Sale page
          </label>
          <label>
            Sale badge text
            <input
              value={form.saleLabel || 'SHOEMAKERS SALE'}
              onChange={e => updateField('saleLabel', e.target.value)}
            />
          </label>
          <label>
            Leather Material & Color
            <input value={form.color} onChange={e => updateField('color', e.target.value)} />
          </label>
          <label>
            Material / Fabric
            <input
              value={form.material}
              onChange={e => updateField('material', e.target.value)}
              placeholder="Full-grain leather, suede, nappa…"
            />
          </label>
          <label>
            Seasonal Collection
            <select
              value={form.season || 'Winter'}
              onChange={e => updateField('season', e.target.value)}
            >
              <option>Summer</option>
              <option>Winter</option>
              <option>All Season</option>
            </select>
          </label>
          <label>
            Sole & Welt Construction
            <input
              value={form.construction}
              onChange={e => updateField('construction', e.target.value)}
            />
          </label>
          <label>
            Available Sizes (comma separated)
            <input
              required
              value={form.sizes}
              onChange={e => updateField('sizes', e.target.value)}
            />
          </label>
          <label className="span-2">
            Product Image URL
            <input
              required
              type="url"
              value={form.image}
              onChange={e => updateField('image', e.target.value)}
              placeholder="https://…"
            />
            <small className="field-help">
              Use a direct image URL. You can replace it any time by editing this product.
            </small>
          </label>
          <label className="span-2">
            Alternate Product Image URL
            <input
              type="url"
              value={form.secondaryImage || ''}
              onChange={e => updateField('secondaryImage', e.target.value)}
              placeholder="https://…"
            />
            <small className="field-help">Shown when customers hover over the product photo.</small>
          </label>
          <label className="span-2">
            Craft Description
            <textarea
              value={form.description}
              onChange={e => updateField('description', e.target.value)}
            />
          </label>
        </div>
        <div className="admin-category-preview">
          <span className="eyebrow">CUSTOMER-FACING PLACEMENT</span>
          <b>
            {form.department} <span>›</span> {form.subCategory} <span>›</span>{' '}
            {form.category || 'Footwear style'}
          </b>
        </div>
        <div className="admin-form-actions">
          <button className="btn btn-dark" type="submit" disabled={saving}>
            {saving && <Loader2 size={16} className="spin" />}
            {editing ? 'Save Changes' : 'Publish Product'} ↗
          </button>
          {editing && (
            <button
              type="button"
              className="btn btn-light"
              onClick={() => {
                setForm(blank);
                setEditing(false);
                setEditingId(null);
                setFormError('');
              }}
              disabled={saving}
            >
              Cancel
            </button>
          )}
        </div>
      </form>
      <section className="admin-panel table-panel">
        <div className="panel-heading">
          <h2>Active Footwear Catalog</h2>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>SKU</th>
                <th>PRODUCT</th>
                <th>DEPARTMENT</th>
                <th>SUBCATEGORY</th>
                <th>STYLE</th>
                <th>PRICE</th>
                <th>STOCK QTY</th>
                <th>SALE</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {db.products.map(p => (
                <tr key={p.id}>
                  <td>{p.id}</td>
                  <td>
                    <div className="table-product">
                      <img src={p.image} alt="" />
                      <b>{p.name}</b>
                    </div>
                  </td>
                  <td>{p.department}</td>
                  <td>{inferSubcategory(p)}</td>
                  <td>{p.category}</td>
                  <td>PKR {Number(p.price).toLocaleString('en-PK')}</td>
                  <td>
                    <span
                      className={
                        Number(p.stock ?? 10) <= 0
                          ? 'stock-empty'
                          : Number(p.stock ?? 10) <= 5
                            ? 'stock-low'
                            : ''
                      }
                    >
                      {Number(p.stock ?? 10)} pairs
                    </span>
                  </td>
                  <td>
                    {p.onSale && Number(p.salePrice) > 0
                      ? `PKR ${Number(p.salePrice).toLocaleString('en-PK')}`
                      : '—'}
                  </td>
                  <td>
                    <button
                      type="button"
                      className="table-action"
                      onClick={() => edit(p)}
                      aria-label="Edit product"
                    >
                      <Edit3 size={15} />
                    </button>
                    <button
                      type="button"
                      className="table-action danger"
                      onClick={() => remove(p.id)}
                      aria-label="Delete product"
                      disabled={deletingId === p.id}
                    >
                      {deletingId === p.id && <Loader2 size={15} className="spin" />}
                      {deletingId !== p.id && <Trash2 size={15} />}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!db.products.length && <p className="admin-empty">No products in catalog yet.</p>}
      </section>
    </div>
  );
}
