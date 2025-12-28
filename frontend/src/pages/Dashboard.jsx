import React, { useState, useEffect } from 'react'
import { LayoutDashboard, ShoppingCart, Package, Users, Settings } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { dashboardService } from '../services/dashboardService'

import Inventory from './Inventory';
import Customers from './Customers';
import POS from './POS';
import SettingsPage from './Settings';

const Dashboard = () => {
    const [activeTab, setActiveTab] = useState('dashboard')
    const [stats, setStats] = useState({ sales_today: 0, orders_today: 0, low_stock_products: 0 })
    const { logout, user } = useAuth()
    const navigate = useNavigate()

    useEffect(() => {
        if (activeTab === 'dashboard') {
            loadStats();
        }
    }, [activeTab]);

    const loadStats = async () => {
        try {
            const data = await dashboardService.getStats();
            setStats(data);
        } catch (error) {
            console.error("Error loading stats:", error);
        }
    };

    const handleLogout = () => {
        logout()
        navigate('/login')
    }

    return (
        <div style={{ display: 'flex', height: '100vh', flexDirection: 'row' }}>
            {/* Sidebar - Glassmorphism */}
            <aside className="glass-panel" style={{ width: '260px', padding: '2rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ width: '40px', height: '40px', background: 'var(--color-primary)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <span style={{ fontWeight: 'bold', color: 'white', fontSize: '1.2rem' }}>F</span>
                    </div>
                    <div>
                        <h1 style={{ fontSize: '1.25rem', fontWeight: '700', letterSpacing: '-0.5px' }}>Ferretería<span style={{ color: 'var(--color-primary)' }}>POS</span></h1>
                        <p style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>v1.0.0 Premium</p>
                    </div>
                </div>

                <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
                    <NavItem icon={<LayoutDashboard size={20} />} label="Dashboard" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
                    <NavItem icon={<ShoppingCart size={20} />} label="Punto de Venta" active={activeTab === 'pos'} onClick={() => setActiveTab('pos')} />
                    <NavItem icon={<Package size={20} />} label="Inventario" active={activeTab === 'inventory'} onClick={() => setActiveTab('inventory')} />
                    <NavItem icon={<Users size={20} />} label="Clientes" active={activeTab === 'customers'} onClick={() => setActiveTab('customers')} />
                </nav>

                <div style={{ marginTop: 'auto' }}>
                    <NavItem icon={<Settings size={20} />} label="Configuración" active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} />
                </div>
            </aside>

            {/* Main Content */}
            <main style={{ flex: 1, padding: '2rem', overflowY: 'auto', background: 'radial-gradient(circle at top right, #1e293b, #0f172a)' }}>
                {activeTab === 'dashboard' && (
                    <>
                        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
                            <div>
                                <h2 style={{ fontSize: '2rem', fontWeight: '700' }} className="text-gradient">Hola, {user?.username || 'Admin'}</h2>
                                <p style={{ color: 'var(--color-text-secondary)' }}>Hoy es {new Date().toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                            </div>

                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <button className="glass-card" onClick={handleLogout} style={{ padding: '0.75rem 1.5rem', color: 'white', fontWeight: '500' }}>
                                    Cerrar Sesión
                                </button>
                            </div>
                        </header>

                        {/* Dashboard Grid Demo */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem' }}>
                            <StatCard title="Ventas del Día" value={`$${stats.sales_today.toFixed(2)}`} trend="" />
                            <StatCard title="Pedidos" value={stats.orders_today} trend="" />
                            <StatCard title="Productos Bajos" value={stats.low_stock_products} trend="" isNegative={stats.low_stock_products > 0} />
                        </div>

                        <div style={{ marginTop: '3rem' }} className="glass-card">
                            <div style={{ padding: '2rem' }}>
                                <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Actividad Reciente</h3>
                                <p style={{ color: 'var(--color-text-secondary)' }}>Sistema actualizado: Datos en tiempo real conectados.</p>
                            </div>
                        </div>
                    </>
                )}

                {activeTab === 'pos' && <POS />}

                {activeTab === 'inventory' && <Inventory />}

                {activeTab === 'customers' && <Customers />}

                {activeTab === 'settings' && <SettingsPage />}
            </main>
        </div>
    )
}

function NavItem({ icon, label, active, onClick }) {
    return (
        <button
            onClick={onClick}
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                padding: '1rem',
                borderRadius: 'var(--radius-md)',
                color: active ? 'white' : 'var(--color-text-secondary)',
                background: active ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
                transition: 'all var(--transition-base)',
                width: '100%',
                textAlign: 'left'
            }}
        >
            <span style={{ color: active ? 'var(--color-primary)' : 'inherit' }}>{icon}</span>
            <span style={{ fontWeight: active ? '600' : '400' }}>{label}</span>
        </button>
    )
}

function StatCard({ title, value, trend, isNegative }) {
    return (
        <div className="glass-card" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginBottom: '0.5rem' }}>{title}</h3>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--color-text-primary)' }}>{value}</span>
                <span style={{
                    fontSize: '0.875rem',
                    fontWeight: '600',
                    color: isNegative ? 'var(--color-danger)' : 'var(--color-accent)',
                    background: isNegative ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)',
                    padding: '0.25rem 0.5rem',
                    borderRadius: '2rem'
                }}>
                    {trend}
                </span>
            </div>
        </div>
    )
}

export default Dashboard
