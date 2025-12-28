import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X, Search, Package, AlertCircle, CheckCircle } from 'lucide-react';
import { productService } from '../services/productService';

const Inventory = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentProduct, setCurrentProduct] = useState(null); // null = new, object = edit
    const [status, setStatus] = useState(null);

    useEffect(() => {
        loadProducts();
    }, []);

    const loadProducts = async () => {
        try {
            const data = await productService.getAll();
            setProducts(data);
        } catch (error) {
            console.error("Error loading products:", error);
            setStatus({ type: 'error', message: 'Error cargando inventario' });
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('¿Estás seguro de eliminar este producto?')) return;

        try {
            await productService.delete(id);
            setProducts(prev => prev.filter(p => p.id !== id));
            setStatus({ type: 'success', message: 'Producto eliminado' });
        } catch (error) {
            console.error("Error deleting product:", error);
            setStatus({ type: 'error', message: 'Error al eliminar producto' });
        }
    };

    const handleSave = async (productData) => {
        try {
            if (currentProduct) {
                // Update
                const updated = await productService.update(currentProduct.id, productData);
                setProducts(prev => prev.map(p => p.id === updated.id ? updated : p));
                setStatus({ type: 'success', message: 'Producto actualizado' });
            } else {
                // Create
                const created = await productService.create(productData);
                setProducts(prev => [...prev, created]);
                setStatus({ type: 'success', message: 'Producto creado' });
            }
            setIsModalOpen(false);
            setCurrentProduct(null);
        } catch (error) {
            console.error("Error saving product:", error);
            setStatus({ type: 'error', message: 'Error al guardar producto' });
        }
    };

    const openModal = (product = null) => {
        setCurrentProduct(product);
        setIsModalOpen(true);
        setStatus(null);
    };

    const filteredProducts = products.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.code.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', height: '100%', overflow: 'hidden' }}>

            {/* Header / Actions */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ padding: '0.75rem', background: 'rgba(99, 102, 241, 0.1)', borderRadius: '12px', color: 'var(--color-primary)' }}>
                        <Package size={24} />
                    </div>
                    <div>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: '700' }}>Inventario</h2>
                        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>Gestiona tu catálogo de productos</p>
                    </div>
                </div>

                <button
                    onClick={() => openModal()}
                    style={{
                        padding: '0.75rem 1.5rem',
                        background: 'var(--color-primary)',
                        color: 'white',
                        borderRadius: 'var(--radius-md)',
                        fontWeight: '600',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        boxShadow: 'var(--shadow-glow)'
                    }}
                >
                    <Plus size={20} />
                    Nuevo Producto
                </button>
            </div>

            {/* Content Panel */}
            <div className="glass-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: 0 }}>

                {/* Toolbar */}
                <div style={{ padding: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', gap: '1rem' }}>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        background: 'rgba(15, 23, 42, 0.5)',
                        padding: '0.5rem 1rem',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        flex: 1,
                        maxWidth: '400px'
                    }}>
                        <Search size={18} color="var(--color-text-secondary)" />
                        <input
                            type="text"
                            placeholder="Buscar por nombre, código..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            style={{ background: 'transparent', border: 'none', color: 'white', width: '100%', outline: 'none' }}
                        />
                    </div>

                    {status && (
                        <div style={{
                            marginLeft: 'auto',
                            padding: '0.5rem 1rem',
                            borderRadius: 'var(--radius-md)',
                            background: status.type === 'success' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                            color: status.type === 'success' ? 'var(--color-accent)' : '#fca5a5',
                            display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem'
                        }}>
                            {status.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
                            {status.message}
                        </div>
                    )}
                </div>

                {/* Table */}
                <div style={{ flex: 1, overflow: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead style={{ position: 'sticky', top: 0, background: 'rgba(30, 41, 59, 0.95)', backdropFilter: 'blur(10px)', zIndex: 10 }}>
                            <tr>
                                <th style={thStyle}>Código</th>
                                <th style={thStyle}>Producto</th>
                                <th style={thStyle}>Precio</th>
                                <th style={thStyle}>Stock</th>
                                <th style={thStyle}>Estado</th>
                                <th style={{ ...thStyle, textAlign: 'right' }}>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="6" style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-secondary)' }}>Cargando inventario...</td></tr>
                            ) : filteredProducts.length === 0 ? (
                                <tr><td colSpan="6" style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-secondary)' }}>No se encontraron productos</td></tr>
                            ) : (
                                filteredProducts.map(product => (
                                    <tr key={product.id} className="table-row" style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                                        <td style={tdStyle}><span style={{ fontFamily: 'monospace', background: 'rgba(255,255,255,0.05)', padding: '2px 6px', borderRadius: '4px' }}>{product.code}</span></td>
                                        <td style={{ ...tdStyle, fontWeight: '500' }}>{product.name}</td>
                                        <td style={tdStyle}>${product.price.toFixed(2)}</td>
                                        <td style={tdStyle}>
                                            <span style={{
                                                color: product.stock <= (product.min_stock || 10) ? 'var(--color-danger)' : 'var(--color-text-primary)',
                                                fontWeight: product.stock <= (product.min_stock || 10) ? 'bold' : 'normal'
                                            }}>
                                                {product.stock}
                                            </span>
                                        </td>
                                        <td style={tdStyle}>
                                            <span style={{
                                                padding: '2px 8px',
                                                borderRadius: '12px',
                                                fontSize: '0.75rem',
                                                background: product.is_active ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                                                color: product.is_active ? 'var(--color-accent)' : '#fca5a5'
                                            }}>
                                                {product.is_active ? 'Activo' : 'Inactivo'}
                                            </span>
                                        </td>
                                        <td style={{ ...tdStyle, textAlign: 'right' }}>
                                            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                                                <button onClick={() => openModal(product)} className="action-btn" title="Editar">
                                                    <Edit2 size={16} />
                                                </button>
                                                <button onClick={() => handleDelete(product.id)} className="action-btn delete" title="Eliminar">
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal */}
            {isModalOpen && (
                <ProductModal
                    product={currentProduct}
                    onClose={() => setIsModalOpen(false)}
                    onSave={handleSave}
                />
            )}
        </div>
    );
};

