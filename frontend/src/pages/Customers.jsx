import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X, Search, Users, AlertCircle, CheckCircle, Smartphone, MapPin, Mail, CreditCard } from 'lucide-react';
import { customerService } from '../services/customerService';

const Customers = () => {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentCustomer, setCurrentCustomer] = useState(null);
    const [status, setStatus] = useState(null);

    useEffect(() => {
        loadCustomers();
    }, []);

    const loadCustomers = async () => {
        try {
            const data = await customerService.getAll();
            setCustomers(data);
        } catch (error) {
            console.error("Error loading customers:", error);
            setStatus({ type: 'error', message: 'Error cargando clientes' });
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('¿Estás seguro de eliminar este cliente?')) return;

        try {
            await customerService.delete(id);
            setCustomers(prev => prev.filter(c => c.id !== id));
            setStatus({ type: 'success', message: 'Cliente eliminado' });
        } catch (error) {
            console.error("Error deleting customer:", error);
            setStatus({ type: 'error', message: 'Error al eliminar cliente' });
        }
    };

    const handleSave = async (customerData) => {
        try {
            if (currentCustomer) {
                // Update
                const updated = await customerService.update(currentCustomer.id, customerData);
                setCustomers(prev => prev.map(c => c.id === updated.id ? updated : c));
                setStatus({ type: 'success', message: 'Cliente actualizado' });
            } else {
                // Create
                const created = await customerService.create(customerData);
                setCustomers(prev => [...prev, created]);
                setStatus({ type: 'success', message: 'Cliente registrado' });
            }
            setIsModalOpen(false);
            setCurrentCustomer(null);
        } catch (error) {
            console.error("Error saving customer:", error);
            const msg = error.response?.data?.detail || 'Error al guardar cliente';
            setStatus({ type: 'error', message: msg });
        }
    };

    const openModal = (customer = null) => {
        setCurrentCustomer(customer);
        setIsModalOpen(true);
        setStatus(null);
    };

    const filteredCustomers = customers.filter(c =>
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.document_id.includes(searchTerm)
    );

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', height: '100%', overflow: 'hidden' }}>

            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ padding: '0.75rem', background: 'rgba(99, 102, 241, 0.1)', borderRadius: '12px', color: 'var(--color-primary)' }}>
                        <Users size={24} />
                    </div>
                    <div>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: '700' }}>Clientes</h2>
                        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>Directorio de clientes y empresas</p>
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
                    Nuevo Cliente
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
                            placeholder="Buscar por nombre o documento..."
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

                {/* Grid */}
                <div style={{ flex: 1, overflow: 'auto', padding: '1.5rem' }}>
                    {loading ? (
                        <div style={{ textAlign: 'center', color: 'var(--color-text-secondary)' }}>Cargando clientes...</div>
                    ) : filteredCustomers.length === 0 ? (
                        <div style={{ textAlign: 'center', color: 'var(--color-text-secondary)' }}>No se encontraron clientes</div>
                    ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                            {filteredCustomers.map(customer => (
                                <div key={customer.id} className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', position: 'relative' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                                        <div>
                                            <h3 style={{ fontWeight: '600', fontSize: '1.1rem' }}>{customer.name}</h3>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-text-secondary)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                                                <CreditCard size={14} />
                                                <span>{customer.document_id}</span>
                                            </div>
                                        </div>
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            <button onClick={() => openModal(customer)} className="action-btn" title="Editar"><Edit2 size={16} /></button>
                                            <button onClick={() => handleDelete(customer.id)} className="action-btn delete" title="Eliminar"><Trash2 size={16} /></button>
                                        </div>
                                    </div>

                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.9rem', color: 'var(--color-text-primary)' }}>
                                        {customer.phone && (
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                <Smartphone size={16} color="var(--color-primary)" />
                                                {customer.phone}
                                            </div>
                                        )}
                                        {customer.email && (
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                <Mail size={16} color="var(--color-primary)" />
                                                {customer.email}
                                            </div>
                                        )}
                                        {customer.address && (
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                <MapPin size={16} color="var(--color-primary)" />
                                                {customer.address}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Modal */}
            {isModalOpen && (
                <CustomerModal
                    customer={currentCustomer}
                    onClose={() => setIsModalOpen(false)}
                    onSave={handleSave}
                />
            )}
        </div>
    );
};

// Sub-components
const CustomerModal = ({ customer, onClose, onSave }) => {
    const [formData, setFormData] = useState({
        document_id: '',
        name: '',
        email: '',
        phone: '',
        address: ''
    });

    useEffect(() => {
        if (customer) {
            setFormData({
                document_id: customer.document_id,
                name: customer.name,
                email: customer.email || '',
                phone: customer.phone || '',
                address: customer.address || ''
            });
        }
    }, [customer]);

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <div style={{
            position: 'fixed', inset: 0, zIndex: 100,
            background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(5px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
            <div className="glass-panel" style={{
                width: '100%', maxWidth: '500px',
                padding: '2rem',
                borderRadius: 'var(--radius-lg)',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: '700' }}>{customer ? 'Editar Cliente' : 'Nuevo Cliente'}</h3>
                    <button onClick={onClose} style={{ background: 'transparent', color: 'var(--color-text-secondary)', border: 'none', cursor: 'pointer' }}>
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div className="form-group">
                        <label>Documento (CC/NIT)</label>
                        <input required type="text" value={formData.document_id} onChange={e => setFormData({ ...formData, document_id: e.target.value })} placeholder="Ej. 1234567890" disabled={!!customer} />
                    </div>

                    <div className="form-group">
                        <label>Nombre / Razón Social</label>
                        <input required type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="Ej. Juan Pérez" />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div className="form-group">
                            <label>Teléfono</label>
                            <input type="text" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} placeholder="(300) 123 4567" />
                        </div>
                        <div className="form-group">
                            <label>Email</label>
                            <input type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} placeholder="juan@mail.com" />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Dirección</label>
                        <input type="text" value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })} placeholder="Ej. Calle 123 # 45-67" />
                    </div>

                    <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                        <button type="button" onClick={onClose} className="btn-secondary" style={{ flex: 1, padding: '1rem', borderRadius: 'var(--radius-md)', background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: 'white', cursor: 'pointer' }}>Cancelar</button>
                        <button type="submit" className="btn-primary" style={{ flex: 1, padding: '1rem', borderRadius: 'var(--radius-md)', background: 'var(--color-primary)', color: 'white', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}>Guardar</button>
                    </div>
                </form>
            </div>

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

export default Customers;
