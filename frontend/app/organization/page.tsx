'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { OrgNode } from '@/types';
import Link from 'next/link';

const ROLE_COLORS: Record<string, string> = {
  SUPER_ADMIN: '#f59e0b',
  HR_MANAGER: '#6366f1',
  EMPLOYEE: '#10b981',
};

const DEPT_COLORS: Record<string, string> = {
  Engineering: '#6366f1', HR: '#ec4899', Finance: '#f59e0b',
  Marketing: '#06b6d4', Operations: '#8b5cf6', Product: '#10b981',
  Design: '#ef4444', Sales: '#84cc16',
};

function OrgNodeCard({ node, depth = 0 }: { node: OrgNode; depth?: number }) {
  const [expanded, setExpanded] = useState(depth < 2);
  const hasChildren = node.children.length > 0;
  const roleColor = ROLE_COLORS[node.role] || '#6366f1';
  const deptColor = DEPT_COLORS[node.department] || '#6366f1';

  return (
    <div style={{ marginLeft: depth === 0 ? 0 : '2rem' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0', marginBottom: '0.5rem' }}>
        {depth > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginRight: '0.5rem', paddingTop: '1rem' }}>
            <div style={{ width: 1, height: 16, background: 'var(--border)' }} />
            <div style={{ width: 16, height: 1, background: 'var(--border)' }} />
          </div>
        )}
        <div
          className="org-node-card"
          style={{ position: 'relative', overflow: 'hidden' }}
        >
          <div style={{ position: 'absolute', top: 0, left: 0, width: 3, height: '100%', background: roleColor, borderRadius: '12px 0 0 12px' }} />
          <div style={{ paddingLeft: '0.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                  <Link href={`/employees/${node.id}`} style={{ color: 'inherit', textDecoration: 'none' }}
                    onMouseEnter={e => (e.currentTarget.style.color = '#6366f1')}
                    onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-primary)')}>
                    {node.name}
                  </Link>
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.1rem' }}>{node.designation}</div>
                <div style={{ display: 'flex', gap: '0.375rem', marginTop: '0.4rem', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '0.65rem', fontWeight: 600, padding: '0.1rem 0.5rem', borderRadius: 99, background: `${deptColor}20`, color: deptColor }}>{node.department}</span>
                  <span style={{ fontSize: '0.65rem', fontWeight: 600, padding: '0.1rem 0.5rem', borderRadius: 99, background: `${roleColor}20`, color: roleColor }}>{node.role.replace('_', ' ')}</span>
                  <span style={{ fontSize: '0.65rem', fontWeight: 600, padding: '0.1rem 0.5rem', borderRadius: 99, background: node.status === 'ACTIVE' ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)', color: node.status === 'ACTIVE' ? '#10b981' : '#ef4444' }}>{node.status}</span>
                </div>
              </div>
              {hasChildren && (
                <button
                  onClick={() => setExpanded(!expanded)}
                  style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 8, width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text-secondary)', flexShrink: 0, transition: 'all 0.2s' }}
                >
                  <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" style={{ transform: expanded ? 'rotate(0deg)' : 'rotate(-90deg)', transition: 'transform 0.2s' }}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
              )}
            </div>
            {hasChildren && (
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.375rem' }}>
                {node.children.length} direct report{node.children.length !== 1 ? 's' : ''}
              </div>
            )}
          </div>
        </div>
      </div>

      {hasChildren && expanded && (
        <div style={{ borderLeft: '1px dashed var(--border)', marginLeft: '1.5rem', paddingLeft: '0.5rem' }}>
          {node.children.map(child => (
            <OrgNodeCard key={child.id} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function OrgPage() {
  const [tree, setTree] = useState<OrgNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get('/organization/tree').then(({ data }) => setTree(data.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const filterTree = (nodes: OrgNode[], q: string): OrgNode[] => {
    if (!q) return nodes;
    return nodes.reduce((acc: OrgNode[], node) => {
      const match = node.name.toLowerCase().includes(q.toLowerCase()) || node.designation.toLowerCase().includes(q.toLowerCase());
      const filteredChildren = filterTree(node.children, q);
      if (match || filteredChildren.length > 0) {
        acc.push({ ...node, children: filteredChildren });
      }
      return acc;
    }, []);
  };

  const filtered = filterTree(tree, search);
  const totalNodes = (nodes: OrgNode[]): number => nodes.reduce((sum, n) => sum + 1 + totalNodes(n.children), 0);

  return (
    <div>
      <div style={{ marginBottom: '1.75rem' }}>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-primary)' }}>Organization Chart</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{totalNodes(tree)} members across all teams</p>
      </div>

      {/* Legend + Search */}
      <div className="glass-card" style={{ padding: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          {Object.entries(ROLE_COLORS).map(([role, color]) => (
            <div key={role} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <div style={{ width: 10, height: 10, borderRadius: 2, background: color }} />
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{role.replace('_', ' ')}</span>
            </div>
          ))}
        </div>
        <div style={{ position: 'relative' }}>
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="var(--text-muted)" strokeWidth="2" style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input className="input-field" style={{ paddingLeft: '2.25rem', width: 220 }} placeholder="Search employee..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', paddingTop: '4rem' }}>
          <div style={{ width: 40, height: 40, borderRadius: '50%', border: '3px solid #6366f1', borderTopColor: 'transparent', animation: 'spin 0.8s linear infinite' }} />
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      ) : (
        <div className="glass-card" style={{ padding: '1.5rem', overflowX: 'auto' }}>
          {filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>No results found</div>
          ) : (
            filtered.map(node => <OrgNodeCard key={node.id} node={node} depth={0} />)
          )}
        </div>
      )}
    </div>
  );
}
