import React, { useState, useMemo } from 'react';

// ── Helpers ─────────────────────────────────────────────
function getLatestYear(proj) {
  const dates = [proj.paDue1, proj.paDue2, proj.paActual1, proj.paActual2].filter(d => d && d !== '-');
  let maxYear = 0;
  for (const ds of dates) {
    const m = ds.match(/(\d{1,2})\/(\d{4})/);
    if (m) { const y = parseInt(m[2], 10); if (y > maxYear) maxYear = y; }
  }
  return maxYear;
}

// Status theo CD1: F=Hoàn thành đúng hạn, FD=Hoàn thành chậm, S=Đang làm chậm, O=Đang làm đúng tiến độ, SD=Sắp đến hạn
function getProjectStatus(proj) {
  const sts = proj.paSts;
  if (sts === 'O' || sts === 'S' || sts === 'SD') return 'ongoing';
  if (sts === 'F' || sts === 'FD' || (proj.pauseCancel || '').toLowerCase().includes('cancel')) return 'completed';
  return 'ongoing';
}

function esc(s) { if (!s) return ''; return s.replace(/[&<>]/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;'})[m]); }

const MD_OPTIONS = ['MD1', 'MD2', 'MD3'];
const YEARS = ['all', '2024', '2025', '2026'];

export default function Dashboard({ projects, loading, onRefresh, onCreate, onEdit, onDelete }) {
  // ── Filters state ──────────────────────────────────
  const [fName, setFName] = useState('');
  const [fCus, setFCus] = useState('');
  const [fReq, setFReq] = useState('');
  const [fMD, setFMD] = useState('all');
  const [fYear, setFYear] = useState('all');
  const [fStatus, setFStatus] = useState('ongoing');
  const [fPO, setFPO] = useState('all');
  const [fCancel, setFCancel] = useState('all');

  // ── Sorted + filtered ──────────────────────────────
  const displayProjects = useMemo(() => {
    const sorted = [...projects].sort((a, b) => {
      const ya = getLatestYear(a), yb = getLatestYear(b);
      if (ya !== yb) return yb - ya;
      return b.id - a.id;
    });

    return sorted.filter(p => {
      if (fName && !p.name.toLowerCase().includes(fName.toLowerCase())) return false;
      if (fCus && !(p.customer || '').toLowerCase().includes(fCus.toLowerCase())) return false;
      if (fReq && !(p.requester || '').toLowerCase().includes(fReq.toLowerCase())) return false;
      if (fMD !== 'all' && p.mdRole !== fMD) return false;

      // year filter
      if (fYear !== 'all') {
        const dates = [p.paDue1, p.paDue2, p.paActual1, p.paActual2].filter(d => d && d !== '-');
        let match = false;
        for (const ds of dates) {
          const m = ds.match(/(\d{1,2})\/(\d{4})/);
          if (m && parseInt(m[2], 10) === parseInt(fYear, 10)) { match = true; break; }
        }
        if (!match) return false;
      }

      // status
      if (fStatus !== 'all' && getProjectStatus(p) !== fStatus) return false;

      // PO
      if (fPO === 'yes' && p.poStatus !== 'Có PO') return false;
      if (fPO === 'no' && p.poStatus !== 'Chưa có') return false;

      // cancel/pause
      const pc = (p.pauseCancel || '').toLowerCase();
      if (fCancel === 'cancel' && !pc.includes('cancel')) return false;
      if (fCancel === 'pause' && p.pauseCancel !== 'Tạm dừng') return false;
      if (fCancel === 'none' && p.pauseCancel !== '—' && p.pauseCancel !== '') return false;

      return true;
    });
  }, [projects, fName, fCus, fReq, fMD, fYear, fStatus, fPO, fCancel]);

  const resetFilters = () => {
    setFName(''); setFCus(''); setFReq(''); setFMD('all');
    setFYear('all'); setFStatus('ongoing'); setFPO('all'); setFCancel('all');
  };

  // ── Render ──────────────────────────────────────────
  return (
    <div className="dashboard-container">
      {/* Title bar */}
      <div className="titlebar">
        <div className="titlebar-left">
          <span className="titlebar-icon">V</span>
          <span className="titlebar-text">VCC Solution · Project Dashboard</span>
        </div>
        <div className="titlebar-actions">
          <button className="btn btn-primary" onClick={onCreate}>+ Thêm dự án</button>
        </div>
      </div>

      {/* Legend bar */}
      <div className="legend-bar">
        <span className="legend-item"><span className="legend-dot sts-F">●</span> F: Hoàn thành đúng hạn</span>
        <span className="legend-item"><span className="legend-dot sts-FD">●</span> FD: Hoàn thành chậm</span>
        <span className="legend-item"><span className="legend-dot sts-O">●</span> O: Đang làm đúng tiến độ</span>
        <span className="legend-item"><span className="legend-dot sts-S">●</span> S: Đang làm chậm</span>
        <span className="legend-item"><span className="legend-dot sts-SD">●</span> SD: Sắp đến hạn</span>
      </div>

      {/* Filter bar */}
      <div className="filter-bar">
        <div className="filter-group">
          <label>Tên dự án</label>
          <input value={fName} onChange={e => setFName(e.target.value)} placeholder="Tìm..." />
        </div>
        <div className="filter-group">
          <label>Khách hàng</label>
          <input value={fCus} onChange={e => setFCus(e.target.value)} placeholder="Tìm..." />
        </div>
        <div className="filter-group">
          <label>Người yêu cầu</label>
          <input value={fReq} onChange={e => setFReq(e.target.value)} placeholder="Tìm..." />
        </div>
        <div className="filter-group">
          <label>MD</label>
          <select value={fMD} onChange={e => setFMD(e.target.value)}>
            <option value="all">Tất cả</option>
            {MD_OPTIONS.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>
        <div className="filter-group">
          <label>Năm</label>
          <select value={fYear} onChange={e => setFYear(e.target.value)}>
            {YEARS.map(y => <option key={y} value={y}>{y === 'all' ? 'Tất cả' : y}</option>)}
          </select>
        </div>
        <div className="filter-group">
          <label>Trạng thái</label>
          <select value={fStatus} onChange={e => setFStatus(e.target.value)}>
            <option value="all">Tất cả</option>
            <option value="ongoing">Đang thực hiện (O, S, SD)</option>
            <option value="completed">Đã hoàn thành (F, FD, Cancel)</option>
          </select>
        </div>
        <div className="filter-group">
          <label>Có PO</label>
          <select value={fPO} onChange={e => setFPO(e.target.value)}>
            <option value="all">Tất cả</option>
            <option value="yes">Có PO</option>
            <option value="no">Chưa có</option>
          </select>
        </div>
        <div className="filter-group">
          <label>Cancel / Pause</label>
          <select value={fCancel} onChange={e => setFCancel(e.target.value)}>
            <option value="all">Tất cả</option>
            <option value="cancel">Cancel</option>
            <option value="pause">Tạm dừng</option>
            <option value="none">Không</option>
          </select>
        </div>
        <div className="filter-actions">
          <button className="btn" onClick={resetFilters}>Reset</button>
        </div>
      </div>

      {/* Table */}
      <div className="table-wrapper">
        {loading ? (
          <div className="loading">⏳ Đang tải dữ liệu...</div>
        ) : (
          <table className="project-table" cellSpacing="0">
            <thead>
              <tr>
                <th rowSpan="3" style={{width:35}}>STT</th>
                <th rowSpan="3" style={{width:210}}>Tên dự án</th>
                <th rowSpan="3" style={{width:100}}>Khách hàng</th>
                <th rowSpan="3" style={{width:100}}>Người yêu cầu</th>
                <th rowSpan="3" style={{width:40}}>MD</th>
                <th rowSpan="3" style={{width:110}}>P.I.C</th>
                <th colSpan="3">Phương án</th>
                <th colSpan="4">LKTC</th>
                <th rowSpan="3" style={{width:120}}>PA / Bản vẽ</th>
                <th rowSpan="3" style={{width:70}}>Có PO</th>
                <th rowSpan="3" style={{width:80}}>Pause / Cancel</th>
                <th rowSpan="3" style={{width:55}}>Notes</th>
                <th rowSpan="3" style={{width:70}}></th>
              </tr>
              <tr>
                <th style={{width:90}}>Duedate 1</th>
                <th style={{width:90}}>Duedate 2</th>
                <th rowSpan="2" style={{width:35}}>Sts</th>
                <th colSpan="2">Duedate MD</th>
                <th colSpan="2">Duedate CD</th>
              </tr>
              <tr>
                <th style={{width:90}}>Actual</th>
                <th style={{width:90}}>Actual</th>
                <th style={{width:90}}>Actual</th>
                <th style={{width:35}}>Sts</th>
                <th style={{width:90}}>Actual</th>
                <th style={{width:35}}>Sts</th>
              </tr>
            </thead>
            <tbody>
              {displayProjects.length === 0 ? (
                <tr><td colSpan="19" style={{textAlign:'center',padding:40}}>📭 Không có dự án nào</td></tr>
              ) : (
                displayProjects.map((p, i) => (
                  <React.Fragment key={p.id}>
                    <tr>
                      <td rowSpan="2">{i + 1}</td>
                      <td rowSpan="2" className="text-left">{esc(p.name)}</td>
                      <td rowSpan="2">{esc(p.customer)}</td>
                      <td rowSpan="2">{esc(p.requester)}</td>
                      <td rowSpan="2">{esc(p.mdRole)}</td>
                      <td><div className="multi-line"><span>{esc(p.picMD)}</span></div></td>
                      <td><div className="multi-line"><span className="date-line">{esc(p.paDue1)}</span></div></td>
                      <td><div className="multi-line"><span className="date-line">{esc(p.paDue2)}</span></div></td>
                      <td rowSpan="2"><span className={`sts-${p.paSts}`}>{esc(p.paSts)}</span></td>
                      <td><div className="multi-line"><span className="date-line">{esc(p.lktcMdDue)}</span></div></td>
                      <td rowSpan="2"><span className={`sts-${p.lktcMdSts}`}>{esc(p.lktcMdSts)}</span></td>
                      <td><div className="multi-line"><span className="date-line">{esc(p.lktcCdDue)}</span></div></td>
                      <td rowSpan="2"><span className={`sts-${p.lktcCdSts}`}>{esc(p.lktcCdSts)}</span></td>
                      <td rowSpan="2">{esc(p.drawing)}</td>
                      <td rowSpan="2">{esc(p.poStatus)}</td>
                      <td rowSpan="2">{esc(p.pauseCancel)}</td>
                      <td rowSpan="2" style={{verticalAlign:'middle', textAlign:'center'}}>
                        <span className="note-btn" data-tip={p.note && esc(p.note)}>Xem</span>
                      </td>
                      <td rowSpan="2" style={{verticalAlign:'middle'}}>
                        <div style={{display:'flex',flexDirection:'column',gap:2}}>
                          <button className="btn btn-sm" onClick={() => onEdit(p)}>Sửa</button>
                          <button className="btn btn-sm btn-danger" onClick={() => onDelete(p.id)}>Xóa</button>
                        </div>
                      </td>
                    </tr>
                    <tr>
                      <td><div className="multi-line"><span>{esc(p.picCD)}</span></div></td>
                      <td><div className="multi-line"><span className="date-line">{esc(p.paActual1)}</span></div></td>
                      <td><div className="multi-line"><span className="date-line">{esc(p.paActual2)}</span></div></td>
                      <td><div className="multi-line"><span className="date-line">{esc(p.lktcMdActual)}</span></div></td>
                      <td><div className="multi-line"><span className="date-line">{esc(p.lktcCdActual)}</span></div></td>
                    </tr>
                  </React.Fragment>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
