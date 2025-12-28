import React, { useState, useEffect } from 'react';
import { Save, User, Settings as SettingsIcon, Shield, Store, Plus, Trash2, Edit2, X, Check, Eye, EyeOff, FolderTree } from 'lucide-react';
import { userService, storeSettingsService } from '../services/settingsService';
import { catalogService } from '../services/catalogService';

const Settings = () => {
    const [activeSection, setActiveSection] = useState('store'); // store | users | catalogs

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', height: '100%', overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ padding: '0.75rem', background: 'rgba(99, 102, 241, 0.1)', borderRadius: '12px', color: 'var(--color-primary)' }}>
                    <SettingsIcon size={24} />
                </div>
                <div>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: '700' }}>Configuración</h2>
                    <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>Administra la empresa y usuarios</p>
                </div>
            </div>

            <div className="glass-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: 0 }}>
                {/* Tabs */}
                <div style={{ display: 'flex', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <TabButton
                        active={activeSection === 'store'}
                        onClick={() => setActiveSection('store')}
                        icon={<Store size={18} />}
                        label="Datos Empresa"
                    />
                    <TabButton
                        active={activeSection === 'users'}
                        onClick={() => setActiveSection('users')}
                        icon={<Shield size={18} />}
                        label="Gestión Usuarios"
                    />
                    <TabButton
                        active={activeSection === 'catalogs'}
                        onClick={() => setActiveSection('catalogs')}
                        icon={<FolderTree size={18} />}
                        label="Categorías"
                    />
                </div>

                <div style={{ flex: 1, overflow: 'auto', padding: '2rem' }}>
                    {activeSection === 'store' && <StoreSettingsForm />}
                    {activeSection === 'users' && <UsersManager />}
                    {activeSection === 'catalogs' && <CatalogsManager />}
                </div>
            </div>
        </div>
    );
};

const TabButton = ({ active, onClick, icon, label }) => (
    <button
        onClick={onClick}
        style={{
            display: 'flex', alignItems: 'center', gap: '0.5rem',
            padding: '1rem 2rem',
            background: active ? 'rgba(99, 102, 241, 0.1)' : 'transparent',
            color: active ? 'var(--color-primary)' : 'var(--color-text-secondary)',
            borderBottom: active ? '2px solid var(--color-primary)' : '2px solid transparent',
            fontWeight: active ? '600' : '500',
            cursor: 'pointer',
            transition: 'all 0.2s'
        }}
    >
        {icon}
        {label}
    </button>
);

