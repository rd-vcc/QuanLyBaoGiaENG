from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()

class Project(db.Model):
    __tablename__ = 'projects'

    id              = db.Column(db.Integer, primary_key=True, autoincrement=True)
    name            = db.Column(db.String(300), nullable=False)
    customer        = db.Column(db.String(200), default='')
    requester       = db.Column(db.String(200), default='')
    md_role         = db.Column(db.String(10), default='')      # MD1, MD2, MD3
    pic_md          = db.Column(db.String(200), default='')
    pic_cd          = db.Column(db.String(200), default='')
    pa_due1         = db.Column(db.String(50), default='')
    pa_due2         = db.Column(db.String(50), default='')
    pa_actual1      = db.Column(db.String(50), default='')
    pa_actual2      = db.Column(db.String(50), default='')
    pa_sts          = db.Column(db.String(10), default='')      # F, FD, O, S, SD (CD1 standard)
    lktc_md_due     = db.Column(db.String(50), default='')
    lktc_md_actual  = db.Column(db.String(50), default='')
    lktc_md_sts     = db.Column(db.String(10), default='')      # F, FD, O, S, SD
    lktc_cd_due     = db.Column(db.String(50), default='')
    lktc_cd_actual  = db.Column(db.String(50), default='')
    lktc_cd_sts     = db.Column(db.String(10), default='')      # F, FD, O, S, SD
    drawing         = db.Column(db.String(300), default='')
    po_status       = db.Column(db.String(50), default='')      # 'Có PO' / 'Chưa có'
    pause_cancel    = db.Column(db.String(100), default='')
    note            = db.Column(db.Text, default='')
    created_at      = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at      = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            'id':            self.id,
            'name':          self.name,
            'customer':      self.customer,
            'requester':     self.requester,
            'mdRole':        self.md_role,
            'picMD':         self.pic_md,
            'picCD':         self.pic_cd,
            'paDue1':        self.pa_due1,
            'paDue2':        self.pa_due2,
            'paActual1':     self.pa_actual1,
            'paActual2':     self.pa_actual2,
            'paSts':         self.pa_sts,
            'lktcMdDue':     self.lktc_md_due,
            'lktcMdActual':  self.lktc_md_actual,
            'lktcMdSts':     self.lktc_md_sts,
            'lktcCdDue':     self.lktc_cd_due,
            'lktcCdActual':  self.lktc_cd_actual,
            'lktcCdSts':     self.lktc_cd_sts,
            'drawing':       self.drawing,
            'poStatus':      self.po_status,
            'pauseCancel':   self.pause_cancel,
            'note':          self.note,
            'createdAt':     self.created_at.isoformat() if self.created_at else None,
            'updatedAt':     self.updated_at.isoformat() if self.updated_at else None,
        }

    @classmethod
    def from_dict(cls, data):
        return cls(
            name           = data.get('name', ''),
            customer       = data.get('customer', ''),
            requester      = data.get('requester', ''),
            md_role        = data.get('mdRole', ''),
            pic_md         = data.get('picMD', ''),
            pic_cd         = data.get('picCD', ''),
            pa_due1        = data.get('paDue1', ''),
            pa_due2        = data.get('paDue2', ''),
            pa_actual1     = data.get('paActual1', ''),
            pa_actual2     = data.get('paActual2', ''),
            pa_sts         = data.get('paSts', ''),
            lktc_md_due    = data.get('lktcMdDue', ''),
            lktc_md_actual = data.get('lktcMdActual', ''),
            lktc_md_sts    = data.get('lktcMdSts', ''),
            lktc_cd_due    = data.get('lktcCdDue', ''),
            lktc_cd_actual = data.get('lktcCdActual', ''),
            lktc_cd_sts    = data.get('lktcCdSts', ''),
            drawing        = data.get('drawing', ''),
            po_status      = data.get('poStatus', ''),
            pause_cancel   = data.get('pauseCancel', ''),
            note           = data.get('note', ''),
        )
