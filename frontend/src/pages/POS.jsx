import React, { useState, useEffect } from 'react';
import { Search, ShoppingCart, Trash2, CreditCard, Minus, Plus, CheckCircle, AlertCircle, Users, X } from 'lucide-react';
import { productService } from '../services/productService';
import { saleService } from '../services/saleService';
import { customerService } from '../services/customerService';
import { ProductCard } from '../components/ProductCard';

const POS = () => {
    const [products, setProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [cart, setCart] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeCategory, setActiveCategory] = useState('Todos');
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [status, setStatus] = useState(null);
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [customerSearch, setCustomerSearch] = useState('');
    const [customerResults, setCustomerResults] = useState([]);
    const [showCustomerSearch, setShowCustomerSearch] = useState(false);
    const [editingPriceKey, setEditingPriceKey] = useState(null);
    const [tempPrice, setTempPrice] = useState('');
    const [packSelectionProduct, setPackSelectionProduct] = useState(null);

    // Call customerService for searching customers
    const handleCustomerSearch = async (val) => {
        setCustomerSearch(val);
        if (val.length > 2) {
            try {
                const results = await customerService.search(val);
                setCustomerResults(results);
            } catch (error) {
                console.error("Error searching customers:", error);
            }
        } else {
            setCustomerResults([]);
        }
    };

    const selectCustomer = (cust) => {
        setSelectedCustomer(cust);
        setCustomerSearch('');
        setShowCustomerSearch(false);
    };

    useEffect(() => {
        loadProducts();
    }, []);

    useEffect(() => {
        let result = products;

        // 1. Filter by Category first
        if (activeCategory !== 'Todos') {
            result = result.filter(p => {
                const categoryName = p.category_rel?.name || '';
                return categoryName === activeCategory;
            });
        }

        // 2. Filter by Search (on top of category filter)
        if (searchTerm) {
            result = result.filter(p =>
                p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (p.sku && p.sku.toLowerCase().includes(searchTerm.toLowerCase())) ||
                (p.code && p.code.toLowerCase().includes(searchTerm.toLowerCase()))
            );
        }

        // 3. If "Todos" and no search, show top 30 by popularity
        if (activeCategory === 'Todos' && !searchTerm) {
            result = [...result].sort((a, b) => (b.total_sold || 0) - (a.total_sold || 0)).slice(0, 30);
        }

        setFilteredProducts(result);
    }, [searchTerm, products, activeCategory]);

    const loadProducts = async () => {
        try {
            const data = await productService.getAll();
            setProducts(data);
        } catch (error) {
            console.error("Error loading products:", error);
        } finally {
            setLoading(false);
        }
    };

    const addToCart = (product) => {
        // Check packages
        if (product.packages && product.packages.length > 1) {
            setPackSelectionProduct(product);
        } else {
            // Add default package (first one or logic/default)
            const pkg = (product.packages && product.packages.length > 0)
                ? product.packages.find(p => p.is_default) || product.packages[0]
                : { id: null, name: 'Unidad', price: product.price }; // Fallback

            addItemToCart(product, pkg);
        }
    };

    const addItemToCart = (product, pkg) => {
        setStatus(null);
        setCart(prev => {
            // Cart key: product_id + package_id (to separate Unidad from Caja)
            const key = `${product.id}-${pkg.id}`;
            const existing = prev.find(item => item.key === key);

            if (existing) {
                return prev.map(item =>
                    item.key === key ? { ...item, quantity: item.quantity + 1 } : item
                );
            }

            return [...prev, {
                key: key,
                id: product.id,
                name: product.name,
                package_id: pkg.id,
                packageName: pkg.name,
                price: pkg.price, // Use package price
                quantity: 1
            }];
        });
        setPackSelectionProduct(null);
    };

    const updateQuantity = (key, delta) => {
        setCart(prev => prev.map(item => {
            if (item.key === key) {
                const newQuantity = Math.max(1, item.quantity + delta);
                return { ...item, quantity: newQuantity };
            }
            return item;
        }));
    };

    const removeFromCart = (key) => {
        setCart(prev => prev.filter(item => item.key !== key));
    };

    const openPriceEdit = (item) => {
        setEditingPriceKey(item.key);
        setTempPrice(item.price.toString());
    };

    const savePrice = () => {
        if (!editingPriceKey) return;
        const newPrice = parseFloat(tempPrice);
        if (isNaN(newPrice) || newPrice < 0) return;

        setCart(prev => prev.map(item =>
            item.key === editingPriceKey ? { ...item, price: newPrice } : item
        ));
        setEditingPriceKey(null);
    };

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    const handleCheckout = async () => {
        if (cart.length === 0) return;

        setProcessing(true);
        setStatus(null);

        try {
            const saleData = {
                items: cart.map(item => ({
                    product_id: item.id,
                    package_id: item.package_id,
                    quantity: item.quantity,
                    price: item.price // Send overridden price
                })),
                customer_id: selectedCustomer ? selectedCustomer.id : null
            };

            await saleService.create(saleData);

            setStatus({ type: 'success', message: '¡Venta realizada con éxito! Stock actualizado.' });
            setCart([]);
            loadProducts(); // Refresh stock
        } catch (error) {
            console.error("Checkout error:", error);
            const msg = error.response?.data?.detail || 'Error al procesar la venta';
            setStatus({ type: 'error', message: msg });
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div style={{ display: 'flex', height: '100%', gap: '1.5rem', overflow: 'hidden' }}>

            {/* Left Panel: Product Grid */}
            <div style={{ flex: 2, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {/* Search Bar */}
                <div className="glass-panel" style={{ padding: '1rem', borderRadius: 'var(--radius-lg)', display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <Search size={20} color="var(--color-text-secondary)" />
                    <input
                        type="text"
                        placeholder="Buscar productos por nombre o código..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{
                            background: 'transparent',
                            border: 'none',
                            color: 'var(--color-text-primary)',
                            fontSize: '1rem',
                            width: '100%',
                            outline: 'none'
                        }}
                    />
                </div>

                {/* Categories */}
                <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
                    {['Todos', 'Herramientas', 'Construcción', 'Plomería', 'Electricidad', 'Pinturas'].map((cat) => (
                        <button
                            key={cat}
                            onClick={() => setActiveCategory(cat)}
                            className="glass-card"
                            style={{
                                padding: '0.5rem 1rem',
                                borderRadius: '2rem',
                                fontSize: '0.875rem',
                                background: activeCategory === cat ? 'var(--color-primary)' : 'rgba(30, 41, 59, 0.6)',
                                color: 'white',
                                border: 'none',
                                whiteSpace: 'nowrap',
                                cursor: 'pointer',
                                transition: 'all 0.2s'
                            }}
                        >
                            {cat}
                        </button>
                    ))}
                </div>

                {/* Grid */}
                <div style={{ flex: 1, overflowY: 'auto', paddingRight: '0.5rem' }}>
                    {loading ? (
                        <div style={{ color: 'var(--color-text-secondary)', textAlign: 'center', marginTop: '2rem' }}>Cargando productos...</div>
                    ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1rem' }}>
                            {filteredProducts.map(product => (
                                <ProductCard key={product.id} product={product} onAdd={addToCart} />
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Right Panel: Cart */}
            <div className="glass-panel" style={{ flex: 1, borderRadius: 'var(--radius-lg)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                <div style={{ padding: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <ShoppingCart size={20} />
                        Ticket Actual
                    </h2>
                </div>

                {status && (
                    <div style={{
                        padding: '1rem',
                        background: status.type === 'success' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                        borderBottom: `1px solid ${status.type === 'success' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        color: status.type === 'success' ? 'var(--color-accent)' : '#fca5a5'
                    }}>
                        {status.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
                        <span style={{ fontSize: '0.875rem' }}>{status.message}</span>
                    </div>
                )}

                {/* Customer Selector */}
                <div style={{ padding: '1rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    {selectedCustomer ? (
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(99, 102, 241, 0.1)', padding: '0.75rem', borderRadius: '8px' }}>
                            <div>
                                <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>Cliente</p>
                                <p style={{ fontWeight: '600', color: 'var(--color-primary)' }}>{selectedCustomer.name}</p>
                            </div>
                            <button onClick={() => setSelectedCustomer(null)} style={{ color: 'var(--color-text-secondary)' }}><X size={16} /></button>
                        </div>
                    ) : (
                        <div style={{ position: 'relative' }}>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <div style={{ position: 'relative', flex: 1 }}>
                                    <Users size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-secondary)' }} />
                                    <input
                                        type="text"
                                        placeholder="Buscar cliente..."
                                        value={customerSearch}
                                        onChange={(e) => handleCustomerSearch(e.target.value)}
                                        onFocus={() => setShowCustomerSearch(true)}
                                        style={{
                                            width: '100%', padding: '0.5rem 0.5rem 0.5rem 2.2rem',
                                            background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)',
                                            borderRadius: '6px', color: 'white', fontSize: '0.9rem'
                                        }}
                                    />
                                </div>
                            </div>
                            {/* Search Results Dropdown */}
                            {showCustomerSearch && customerSearch.length > 2 && (
                                <div style={{
                                    position: 'absolute', top: '100%', left: 0, right: 0,
                                    background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)',
                                    borderRadius: '6px', marginTop: '4px', zIndex: 50, maxHeight: '200px', overflowY: 'auto',
                                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)'
                                }}>
                                    {customerResults.length > 0 ? (
                                        customerResults.map(c => (
                                            <div
                                                key={c.id}
                                                onClick={() => selectCustomer(c)}
                                                style={{ padding: '0.75rem', borderBottom: '1px solid rgba(255,255,255,0.05)', cursor: 'pointer', hover: { background: 'rgba(255,255,255,0.05)' } }}
                                            >
                                                <p style={{ fontSize: '0.9rem', fontWeight: '500' }}>{c.name}</p>
                                                <p style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{c.document_id}</p>
                                            </div>
                                        ))
                                    ) : (
                                        <div style={{ padding: '0.75rem', color: 'var(--color-text-secondary)', fontSize: '0.85rem' }}>
                                            No se encontraron clientes
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem' }}>
                    {cart.length === 0 ? (
                        <div style={{ textAlign: 'center', color: 'var(--color-text-muted)', marginTop: '2rem' }}>
                            <p>El carrito está vacío</p>
                            <p style={{ fontSize: '0.875rem' }}>Agrega productos para comenzar</p>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {cart.map(item => (
                                <div key={item.key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)', padding: '0.75rem', borderRadius: 'var(--radius-md)' }}>
                                    <div style={{ flex: 1 }}>
                                        <h4 style={{ fontSize: '0.9rem', fontWeight: '500' }}>{item.name}</h4>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <p style={{ fontSize: '0.75rem', color: 'var(--color-primary)' }}>{item.packageName}</p>
                                            <button onClick={() => openPriceEdit(item)} style={{ background: 'transparent', border: 'none', color: 'var(--color-text-secondary)', cursor: 'pointer', padding: 0, marginLeft: '5px' }} title="Editar Precio">
                                                <span style={{ fontSize: '0.75rem', textDecoration: 'underline' }}>${item.price.toFixed(2)}</span>
                                            </button>
                                        </div>
                                    </div>

                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <button onClick={() => updateQuantity(item.key, -1)} style={{ padding: '0.25rem', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', color: 'white' }}><Minus size={14} /></button>
                                        <span style={{ fontSize: '0.9rem', width: '20px', textAlign: 'center' }}>{item.quantity}</span>
                                        <button onClick={() => updateQuantity(item.key, 1)} style={{ padding: '0.25rem', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', color: 'white' }}><Plus size={14} /></button>
                                    </div>

                                    <div style={{ marginLeft: '1rem', textAlign: 'right' }}>
                                        <p style={{ fontWeight: '600' }}>${(item.price * item.quantity).toFixed(2)}</p>
                                        <button onClick={() => removeFromCart(item.key)} style={{ color: 'var(--color-danger)', marginTop: '0.25rem' }}><Trash2 size={14} /></button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div style={{ padding: '1.5rem', background: 'rgba(0,0,0,0.2)', backdropFilter: 'blur(10px)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', color: 'var(--color-text-secondary)' }}>
                        <span>Subtotal</span>
                        <span>${total.toFixed(2)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', fontSize: '1.25rem', fontWeight: '700', color: 'white' }}>
                        <span>Total</span>
                        <span>${total.toFixed(2)}</span>
                    </div>

                    <button
                        onClick={handleCheckout}
                        style={{
                            width: '100%',
                            padding: '1rem',
                            background: cart.length > 0 ? 'var(--color-accent)' : 'var(--color-text-muted)',
                            color: 'white',
                            fontWeight: '600',
                            borderRadius: 'var(--radius-md)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.5rem',
                            cursor: (cart.length > 0 && !processing) ? 'pointer' : 'not-allowed',
                            opacity: (cart.length > 0 && !processing) ? 1 : 0.7
                        }}
                        disabled={cart.length === 0 || processing}
                    >
                        <CreditCard size={20} />
                        {processing ? 'Procesando...' : 'Procesar Pago'}
                    </button>
                </div>
            </div>

            {/* Editing Price Modal */}
            {editingPriceKey && (
                <div style={{
                    position: 'fixed', inset: 0, zIndex: 110,
                    background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(5px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                    <div className="glass-panel" style={{ width: '300px', padding: '1.5rem', borderRadius: 'var(--radius-lg)', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)' }}>
                        <h3 style={{ fontSize: '1rem', marginBottom: '1rem' }}>Editar Precio Unitario</h3>
                        <input
                            autoFocus
                            type="number"
                            step="0.01"
                            value={tempPrice}
                            onChange={e => setTempPrice(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && savePrice()}
                            style={{ width: '100%', padding: '0.75rem', marginBottom: '1rem', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', color: 'white' }}
                        />
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button onClick={() => setEditingPriceKey(null)} style={{ flex: 1, padding: '0.5rem', background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: 'white', borderRadius: '4px', cursor: 'pointer' }}>Cancelar</button>
                            <button onClick={savePrice} style={{ flex: 1, padding: '0.5rem', background: 'var(--color-primary)', border: 'none', color: 'white', borderRadius: '4px', cursor: 'pointer' }}>Guardar</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Package Selection Modal */}
            {packSelectionProduct && (
                <div style={{
                    position: 'fixed', inset: 0, zIndex: 100,
                    background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(5px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                    <div className="glass-panel" style={{
                        width: '100%', maxWidth: '400px',
                        padding: '1.5rem', borderRadius: 'var(--radius-lg)',
                        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <h3 style={{ fontSize: '1.1rem', fontWeight: '700' }}>Seleccionar Presentación</h3>
                            <button onClick={() => setPackSelectionProduct(null)} style={{ background: 'transparent', color: 'var(--color-text-secondary)', border: 'none', cursor: 'pointer' }}>
                                <X size={20} />
                            </button>
                        </div>
                        <p style={{ marginBottom: '1rem', color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>
                            {packSelectionProduct.name}
                        </p>

                        <div style={{ display: 'grid', gap: '0.75rem' }}>
                            {packSelectionProduct.packages.map(pkg => (
                                <button
                                    key={pkg.id}
                                    onClick={() => addItemToCart(packSelectionProduct, pkg)}
                                    style={{
                                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                        padding: '1rem',
                                        background: 'rgba(15, 23, 42, 0.5)',
                                        border: '1px solid rgba(255,255,255,0.1)',
                                        borderRadius: '8px',
                                        color: 'white',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s',
                                        textAlign: 'left'
                                    }}
                                    onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--color-primary)'}
                                    onMouseOut={(e) => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'}
                                >
                                    <span style={{ fontWeight: '500' }}>{pkg.name}</span>
                                    <span style={{ color: 'var(--color-accent)', fontWeight: 'bold' }}>${pkg.price.toFixed(2)}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default POS;
