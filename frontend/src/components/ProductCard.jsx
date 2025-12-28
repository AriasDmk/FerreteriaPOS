import React from 'react';
import { Plus } from 'lucide-react';

export const ProductCard = ({ product, onAdd }) => {
    return (
        <div className="glass-card" style={{
            padding: '1rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem',
            position: 'relative',
            overflow: 'hidden'
        }}>
            <div style={{
                height: '100px',
                background: 'rgba(255,255,255,0.05)',
                borderRadius: 'var(--radius-md)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '0.5rem'
            }}>
                {/* Placeholder for image */}
                <span style={{ fontSize: '2rem', color: 'var(--color-text-muted)' }}>🔨</span>
            </div>

            <div>
                <h3 style={{ fontSize: '0.9rem', fontWeight: '600', color: 'var(--color-text-primary)' }}>{product.name}</h3>
                <p style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>Code: {product.code}</p>
            </div>

            <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontWeight: '700', color: 'var(--color-accent)' }}>${product.price.toFixed(2)}</span>
                <button
                    onClick={() => onAdd(product)}
                    style={{
                        background: 'var(--color-primary)',
                        color: 'white',
                        borderRadius: '50%',
                        width: '32px',
                        height: '32px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'transform 0.1s'
                    }}
                    onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.95)'}
                    onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}
                >
                    <Plus size={18} />
                </button>
            </div>
        </div>
    );
};
