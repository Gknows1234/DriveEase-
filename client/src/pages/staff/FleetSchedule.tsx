import { useState, useEffect, useMemo } from 'react';
import { vehicleAPI, bookingAPI, maintenanceAPI } from '../../services/api';
import { motion } from 'framer-motion';
import { Calendar, ChevronLeft, ChevronRight, Info } from 'lucide-react';
import toast from 'react-hot-toast';

export default function FleetSchedule() {
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [maintenance, setMaintenance] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Schedule state (current view month)
  const [viewDate, setViewDate] = useState(new Date());
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  const fetchSchedule = async () => {
    setLoading(true);
    try {
      const startDate = new Date(year, month, 1).toISOString();
      const endDate = new Date(year, month + 1, 0).toISOString();

      const [vRes, bRes, mRes] = await Promise.all([
        vehicleAPI.getVehicles({ limit: 50 }),
        bookingAPI.getSchedule({ startDate, endDate }),
        maintenanceAPI.getUpcoming()
      ]);

      setVehicles(vRes.data.data.vehicles || []);
      setBookings(bRes.data.data.bookings || []);
      setMaintenance(mRes.data.data.logs || []);
    } catch (err: any) {
      toast.error('Failed to load schedule');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchSchedule();
  }, [viewDate]);

  const changeMonth = (offset: number) => {
    setViewDate(new Date(year, month + offset, 1));
  };

  // Helper to check if a booking overlaps with a specific day
  const getBookingForDay = (vehicleId: string, day: number) => {
    const checkDate = new Date(year, month, day);
    return bookings.find(b => {
      if (b.vehicleId?._id !== vehicleId) return false;
      const start = new Date(b.startDate);
      const end = new Date(b.endDate);
      // Normalized to midnight for day comparison
      const check = new Date(checkDate.setHours(0,0,0,0));
      const s = new Date(new Date(start).setHours(0,0,0,0));
      const e = new Date(new Date(end).setHours(0,0,0,0));
      return check >= s && check <= e;
    });
  };

  const getMaintenanceForDay = (vehicleId: string, day: number) => {
    const checkDate = new Date(year, month, day);
    // 1. Current status check
    const v = vehicles.find(veh => veh._id === vehicleId);
    if (v?.status === 'maintenance') {
        const today = new Date();
        if (checkDate.toDateString() === today.toDateString()) return { type: 'active-maintenance' };
    }
    // 2. Log check
    const log = maintenance.find(l => {
        if (l.vehicleId?._id !== vehicleId) return false;
        const start = new Date(l.date);
        const end = l.nextDueDate ? new Date(l.nextDueDate) : start;
        const check = new Date(checkDate.setHours(0,0,0,0));
        const s = new Date(new Date(start).setHours(0,0,0,0));
        const e = new Date(new Date(end).setHours(0,0,0,0));
        return check >= s && check <= e;
    });
    return log ? { type: 'scheduled-maintenance', log } : null;
  };

  if (loading && vehicles.length === 0) return <div className="skeleton" style={{ height: '500px' }} />;

  return (
    <div style={{ maxWidth: '100%', overflow: 'hidden' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>Fleet <span style={{ color: 'var(--color-orange-400)' }}>Schedule</span></h1>
          <p style={{ color: 'var(--color-gray-400)', fontSize: '0.875rem' }}>Manage vehicle availability and blocking</p>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: 'var(--color-navy-900)', padding: '0.5rem 1rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-navy-700)' }}>
          <button onClick={() => changeMonth(-1)} className="btn-ghost" style={{ padding: '0.25rem' }}><ChevronLeft size={20} /></button>
          <span style={{ fontWeight: 700, minWidth: '140px', textAlign: 'center' }}>
            {viewDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
          </span>
          <button onClick={() => changeMonth(1)} className="btn-ghost" style={{ padding: '0.25rem' }}><ChevronRight size={20} /></button>
        </div>
      </header>

      {/* Legend */}
      <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '1.5rem', fontSize: '0.75rem', color: 'var(--color-gray-400)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><div style={{ width: 12, height: 12, borderRadius: 2, background: 'var(--color-orange-500)' }} /> Active Rental</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><div style={{ width: 12, height: 12, borderRadius: 2, background: '#3b82f6' }} /> Confirmed Booking</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><div style={{ width: 12, height: 12, borderRadius: 2, background: 'var(--color-error)' }} /> Maintenance/Blocked</div>
      </div>

      <div className="card" style={{ padding: 0, overflowX: 'auto', border: '1px solid var(--color-navy-700)' }}>
        <table style={{ borderCollapse: 'collapse', width: '100%', minWidth: '1000px' }}>
          <thead>
            <tr style={{ background: 'var(--color-navy-900)' }}>
              <th style={{ width: '200px', textAlign: 'left', padding: '1rem', borderRight: '1px solid var(--color-navy-700)', position: 'sticky', left: 0, zIndex: 10, background: 'var(--color-navy-900)' }}>Vehicle</th>
              {days.map(d => (
                <th key={d} style={{ padding: '0.5rem', fontSize: '0.7rem', textAlign: 'center', borderRight: '1px solid var(--color-navy-800)', minWidth: '30px' }}>
                  {d}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {vehicles.map(v => (
              <tr key={v._id} style={{ borderTop: '1px solid var(--color-navy-800)' }}>
                <td style={{ padding: '0.75rem 1rem', borderRight: '1px solid var(--color-navy-700)', position: 'sticky', left: 0, zIndex: 10, background: 'var(--color-navy-950)' }}>
                  <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{v.make} {v.model}</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--color-gray-500)' }}>{v.year} · {v.type}</div>
                </td>
                {days.map(day => {
                  const booking = getBookingForDay(v._id, day);
                  const maint = getMaintenanceForDay(v._id, day);
                  
                  let bgColor = 'transparent';
                  let title = '';
                  
                  if (maint) {
                    bgColor = 'var(--color-error)';
                    title = 'Maintenance';
                  } else if (booking) {
                    bgColor = booking.status === 'active' ? 'var(--color-orange-500)' : '#3b82f6';
                    title = `${booking.status === 'active' ? '🔴 Rented' : '📅 Booked'}: ${booking.customerId?.name}`;
                  }

                  return (
                    <td key={day} title={title} style={{ padding: 0, height: '40px', borderRight: '1px solid var(--color-navy-800)', position: 'relative' }}>
                      {(booking || maint) && (
                        <div style={{ 
                          position: 'absolute', 
                          top: '15%', 
                          left: '-1px', 
                          right: '-1px', 
                          bottom: '15%', 
                          background: bgColor,
                          zIndex: 1,
                          opacity: 0.8
                        }} />
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ marginTop: '1.5rem', padding: '1rem', background: 'rgba(59,130,246,0.1)', borderRadius: 'var(--radius-lg)', display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
        <Info size={18} color="#3b82f6" style={{ marginTop: 2 }} />
        <p style={{ fontSize: '0.875rem', color: 'var(--color-gray-300)', lineHeight: 1.5 }}>
          <strong>Tip:</strong> Hover over colored blocks to see booking details. Blue blocks are upcoming rentals, 
          orange are currently out with customers, and red are blocked for repairs or status-based maintenance.
        </p>
      </div>
    </div>
  );
}
