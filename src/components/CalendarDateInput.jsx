import React, { useState, useEffect, useRef } from 'react';
import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];
const WEEK_DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function isoToParts(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return { dd: '', mm: '', yyyy: '' };
  const [yyyy, mm, dd] = iso.split('-');
  return { dd, mm, yyyy };
}

function isValidDateParts(day, month, year, minYear) {
  if (year < minYear || month < 1 || month > 12 || day < 1) return false;
  const maxDay = new Date(year, month, 0).getDate();
  return day <= maxDay;
}

/**
 * Product-level segmented DD-MM-YYYY input with a custom calendar popover.
 * Each segment (DD, MM, YYYY) is independent so backspacing never shifts digits
 * across segments. Supports 1-digit day/month (auto-padded with 0), rejects
 * incomplete/invalid years (< 4 digits or < minYear), and restricts calendar years >= minYear.
 */
export default function CalendarDateInput({
  label,
  value = '',
  onChange = () => { },
  minYear = 2026,
  minDate = '',
  maxDate = ''
}) {
  const containerRef = useRef(null);
  const ddRef = useRef(null);
  const mmRef = useRef(null);
  const yyyyRef = useRef(null);

  const [isOpen, setIsOpen] = useState(false);
  const [parts, setParts] = useState(() => isoToParts(value));
  const [inputError, setInputError] = useState('');

  const today = new Date();
  const defaultYear = Math.max(minYear, today.getFullYear());
  const defaultMonth = today.getFullYear() >= minYear ? today.getMonth() : 0;

  const [viewYear, setViewYear] = useState(() => {
    if (value && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return Math.max(minYear, Number(value.slice(0, 4)));
    }
    return defaultYear;
  });
  const [viewMonth, setViewMonth] = useState(() => {
    if (value && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return Number(value.slice(5, 7)) - 1;
    }
    return defaultMonth;
  });

  useEffect(() => {
    const next = isoToParts(value);
    if (value) {
      setParts(next);
      setInputError('');
      const y = Number(next.yyyy);
      const m = Number(next.mm) - 1;
      if (y >= minYear) {
        setViewYear(y);
        setViewMonth(m);
      }
    } else if (!parts.dd && !parts.mm && !parts.yyyy) {
      setInputError('');
    }
  }, [value, minYear]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
        padSingleDigitsOnLeave();
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleOutside);
      document.addEventListener('keydown', handleEsc);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [isOpen, parts]);

  const effectiveMinIso = minDate && minDate >= `${minYear}-01-01` ? minDate : `${minYear}-01-01`;
  const maxYearOption = Math.max(defaultYear + 5, 2030);
  const yearOptions = [];
  for (let y = minYear; y <= maxYearOption; y++) {
    yearOptions.push(y);
  }

  const evaluateParts = (nextParts) => {
    const { dd, mm, yyyy } = nextParts;
    const anyFilled = Boolean(dd || mm || yyyy);
    if (!anyFilled) {
      setInputError('');
      onChange('', { isValid: true, error: '' });
      return;
    }

    // Require non-empty day & month (1 or 2 digits), and full 4-digit year
    if (!dd || !mm || yyyy.length < 4) {
      const msg = 'Date format not correct (DD-MM-YYYY)';
      setInputError(yyyy.length > 0 && yyyy.length < 4 ? msg : '');
      onChange('', { isValid: false, error: msg });
      return;
    }

    const day = Number(dd);
    const month = Number(mm);
    const year = Number(yyyy);

    if (year < minYear) {
      const msg = `Year must be ${minYear} or later`;
      setInputError(msg);
      onChange('', { isValid: false, error: msg });
      return;
    }

    if (!isValidDateParts(day, month, year, minYear)) {
      const msg = 'Date format not correct';
      setInputError(msg);
      onChange('', { isValid: false, error: msg });
      return;
    }

    const iso = `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    if (effectiveMinIso && iso < effectiveMinIso) {
      const msg = `Must be on/after ${effectiveMinIso.split('-').reverse().join('-')}`;
      setInputError(msg);
      onChange('', { isValid: false, error: msg });
      return;
    }
    if (maxDate && iso > maxDate) {
      const msg = `Must be on/before ${maxDate.split('-').reverse().join('-')}`;
      setInputError(msg);
      onChange('', { isValid: false, error: msg });
      return;
    }

    setInputError('');
    setViewYear(year);
    setViewMonth(month - 1);
    onChange(iso, { isValid: true, error: '' });
  };

  const padSingleDigitsOnLeave = (targetParts = parts) => {
    let changed = false;
    const padded = { ...targetParts };
    if (padded.dd.length === 1 && Number(padded.dd) >= 1) {
      padded.dd = `0${padded.dd}`;
      changed = true;
    }
    if (padded.mm.length === 1 && Number(padded.mm) >= 1) {
      padded.mm = `0${padded.mm}`;
      changed = true;
    }
    if (changed) {
      setParts(padded);
      evaluateParts(padded);
    }
  };

  const handleSegmentChange = (seg, raw) => {
    const digits = raw.replace(/\D/g, '');
    const maxLen = seg === 'yyyy' ? 4 : 2;
    const val = digits.slice(0, maxLen);

    const next = { ...parts, [seg]: val };
    setParts(next);
    evaluateParts(next);

    // Auto-advance to next segment when filled
    if (seg === 'dd' && val.length === 2) {
      mmRef.current?.focus();
      mmRef.current?.select();
    } else if (seg === 'mm' && val.length === 2) {
      yyyyRef.current?.focus();
      yyyyRef.current?.select();
    }
  };

  const handleSegmentKeyDown = (seg, e) => {
    if (e.key === 'Backspace' && parts[seg].length === 0) {
      if (seg === 'mm') {
        e.preventDefault();
        ddRef.current?.focus();
      } else if (seg === 'yyyy') {
        e.preventDefault();
        mmRef.current?.focus();
      }
    } else if (e.key === 'ArrowRight' && e.target.selectionStart === parts[seg].length) {
      if (seg === 'dd') mmRef.current?.focus();
      else if (seg === 'mm') yyyyRef.current?.focus();
    } else if (e.key === 'ArrowLeft' && e.target.selectionStart === 0) {
      if (seg === 'mm') ddRef.current?.focus();
      else if (seg === 'yyyy') mmRef.current?.focus();
    } else if (e.key === '-' || e.key === '/') {
      e.preventDefault();
      padSingleDigitsOnLeave();
      if (seg === 'dd') mmRef.current?.focus();
      else if (seg === 'mm') yyyyRef.current?.focus();
    }
  };

  const handlePaste = (e) => {
    const text = e.clipboardData.getData('text') || '';
    const match = text.trim().match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
    if (match) {
      e.preventDefault();
      const next = {
        dd: match[1].padStart(2, '0'),
        mm: match[2].padStart(2, '0'),
        yyyy: match[3]
      };
      setParts(next);
      evaluateParts(next);
    }
  };

  const handleClear = () => {
    const empty = { dd: '', mm: '', yyyy: '' };
    setParts(empty);
    setInputError('');
    onChange('', { isValid: true, error: '' });
  };

  const handlePrevMonth = () => {
    if (viewYear === minYear && viewMonth === 0) return;
    if (viewMonth === 0) {
      setViewYear(y => Math.max(minYear, y - 1));
      setViewMonth(11);
    } else {
      setViewMonth(m => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewYear === maxYearOption && viewMonth === 11) return;
    if (viewMonth === 11) {
      setViewYear(y => Math.min(maxYearOption, y + 1));
      setViewMonth(0);
    } else {
      setViewMonth(m => m + 1);
    }
  };

  const handleSelectDay = (day) => {
    const dd = String(day).padStart(2, '0');
    const mm = String(viewMonth + 1).padStart(2, '0');
    const yyyy = String(viewYear).padStart(4, '0');
    const iso = `${yyyy}-${mm}-${dd}`;
    if (effectiveMinIso && iso < effectiveMinIso) return;
    if (maxDate && iso > maxDate) return;
    setParts({ dd, mm, yyyy });
    setInputError('');
    onChange(iso, { isValid: true, error: '' });
    setIsOpen(false);
  };

  const handleToday = () => {
    const now = new Date();
    const y = Math.max(minYear, now.getFullYear());
    const m = now.getFullYear() >= minYear ? now.getMonth() : 0;
    const d = now.getFullYear() >= minYear ? now.getDate() : 1;
    const dd = String(d).padStart(2, '0');
    const mm = String(m + 1).padStart(2, '0');
    const yyyy = String(y).padStart(4, '0');
    const iso = `${yyyy}-${mm}-${dd}`;
    if (effectiveMinIso && iso < effectiveMinIso) {
      setViewYear(Number(effectiveMinIso.slice(0, 4)));
      setViewMonth(Number(effectiveMinIso.slice(5, 7)) - 1);
      return;
    }
    setViewYear(y);
    setViewMonth(m);
    setParts({ dd, mm, yyyy });
    setInputError('');
    onChange(iso, { isValid: true, error: '' });
    setIsOpen(false);
  };

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const todayIso = `${String(today.getFullYear()).padStart(4, '0')}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const isAtMinMonth = viewYear === minYear && viewMonth === 0;
  const hasAnyText = Boolean(parts.dd || parts.mm || parts.yyyy);

  const segmentStyle = (widthPx) => ({
    border: 'none',
    outline: 'none',
    fontSize: '0.84rem',
    fontWeight: '600',
    fontFamily: 'var(--mono)',
    color: '#0f172a',
    backgroundColor: 'transparent',
    width: `${widthPx}px`,
    textAlign: 'center',
    padding: '0.1rem 0'
  });

  return (
    <div ref={containerRef} style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
      {label && (
        <label style={{ fontSize: '0.72rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          {label}
        </label>
      )}

      <div
        onClick={() => setIsOpen(true)}
        style={{
          display: 'flex',
          alignItems: 'center',
          backgroundColor: '#ffffff',
          border: `1px solid ${inputError ? '#ef4444' : isOpen ? '#6366f1' : '#cbd5e1'}`,
          borderRadius: '8px',
          padding: '0.32rem 0.55rem',
          gap: '0.25rem',
          minWidth: '175px',
          boxShadow: isOpen ? '0 0 0 3px rgba(99, 102, 241, 0.14)' : 'none',
          transition: 'border-color 0.15s ease, box-shadow 0.15s ease'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1px' }} onPaste={handlePaste}>
          <input
            ref={ddRef}
            type="text"
            inputMode="numeric"
            value={parts.dd}
            onChange={(e) => handleSegmentChange('dd', e.target.value)}
            onKeyDown={(e) => handleSegmentKeyDown('dd', e)}
            onBlur={() => padSingleDigitsOnLeave()}
            onFocus={() => setIsOpen(true)}
            placeholder="DD"
            maxLength={2}
            aria-label={`${label || 'Date'} Day`}
            style={segmentStyle(24)}
          />
          <span style={{ color: '#94a3b8', fontWeight: '700', fontFamily: 'var(--mono)', userSelect: 'none' }}>-</span>
          <input
            ref={mmRef}
            type="text"
            inputMode="numeric"
            value={parts.mm}
            onChange={(e) => handleSegmentChange('mm', e.target.value)}
            onKeyDown={(e) => handleSegmentKeyDown('mm', e)}
            onBlur={() => padSingleDigitsOnLeave()}
            onFocus={() => setIsOpen(true)}
            placeholder="MM"
            maxLength={2}
            aria-label={`${label || 'Date'} Month`}
            style={segmentStyle(26)}
          />
          <span style={{ color: '#94a3b8', fontWeight: '700', fontFamily: 'var(--mono)', userSelect: 'none' }}>-</span>
          <input
            ref={yyyyRef}
            type="text"
            inputMode="numeric"
            value={parts.yyyy}
            onChange={(e) => handleSegmentChange('yyyy', e.target.value)}
            onKeyDown={(e) => handleSegmentKeyDown('yyyy', e)}
            onFocus={() => setIsOpen(true)}
            placeholder="YYYY"
            maxLength={4}
            aria-label={`${label || 'Date'} Year`}
            style={segmentStyle(42)}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', marginLeft: 'auto' }}>
          {hasAnyText && (
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); handleClear(); }}
              title="Clear date"
              style={{
                border: 'none',
                background: 'none',
                color: '#94a3b8',
                cursor: 'pointer',
                padding: '0.1rem',
                display: 'flex',
                alignItems: 'center'
              }}
            >
              <X size={13} />
            </button>
          )}
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); setIsOpen(prev => !prev); }}
            title="Open calendar"
            style={{
              border: 'none',
              background: 'rgba(99, 102, 241, 0.1)',
              color: '#4f46e5',
              borderRadius: '5px',
              padding: '0.25rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Calendar size={14} />
          </button>
        </div>
      </div>

      {inputError && (
        <span style={{ fontSize: '0.7rem', color: '#ef4444', fontWeight: '600' }}>{inputError}</span>
      )}

      {isOpen && (
        <div
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            marginTop: '0.4rem',
            zIndex: 1000,
            width: '272px',
            backgroundColor: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            boxShadow: '0 12px 28px rgba(15, 23, 42, 0.16)',
            padding: '0.85rem'
          }}
        >
          {/* Calendar Header: Month & Year (>= 2026) */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.65rem', gap: '0.35rem' }}>
            <button
              type="button"
              onClick={handlePrevMonth}
              disabled={isAtMinMonth}
              style={{
                border: '1px solid #e2e8f0',
                background: isAtMinMonth ? '#f8fafc' : '#ffffff',
                color: isAtMinMonth ? '#cbd5e1' : '#334155',
                borderRadius: '6px',
                padding: '0.25rem',
                cursor: isAtMinMonth ? 'not-allowed' : 'pointer',
                display: 'flex'
              }}
            >
              <ChevronLeft size={15} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', flex: 1, justifyContent: 'center' }}>
              <select
                value={viewMonth}
                onChange={(e) => setViewMonth(Number(e.target.value))}
                style={{
                  border: '1px solid #e2e8f0',
                  borderRadius: '6px',
                  padding: '0.2rem 0.35rem',
                  fontSize: '0.78rem',
                  fontWeight: '700',
                  color: '#0f172a',
                  backgroundColor: '#f8fafc',
                  cursor: 'pointer'
                }}
              >
                {MONTH_NAMES.map((mName, idx) => (
                  <option key={mName} value={idx}>{mName}</option>
                ))}
              </select>

              <select
                value={viewYear}
                onChange={(e) => setViewYear(Number(e.target.value))}
                style={{
                  border: '1px solid #e2e8f0',
                  borderRadius: '6px',
                  padding: '0.2rem 0.35rem',
                  fontSize: '0.78rem',
                  fontWeight: '700',
                  color: '#0f172a',
                  backgroundColor: '#f8fafc',
                  cursor: 'pointer'
                }}
              >
                {yearOptions.map(y => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleNextMonth}
              style={{
                border: '1px solid #e2e8f0',
                background: '#ffffff',
                color: '#334155',
                borderRadius: '6px',
                padding: '0.25rem',
                cursor: 'pointer',
                display: 'flex'
              }}
            >
              <ChevronRight size={15} />
            </button>
          </div>

          {/* Weekday Headers */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px', marginBottom: '0.3rem', textAlign: 'center' }}>
            {WEEK_DAYS.map(d => (
              <span key={d} style={{ fontSize: '0.68rem', fontWeight: '700', color: '#94a3b8' }}>{d}</span>
            ))}
          </div>

          {/* Day Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '3px' }}>
            {Array.from({ length: firstDayOfMonth }).map((_, idx) => (
              <span key={`empty-${idx}`} />
            ))}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const day = idx + 1;
              const iso = `${String(viewYear).padStart(4, '0')}-${String(viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const isSelected = value === iso;
              const isToday = todayIso === iso;
              const isDisabled = (effectiveMinIso && iso < effectiveMinIso) || (maxDate && iso > maxDate);

              return (
                <button
                  key={day}
                  type="button"
                  disabled={isDisabled}
                  onClick={() => handleSelectDay(day)}
                  style={{
                    height: '30px',
                    borderRadius: '6px',
                    border: isToday && !isSelected ? '1px solid #6366f1' : '1px solid transparent',
                    backgroundColor: isSelected ? '#4f46e5' : 'transparent',
                    color: isDisabled ? '#cbd5e1' : isSelected ? '#ffffff' : '#1e293b',
                    fontSize: '0.78rem',
                    fontWeight: isSelected || isToday ? '700' : '500',
                    cursor: isDisabled ? 'not-allowed' : 'pointer'
                  }}
                >
                  {day}
                </button>
              );
            })}
          </div>

          {/* Footer */}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.65rem', paddingTop: '0.5rem', borderTop: '1px solid #f1f5f9' }}>
            <button
              type="button"
              onClick={() => { handleClear(); setIsOpen(false); }}
              style={{ border: 'none', background: 'none', fontSize: '0.74rem', fontWeight: '600', color: '#64748b', cursor: 'pointer' }}
            >
              Clear
            </button>
            <button
              type="button"
              onClick={handleToday}
              style={{ border: 'none', background: 'none', fontSize: '0.74rem', fontWeight: '700', color: '#4f46e5', cursor: 'pointer' }}
            >
              Today
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
