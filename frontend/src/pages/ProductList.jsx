import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosInstance';
import { useAuth } from '../context/AuthContext';

const emptyForm = {
  name: '',
  price: '',
  description: '',
  category: '',
  stock: '',
  isAvailable: true,
};

function ProductList() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [error, setError] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const fetchProducts = async (searchTerm = '') => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get('/api/v1/products', {
        params: searchTerm ? { search: searchTerm } : {},
      });
      setProducts(res.data);
    } catch (err) {
      console.error('Fetch products error:', err);
      setError('Gagal memuat data produk.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchProducts(search);
  };

  const openCreateModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEditModal = (product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      price: product.price,
      description: product.description || '',
      category: product.category || '',
      stock: product.stock,
      isAvailable: product.isAvailable,
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleFormChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const payload = {
        name: form.name,
        price: Number(form.price),
        description: form.description,
        category: form.category,
        stock: Number(form.stock) || 0,
        isAvailable: form.isAvailable,
      };

      if (editingId) {
        await api.put(`/api/v1/products/${editingId}`, payload);
      } else {
        await api.post('/api/v1/products', payload);
      }

      closeModal();
      fetchProducts(search);
    } catch (err) {
      console.error('Save product error:', err);
      alert(err.response?.data?.message || 'Gagal menyimpan produk.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Yakin ingin menghapus produk ini?')) return;
    try {
      await api.delete(`/api/v1/products/${id}`);
      fetchProducts(search);
    } catch (err) {
      console.error('Delete product error:', err);
      alert(err.response?.data?.message || 'Gagal menghapus produk.');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div>
      <div className="navbar">
        <h2>📦 Product Manager</h2>
        <div className="user-info">
          <span>👤 {user?.name || user?.email}</span>
          <button className="btn btn-outline" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>

      <div className="page-container">
        <form className="toolbar" onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Cari produk berdasarkan nama..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="submit" className="btn btn-outline">
            Cari
          </button>
          <button type="button" className="btn" onClick={openCreateModal}>
            + Tambah Produk
          </button>
        </form>

        {error && <div className="alert-error">{error}</div>}

        {loading ? (
          <div className="loading-state">Memuat data produk...</div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            Belum ada produk. Klik "Tambah Produk" untuk menambahkan.
          </div>
        ) : (
          <div className="product-grid">
            {products.map((product) => (
              <div className="product-card" key={product.id}>
                <span
                  className={`badge ${
                    product.isAvailable ? 'badge-available' : 'badge-unavailable'
                  }`}
                >
                  {product.isAvailable ? 'Tersedia' : 'Habis'}
                </span>
                <h3>{product.name}</h3>
                <div className="product-price">
                  Rp {Number(product.price).toLocaleString('id-ID')}
                </div>
                <div className="product-meta">
                  <span>{product.category || '-'}</span>
                  <span>Stok: {product.stock}</span>
                </div>
                {product.description && (
                  <p style={{ fontSize: 13, color: '#6b7280', margin: 0 }}>
                    {product.description}
                  </p>
                )}
                <div className="card-actions">
                  <button
                    className="btn btn-outline"
                    onClick={() => openEditModal(product)}
                  >
                    Edit
                  </button>
                  <button
                    className="btn btn-danger"
                    onClick={() => handleDelete(product.id)}
                  >
                    Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h3>{editingId ? 'Edit Produk' : 'Tambah Produk'}</h3>
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label>Nama Produk</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => handleFormChange('name', e.target.value)}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Harga</label>
                  <input
                    type="number"
                    min="0"
                    value={form.price}
                    onChange={(e) => handleFormChange('price', e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Stok</label>
                  <input
                    type="number"
                    min="0"
                    value={form.stock}
                    onChange={(e) => handleFormChange('stock', e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Kategori</label>
                <input
                  type="text"
                  value={form.category}
                  onChange={(e) => handleFormChange('category', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Deskripsi</label>
                <input
                  type="text"
                  value={form.description}
                  onChange={(e) =>
                    handleFormChange('description', e.target.value)
                  }
                />
              </div>

              <div className="checkbox-row">
                <input
                  type="checkbox"
                  id="isAvailable"
                  checked={form.isAvailable}
                  onChange={(e) =>
                    handleFormChange('isAvailable', e.target.checked)
                  }
                />
                <label htmlFor="isAvailable">Produk tersedia</label>
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Batal
                </button>
                <button type="submit" className="btn" disabled={saving}>
                  {saving ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProductList;