// Styles
const thStyle = { padding: '1rem', fontSize: '0.875rem', color: 'var(--color-text-secondary)', fontWeight: '500' };
const tdStyle = { padding: '1rem', fontSize: '0.9rem', color: 'var(--color-text-primary)' };

// Sub-components
const ProductModal = ({ product, onClose, onSave }) => {
    const [formData, setFormData] = useState({
        code: '', // SKU
        name: '',
        stock: '',
        min_stock: '10',
        cost: '',
        category_id: '',
        brand_id: '',
        base_unit_id: '',
        is_active: true,
        packages: [] // Array of { name, price, factor_to_base }
    });

    const [catalogs, setCatalogs] = useState({ categories: [], brands: [], units: [] });

    // Load catalogs on mount
    useEffect(() => {
        const loadCatalogs = async () => {
            try {
                const { catalogService } = await import('../services/catalogService');
                const [categories, brands, units] = await Promise.all([
                    catalogService.getCategories(),
                    catalogService.getBrands(),
                    catalogService.getUnits()
                ]);
                setCatalogs({ categories, brands, units });
            } catch (e) {
                console.error('Error loading catalogs:', e);
            }
        };
        loadCatalogs();
    }, []);

    // Managing packages state
    const addPackage = () => {
        setFormData(prev => ({
            ...prev,
            packages: [...prev.packages, { name: 'Unidad', price: 0, factor_to_base: 1 }]
        }));
    };

    const removePackage = (index) => {
        setFormData(prev => ({
            ...prev,
            packages: prev.packages.filter((_, i) => i !== index)
        }));
    };

    const updatePackage = (index, field, value) => {
        const newPackages = [...formData.packages];
        newPackages[index] = { ...newPackages[index], [field]: value };
        setFormData(prev => ({ ...prev, packages: newPackages }));
    };

    useEffect(() => {
        if (product) {
            setFormData({
                code: product.sku || product.code || '',
                name: product.name,
                stock: product.stock,
                min_stock: product.min_stock || 10,
                cost: product.cost || '',
                category_id: product.category_id || '',
                brand_id: product.brand_id || '',
                base_unit_id: product.base_unit_id || '',
                is_active: product.is_active,
                packages: product.packages && product.packages.length > 0 ? product.packages : [{ name: 'Unidad', price: product.price || 0, factor_to_base: 1 }]
            });
        } else {
            // Default new product with 1 package
            setFormData(prev => ({ ...prev, packages: [{ name: 'Unidad', price: 0, factor_to_base: 1 }] }));
        }
    }, [product]);

    const handleSubmit = (e) => {
        e.preventDefault();

        // Prepare payload
        const payload = {
            sku: formData.code,
            name: formData.name,
            stock: parseInt(formData.stock),
            min_stock: parseInt(formData.min_stock),
            cost: parseFloat(formData.cost || 0),
            is_active: formData.is_active,
            // Convert legacy simple fields to IDs if we were using select (todo: implement loading)
            // For now sending raw values if backend supports it or mapped
            packages: formData.packages.map(p => ({
                id: p.id, // Important: Send ID to update existing instead of delete/create
                name: p.name,
                price: parseFloat(p.price),
                factor_to_base: parseFloat(p.factor_to_base),
                is_default: p.factor_to_base === 1 // Simple logic for default
            }))
        };

        onSave(payload);
    };

    return (
        <div style={{
            position: 'fixed', inset: 0, zIndex: 100,
            background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(5px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
            <div className="glass-panel" style={{
                width: '100%', maxWidth: '700px', maxHeight: '90vh', overflowY: 'auto',
                padding: '2rem',
                borderRadius: 'var(--radius-lg)',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: '700' }}>{product ? 'Editar Producto' : 'Nuevo Producto'}</h3>
                    <button onClick={onClose} style={{ background: 'transparent', color: 'var(--color-text-secondary)', border: 'none', cursor: 'pointer' }}>
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    {/* Basic Info */}
                    <div className="section-title">Datos Básicos</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1rem' }}>
                        <div className="form-group">
                            <label>SKU / Código</label>
                            <input required type="text" value={formData.code} onChange={e => setFormData({ ...formData, code: e.target.value })} placeholder="Ej. HAM001" />
                        </div>
                        <div className="form-group">
                            <label>Nombre del Producto</label>
                            <input required type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="Ej. Martillo de Carpintero" />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Categoría</label>
                        <select
                            value={formData.category_id || ''}
                            onChange={e => setFormData({ ...formData, category_id: e.target.value ? parseInt(e.target.value) : null })}
                            style={{
                                width: '100%',
                                padding: '0.875rem 1rem',
                                background: 'rgba(15, 23, 42, 0.5)',
                                border: '1px solid rgba(255,255,255,0.1)',
                                borderRadius: 'var(--radius-md)',
                                color: 'white',
                                outline: 'none'
                            }}
                        >
                            <option value="">Sin categoría</option>
                            {catalogs.categories.map(cat => (
                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                            ))}
                        </select>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                        <div className="form-group">
                            <label>Stock Actual (Base)</label>
                            <input required type="number" value={formData.stock} onChange={e => setFormData({ ...formData, stock: e.target.value })} />
                            <small style={{ color: 'var(--color-text-secondary)', fontSize: '0.7em' }}>Cantidad física total</small>
                        </div>
                        <div className="form-group">
                            <label>Costo Unitario ($)</label>
                            <input type="number" step="0.01" value={formData.cost} onChange={e => setFormData({ ...formData, cost: e.target.value })} />
                        </div>
                        <div className="form-group">
                            <label>Min. Alerta</label>
                            <input required type="number" value={formData.min_stock} onChange={e => setFormData({ ...formData, min_stock: e.target.value })} />
                        </div>
                    </div>

                    {/* Presentations / Packages */}
                    <div className="section-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span>Presentaciones de Venta</span>
                        <button type="button" onClick={addPackage} style={{ background: 'rgba(99, 102, 241, 0.2)', color: 'var(--color-primary)', border: 'none', borderRadius: '4px', padding: '0.25rem 0.5rem', cursor: 'pointer', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                            <Plus size={14} /> Agregar
                        </button>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {formData.packages.map((pkg, index) => (
                            <div key={index} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr auto', gap: '0.5rem', alignItems: 'end', background: 'rgba(255,255,255,0.03)', padding: '0.5rem', borderRadius: '6px' }}>
                                <div className="form-group" style={{ marginBottom: 0 }}>
                                    <label style={{ fontSize: '0.75rem' }}>Nombre (ej. Caja x 12)</label>
                                    <input required type="text" value={pkg.name} onChange={e => updatePackage(index, 'name', e.target.value)} style={{ padding: '0.5rem' }} />
                                </div>
                                <div className="form-group" style={{ marginBottom: 0 }}>
                                    <label style={{ fontSize: '0.75rem' }}>Factor (Cant.)</label>
                                    <input required type="number" step="0.01" value={pkg.factor_to_base} onChange={e => updatePackage(index, 'factor_to_base', e.target.value)} style={{ padding: '0.5rem' }} title="Cuántas unidades base contiene" />
                                </div>
                                <div className="form-group" style={{ marginBottom: 0 }}>
                                    <label style={{ fontSize: '0.75rem' }}>Precio Venta</label>
                                    <input required type="number" step="0.01" value={pkg.price} onChange={e => updatePackage(index, 'price', e.target.value)} style={{ padding: '0.5rem' }} />
                                </div>
                                <button type="button" onClick={() => removePackage(index)} style={{ color: '#ef4444', background: 'transparent', border: 'none', cursor: 'pointer', padding: '0.5rem' }}>
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        ))}
                    </div>

                    <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                        <button type="button" onClick={onClose} className="btn-secondary" style={{ flex: 1, padding: '1rem', borderRadius: 'var(--radius-md)', background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: 'white', cursor: 'pointer' }}>Cancelar</button>
                        <button type="submit" className="btn-primary" style={{ flex: 1, padding: '1rem', borderRadius: 'var(--radius-md)', background: 'var(--color-primary)', color: 'white', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}>Guardar Producto</button>
                    </div>
                </form>
            </div>

            <style>{`
                .section-title { color: var(--color-primary); font-weight: 600; font-size: 0.95rem; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 0.25rem; margin-bottom: 0.5rem; }
            `}</style>

            <style>{`
                .form-group label { display: block; font-size: 0.875rem; color: var(--color-text-secondary); margin-bottom: 0.5rem; }
                .form-group input { 
                    width: 100%; padding: 0.875rem 1rem; 
                    background: rgba(15, 23, 42, 0.5); 
                    border: 1px solid rgba(255,255,255,0.1); 
                    border-radius: var(--radius-md); 
                    color: white; outline: none; transition: border-color 0.2s;
                }
                .form-group input:focus { border-color: var(--color-primary); }
                .action-btn { 
                    background: rgba(255,255,255,0.05); color: var(--color-text-secondary); 
                    border: none; width: 32px; height: 32px; borderRadius: 6px; 
                    display: flex; alignItems: center; justifyContent: center; cursor: pointer; transition: all 0.2s;
                }
                .action-btn:hover { background: rgba(99, 102, 241, 0.1); color: var(--color-primary); }
                .action-btn.delete:hover { background: rgba(239, 68, 68, 0.1); color: var(--color-danger); }
            `}</style>
        </div>
    );
};

export default Inventory;
