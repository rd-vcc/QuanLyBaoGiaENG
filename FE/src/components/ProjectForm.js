import React, { useState } from 'react';

const EMPTY = {
  name: '', customer: '', requester: '', mdRole: 'MD1',
  picMD: '', picCD: '',
  paDue1: '', paDue2: '', paActual1: '', paActual2: '', paSts: 'O',
  lktcMdDue: '', lktcMdActual: '', lktcMdSts: 'O',
  lktcCdDue: '', lktcCdActual: '', lktcCdSts: 'O',
  drawing: '', poStatus: 'Chưa có', pauseCancel: '—', note: '',
};

const STS = ['F','FD','O','S','SD'];
const PO  = ['Chưa có', 'Có PO'];
const PC  = ['—', 'Tạm dừng', 'Cancel'];

export default function ProjectForm({ project, onSave, onCancel }) {
  const isEdit = !!project;
  const [form, setForm] = useState(project || EMPTY);

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return alert('Vui lòng nhập tên dự án');
    onSave(form);
  };

  return (
    <div className="modal-overlay">
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-titlebar">
          <span className="modal-title">{isEdit ? '✏️ Sửa dự án' : '➕ Thêm dự án mới'}</span>
          <button className="modal-close" onClick={onCancel}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {/* ── Info ── */}
            <div className="full-width">
              <label>Tên dự án *</label>
              <input value={form.name} onChange={set('name')} required />
            </div>
            <div>
              <label>Khách hàng</label>
              <input value={form.customer} onChange={set('customer')} />
            </div>
            <div>
              <label>Người yêu cầu</label>
              <input value={form.requester} onChange={set('requester')} />
            </div>
            <div>
              <label>MD</label>
              <select value={form.mdRole} onChange={set('mdRole')}>
                <option value="MD1">MD1</option>
                <option value="MD2">MD2</option>
                <option value="MD3">MD3</option>
              </select>
            </div>
            <div>
              <label>P.I.C MD</label>
              <input value={form.picMD} onChange={set('picMD')} />
            </div>
            <div></div>
            <div>
              <label>P.I.C CD</label>
              <input value={form.picCD} onChange={set('picCD')} />
            </div>

            {/* ── Phương án ── */}
            <div>
              <label>PA Duedate 1</label>
              <input value={form.paDue1} onChange={set('paDue1')} placeholder="dd/mm/yyyy" />
            </div>
            <div>
              <label>PA Duedate 2</label>
              <input value={form.paDue2} onChange={set('paDue2')} placeholder="dd/mm/yyyy" />
            </div>
            <div>
              <label>PA Actual 1</label>
              <input value={form.paActual1} onChange={set('paActual1')} />
            </div>
            <div>
              <label>PA Actual 2</label>
              <input value={form.paActual2} onChange={set('paActual2')} />
            </div>

            {/* ── LKTC MD ── */}
            <div>
              <label>LKTC MD Due</label>
              <input value={form.lktcMdDue} onChange={set('lktcMdDue')} />
            </div>
            <div>
              <label>LKTC MD Actual</label>
              <input value={form.lktcMdActual} onChange={set('lktcMdActual')} />
            </div>

            {/* ── LKTC CD ── */}
            <div>
              <label>LKTC CD Due</label>
              <input value={form.lktcCdDue} onChange={set('lktcCdDue')} />
            </div>
            <div>
              <label>LKTC CD Actual</label>
              <input value={form.lktcCdActual} onChange={set('lktcCdActual')} />
            </div>

            {/* ── Khác ── */}
            <div>
              <label>PA / Bản vẽ</label>
              <input value={form.drawing} onChange={set('drawing')} />
            </div>
            <div>
              <label>Có PO</label>
              <select value={form.poStatus} onChange={set('poStatus')}>
                {PO.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label>Pause / Cancel</label>
              <select value={form.pauseCancel} onChange={set('pauseCancel')}>
                {PC.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div></div>

            <div className="full-width">
              <label>Ghi chú</label>
              <textarea value={form.note} onChange={set('note')} rows={2} />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn" onClick={onCancel}>Hủy</button>
            <button type="submit" className="btn btn-primary">
              {isEdit ? 'Cập nhật' : 'Tạo mới'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