const StoreSettingsForm = () => {
    const [settings, setSettings] = useState({
        store_name: '', address: '', phone: '', tax_id: '', tax_rate: 0.19, currency_symbol: '$', receipt_footer: ''
    });
    const [status, setStatus] = useState(null);

    useEffect(() => {
        loadSettings();
    }, []);

    const loadSettings = async () => {
        try {
            const data = await storeSettingsService.get();
            setSettings(data);
        } catch (error) {
            console.error("Error loading settings:", error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus(null);
        try {
            await storeSettingsService.update(settings);
            setStatus({ type: 'success', message: 'Configuración guardada correctamente' });
            setTimeout(() => setStatus(null), 3000);
        } catch (error) {
            console.error(error);
            setStatus({ type: 'error', message: 'Error al guardar cambios' });
        }
    };

    return (
        <form onSubmit={handleSubmit} style={{ maxWidth: '600px', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div className="section-title">Información General</div>

            <div className="form-group">
                <label>Nombre de la Ferretería</label>
                <input required type="text" value={settings.store_name} onChange={e => setSettings({ ...settings, store_name: e.target.value })} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                    <label>NIT / RUT</label>
                    <input type="text" value={settings.tax_id} onChange={e => setSettings({ ...settings, tax_id: e.target.value })} />
                </div>
                <div className="form-group">
                    <label>Teléfono</label>
                    <input type="text" value={settings.phone} onChange={e => setSettings({ ...settings, phone: e.target.value })} />
                </div>
            </div>

            <div className="form-group">
                <label>Dirección</label>
                <input type="text" value={settings.address} onChange={e => setSettings({ ...settings, address: e.target.value })} />
            </div>

            <div className="section-title" style={{ marginTop: '1rem' }}>Configuración Fiscal</div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                    <label>Impuesto (Decimal, ej: 0.19)</label>
                    <input type="number" step="0.01" value={settings.tax_rate} onChange={e => setSettings({ ...settings, tax_rate: parseFloat(e.target.value) })} />
                </div>
                <div className="form-group">
                    <label>Símbolo Moneda</label>
                    <input type="text" value={settings.currency_symbol} onChange={e => setSettings({ ...settings, currency_symbol: e.target.value })} />
                </div>
            </div>

            <div className="form-group">
                <label>Pie de Página (Recibos)</label>
                <input type="text" value={settings.receipt_footer} onChange={e => setSettings({ ...settings, receipt_footer: e.target.value })} />
            </div>

            <button type="submit" className="btn-primary" style={{ padding: '1rem', display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '1rem' }}>
                <Save size={20} />
                Guardar Cambios
            </button>

            {status && (
                <div style={{ padding: '1rem', borderRadius: '8px', background: status.type === 'success' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)', color: status.type === 'success' ? '#10b981' : '#ef4444', textAlign: 'center' }}>
                    {status.message}
                </div>
            )}

            <style>{`
                .section-title { font-size: 1.1rem; fontWeight: 600; color: var(--color-primary); border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 0.5rem; }
                .form-group label { display: block; font-size: 0.875rem; color: var(--color-text-secondary); margin-bottom: 0.5rem; }
                .form-group input { width: 100%; padding: 0.875rem; background: rgba(15, 23, 42, 0.5); border: 1px solid rgba(255,255,255,0.1); borderRadius: 8px; color: white; outline: none; }
                .form-group input:focus { border-color: var(--color-primary); }
                .btn-primary { background: var(--color-primary); color: white; border: none; borderRadius: 8px; font-weight: 600; cursor: pointer; }
            `}</style>
        </form>
    );
};

const UsersManager = () => {
    const [users, setUsers] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);

    useEffect(() => {
        loadUsers();
    }, []);

    const loadUsers = async () => {
        try {
            const data = await userService.getAll();
            setUsers(data);
        } catch (error) {
            console.error("Error loading users:", error);
        }
    };

    const handleSaveUser = async (userData) => {
        try {
            if (editingUser) {
                await userService.update(editingUser.id, userData);
            } else {
                await userService.create(userData);
            }
            loadUsers();
            setIsModalOpen(false);
            setEditingUser(null);
        } catch (error) {
            alert("Error al guardar usuario: " + (error.response?.data?.detail || "Error desconocido"));
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("¿Eliminar usuario?")) return;
        try {
            await userService.delete(id);
            setUsers(prev => prev.filter(u => u.id !== id));
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
                <button
                    onClick={() => { setIsModalOpen(true); setEditingUser(null); }}
                    className="btn-primary"
                    style={{ padding: '0.75rem 1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
                >
                    <Plus size={18} /> Nuevo Usuario
                </button>
            </div>

            <div style={{ display: 'grid', gap: '1rem' }}>
                {users.map(user => (
                    <div key={user.id} className="glass-card" style={{ padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <div style={{ width: '40px', height: '40px', background: 'rgba(255,255,255,0.1)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <User size={20} />
                            </div>
                            <div>
                                <div style={{ fontWeight: '600' }}>{user.username}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)', textTransform: 'uppercase' }}>{user.role}</div>
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button onClick={() => { setEditingUser(user); setIsModalOpen(true); }} style={{ padding: '0.5rem', background: 'rgba(255,255,255,0.05)', border: 'none', borderRadius: '6px', color: 'white', cursor: 'pointer' }}><Edit2 size={16} /></button>
                            <button onClick={() => handleDelete(user.id)} style={{ padding: '0.5rem', background: 'rgba(239, 68, 68, 0.1)', border: 'none', borderRadius: '6px', color: '#ef4444', cursor: 'pointer' }}><Trash2 size={16} /></button>
                        </div>
                    </div>
                ))}
            </div>

            {isModalOpen && (
                <UserModal
                    user={editingUser}
                    onClose={() => setIsModalOpen(false)}
                    onSave={handleSaveUser}
                />
            )}
        </div>
    );
};

const UserModal = ({ user, onClose, onSave }) => {
    const [formData, setFormData] = useState({ username: '', password: '', role: 'employee', is_active: true });

    useEffect(() => {
        if (user) {
            setFormData({ ...formData, username: user.username, role: user.role, is_active: user.is_active });
        }
    }, [user]);

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(5px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="glass-panel" style={{ width: '100%', maxWidth: '400px', padding: '2rem', borderRadius: '16px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)' }}>
                <h3 style={{ marginBottom: '1.5rem', fontWeight: 'bold', fontSize: '1.25rem' }}>{user ? 'Editar Usuario' : 'Nuevo Usuario'}</h3>
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div className="form-group">
                        <label>Usuario</label>
                        <input required type="text" value={formData.username} onChange={e => setFormData({ ...formData, username: e.target.value })} />
                    </div>
                    <div className="form-group">
                        <label>Contraseña {user && '(Dejar en blanco para no cambiar)'}</label>
                        <input type="password" value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} placeholder={user ? "*******" : ""} required={!user} />
                    </div>
                    <div className="form-group">
                        <label>Rol</label>
                        <select
                            value={formData.role}
                            onChange={e => setFormData({ ...formData, role: e.target.value })}
                            style={{ width: '100%', padding: '0.875rem', background: 'rgba(15, 23, 42, 0.5)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'white' }}
                        >
                            <option value="employee">Empleado</option>
                            <option value="admin">Administrador</option>
                        </select>
                    </div>

                    <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                        <button type="button" onClick={onClose} style={{ flex: 1, padding: '0.75rem', background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: 'white', borderRadius: '8px', cursor: 'pointer' }}>Cancelar</button>
                        <button type="submit" style={{ flex: 1, padding: '0.75rem', background: 'var(--color-primary)', border: 'none', color: 'white', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>Guardar</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const CatalogsManager = () => {
    const [categories, setCategories] = useState([]);
    const [newCategoryName, setNewCategoryName] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [editName, setEditName] = useState('');

    useEffect(() => {
        loadCategories();
    }, []);

    const loadCategories = async () => {
        try {
            const data = await catalogService.getCategories();
            setCategories(data);
        } catch (error) {
            console.error("Error loading categories:", error);
        }
    };

    const handleCreate = async () => {
        if (!newCategoryName.trim()) return;

        try {
            const response = await fetch('http://localhost:8000/categories', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({ name: newCategoryName, description: '' })
            });

            if (response.ok) {
                setNewCategoryName('');
                loadCategories();
            }
        } catch (error) {
            console.error("Error creating category:", error);
        }
    };

    const handleUpdate = async (id) => {
        if (!editName.trim()) return;

        try {
            const response = await fetch(`http://localhost:8000/categories/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({ name: editName })
            });

            if (response.ok) {
                setEditingId(null);
                loadCategories();
            }
        } catch (error) {
            console.error("Error updating category:", error);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("¿Eliminar esta categoría?")) return;

        try {
            const response = await fetch(`http://localhost:8000/categories/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
            });

            if (response.ok) {
                loadCategories();
            }
        } catch (error) {
            console.error("Error deleting category:", error);
        }
    };

    return (
        <div style={{ maxWidth: '600px' }}>
            <div className="section-title" style={{ marginBottom: '1.5rem' }}>Gestión de Categorías</div>

            {/* Create New */}
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem' }}>
                <input
                    type="text"
                    value={newCategoryName}
                    onChange={e => setNewCategoryName(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleCreate()}
                    placeholder="Nueva categoría..."
                    style={{
                        flex: 1,
                        padding: '0.75rem',
                        background: 'rgba(15, 23, 42, 0.5)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: '8px',
                        color: 'white'
                    }}
                />
                <button
                    onClick={handleCreate}
                    style={{
                        padding: '0.75rem 1.5rem',
                        background: 'var(--color-primary)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                    }}
                >
                    <Plus size={18} />
                    Agregar
                </button>
            </div>

            {/* List */}
            <div style={{ display: 'grid', gap: '0.75rem' }}>
                {categories.map(cat => (
                    <div key={cat.id} className="glass-card" style={{ padding: '1rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        {editingId === cat.id ? (
                            <>
                                <input
                                    autoFocus
                                    type="text"
                                    value={editName}
                                    onChange={e => setEditName(e.target.value)}
                                    onKeyDown={e => e.key === 'Enter' && handleUpdate(cat.id)}
                                    style={{
                                        flex: 1,
                                        padding: '0.5rem',
                                        background: 'rgba(15, 23, 42, 0.5)',
                                        border: '1px solid rgba(255,255,255,0.1)',
                                        borderRadius: '6px',
                                        color: 'white'
                                    }}
                                />
                                <button onClick={() => handleUpdate(cat.id)} style={{ padding: '0.5rem', background: 'rgba(16, 185, 129, 0.1)', border: 'none', borderRadius: '6px', color: '#10b981', cursor: 'pointer' }}>
                                    <Check size={16} />
                                </button>
                                <button onClick={() => setEditingId(null)} style={{ padding: '0.5rem', background: 'rgba(239, 68, 68, 0.1)', border: 'none', borderRadius: '6px', color: '#ef4444', cursor: 'pointer' }}>
                                    <X size={16} />
                                </button>
                            </>
                        ) : (
                            <>
                                <div style={{ flex: 1, fontWeight: '500' }}>{cat.name}</div>
                                <button onClick={() => { setEditingId(cat.id); setEditName(cat.name); }} style={{ padding: '0.5rem', background: 'rgba(255,255,255,0.05)', border: 'none', borderRadius: '6px', color: 'white', cursor: 'pointer' }}>
                                    <Edit2 size={16} />
                                </button>
                                <button onClick={() => handleDelete(cat.id)} style={{ padding: '0.5rem', background: 'rgba(239, 68, 68, 0.1)', border: 'none', borderRadius: '6px', color: '#ef4444', cursor: 'pointer' }}>
                                    <Trash2 size={16} />
                                </button>
                            </>
                        )}
                    </div>
                ))}
            </div>

            <style>{`
                .section-title { font-size: 1.1rem; fontWeight: 600; color: var(--color-primary); border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 0.5rem; }
            `}</style>
        </div>
    );
};

export default Settings;
