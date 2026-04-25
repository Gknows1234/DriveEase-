import { useState } from 'react';
import { userAPI } from '../../services/api';
import { Search, User } from 'lucide-react';

export default function CustomerLookup() {
  const [query, setQuery] = useState('');
  const [searchType, setSearchType] = useState('email');
  const [results, setResults] = useState<any[]>([]);
  const [searched, setSearched] = useState(false);

  const handleSearch = async () => {
    if (!query.trim()) return;
    try {
      const params = searchType === 'email' ? { email: query } : { license: query };
      const res = await userAPI.lookup(params);
      setResults(res.data.data.customers);
      setSearched(true);
    } catch (err) { console.error(err); }
  };

  return (
    <div style={{ maxWidth: '700px' }}>
      <h1 style={{ fontSize: '1.5rem', marginBottom: '2rem' }}>Customer <span style={{ color: 'var(--color-orange-400)' }}>Lookup</span></h1>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem' }}>
          {['email', 'license'].map(t => (
            <button key={t} onClick={() => setSearchType(t)}
              className={searchType === t ? 'btn-primary' : 'btn-secondary'}
              style={{ padding: '0.375rem 1rem', fontSize: '0.8rem', textTransform: 'capitalize' }}>
              Search by {t}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <input className="input" value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder={searchType === 'email' ? 'customer@example.com' : 'DL-XXX-XXX'}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()} />
          <button className="btn-primary" onClick={handleSearch}><Search size={18} /></button>
        </div>
      </div>

      {searched && (
        results.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {results.map(c => (
              <div key={c._id} className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'var(--color-navy-700)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <User size={22} color="var(--color-gray-400)" />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600 }}>{c.name}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--color-gray-400)' }}>{c.email}</div>
                  {c.licenseNumber && <div style={{ fontSize: '0.75rem', color: 'var(--color-gray-500)' }}>License: {c.licenseNumber}</div>}
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span className="badge badge-info">{c.loyaltyPoints} pts</span>
                  <span className={`badge badge-${c.isActive ? 'success' : 'error'}`} style={{ marginLeft: '0.5rem' }}>
                    {c.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
            <p style={{ color: 'var(--color-gray-400)' }}>No customers found</p>
          </div>
        )
      )}
    </div>
  );
}
