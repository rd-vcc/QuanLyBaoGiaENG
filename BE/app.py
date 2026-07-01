import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from models import db, Project

app = Flask(__name__)
CORS(app)

# ── Config ──────────────────────────────────────────────────────
BASE_DIR = os.path.abspath(os.path.dirname(__file__))
app.config['SQLALCHEMY_DATABASE_URI'] = f'sqlite:///{os.path.join(BASE_DIR, "projects.db")}'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db.init_app(app)

# ── Create tables + seed ─────────────────────────────────────────
@app.cli.command('seed')
def seed_command():
    """Flask CLI: flask seed"""
    seed_data()

def seed_data():
    from datetime import datetime
    if Project.query.first():
        return  # already seeded
    data = [
        {"name":"Cải tạo phần cấp phôi cho máy dập liên hoàn","customer":"TRAD","requester":"Mr Dũng","mdRole":"MD2","picMD":"Mr Chính","picCD":"Mr Hoàng","paDue1":"01/10/2024","paDue2":"03/10/2024","paActual1":"-","paActual2":"03/10/2024","paSts":"F","lktcMdDue":"01/10/2024","lktcMdActual":"04/10/2024","lktcMdSts":"FD","lktcCdDue":"20/10/2024","lktcCdActual":"-","lktcCdSts":"O","drawing":"Đã gửi PA","poStatus":"Chưa có","pauseCancel":"—","note":"Đã gửi phương án, chờ PO"},
        {"name":"Nâng cấp hệ thống băng tải phân loại sản phẩm","customer":"AUTOMATION VN","requester":"Mrs Lan","mdRole":"MD1","picMD":"Mr Tuấn","picCD":"Mr Phúc","paDue1":"05/11/2024","paDue2":"12/11/2024","paActual1":"06/11/2024","paActual2":"10/11/2024","paSts":"FD","lktcMdDue":"08/11/2024","lktcMdActual":"12/11/2024","lktcMdSts":"F","lktcCdDue":"25/11/2024","lktcCdActual":"20/11/2024","lktcCdSts":"O","drawing":"Đã duyệt PA","poStatus":"Có PO","pauseCancel":"—","note":"PO đã ký, đang chờ vật tư"},
        {"name":"Thiết kế khuôn dập chi tiết xe hơi mã H22","customer":"TOYOTA","requester":"Mr Kenji","mdRole":"MD3","picMD":"Mr Hưng","picCD":"Mr Đức","paDue1":"20/09/2024","paDue2":"25/09/2024","paActual1":"21/09/2024","paActual2":"24/09/2024","paSts":"F","lktcMdDue":"22/09/2024","lktcMdActual":"25/09/2024","lktcMdSts":"FD","lktcCdDue":"05/10/2024","lktcCdActual":"07/10/2024","lktcCdSts":"FD","drawing":"Đã gửi bản vẽ A0","poStatus":"Có PO","pauseCancel":"—","note":"Hoàn thành thiết kế, chờ phản hồi KH"},
        {"name":"Tự động hóa trạm hàn điểm cho dây chuyền tủ lạnh","customer":"ELECTROLUX","requester":"Mr Tommy","mdRole":"MD1","picMD":"Mr Quang","picCD":"Ms Thảo","paDue1":"10/12/2024","paDue2":"18/12/2024","paActual1":"-","paActual2":"-","paSts":"O","lktcMdDue":"15/12/2024","lktcMdActual":"-","lktcMdSts":"O","lktcCdDue":"30/12/2024","lktcCdActual":"-","lktcCdSts":"O","drawing":"Đang thiết kế","poStatus":"Chưa có","pauseCancel":"—","note":"Chờ duyệt ngân sách"},
        {"name":"Hệ thống sấy khô bằng hồng ngoại cho nhà máy sơn","customer":"PPG PAINTS","requester":"Mr John","mdRole":"MD2","picMD":"Mr Hải","picCD":"Mr Minh","paDue1":"01/09/2024","paDue2":"05/09/2024","paActual1":"02/09/2024","paActual2":"04/09/2024","paSts":"F","lktcMdDue":"02/09/2024","lktcMdActual":"05/09/2024","lktcMdSts":"F","lktcCdDue":"20/09/2024","lktcCdActual":"22/09/2024","lktcCdSts":"F","drawing":"Đã gửi PA kèm bản vẽ","poStatus":"Có PO","pauseCancel":"—","note":"Dự án đã đóng"},
        {"name":"Nâng cấp hệ thống điều khiển trung tâm nhà máy","customer":"SCADA SOLUTION","requester":"Mrs Hoa","mdRole":"MD3","picMD":"Mr Lâm","picCD":"Mr Phát","paDue1":"15/01/2025","paDue2":"22/01/2025","paActual1":"-","paActual2":"-","paSts":"O","lktcMdDue":"20/01/2025","lktcMdActual":"-","lktcMdSts":"O","lktcCdDue":"05/02/2025","lktcCdActual":"-","lktcCdSts":"O","drawing":"Bản vẽ sơ bộ","poStatus":"Chưa có","pauseCancel":"Tạm dừng","note":"KH yêu cầu tạm dừng để review scope"},
        {"name":"Gia công khuôn ép nhôm cho đèn pha ô tô","customer":"OSRAM","requester":"Mr Alex","mdRole":"MD2","picMD":"Mr Vũ","picCD":"Mr Khánh","paDue1":"18/10/2024","paDue2":"22/10/2024","paActual1":"19/10/2024","paActual2":"21/10/2024","paSts":"FD","lktcMdDue":"20/10/2024","lktcMdActual":"23/10/2024","lktcMdSts":"FD","lktcCdDue":"10/11/2024","lktcCdActual":"08/11/2024","lktcCdSts":"O","drawing":"Đã gửi 3D","poStatus":"Có PO","pauseCancel":"—","note":"Gia công đang tiến hành"},
        {"name":"Hệ thống xếp dỡ pallet tự động bằng robot","customer":"LOGISTICS VN","requester":"Mr Long","mdRole":"MD1","picMD":"Mr Thành","picCD":"Mr Trung","paDue1":"05/02/2025","paDue2":"12/02/2025","paActual1":"06/02/2025","paActual2":"10/02/2025","paSts":"F","lktcMdDue":"08/02/2025","lktcMdActual":"12/02/2025","lktcMdSts":"F","lktcCdDue":"25/02/2025","lktcCdActual":"26/02/2025","lktcCdSts":"F","drawing":"Đã hoàn thiện","poStatus":"Có PO","pauseCancel":"—","note":"Đã bàn giao cho khách hàng"},
        {"name":"Cải tiến hệ thống hút bụi cho phân xưởng cơ khí","customer":"VINFAST","requester":"Mr Hưng","mdRole":"MD3","picMD":"Mr Đạt","picCD":"Ms Ngọc","paDue1":"20/11/2024","paDue2":"28/11/2024","paActual1":"-","paActual2":"-","paSts":"F","lktcMdDue":"25/11/2024","lktcMdActual":"-","lktcMdSts":"O","lktcCdDue":"10/12/2024","lktcCdActual":"-","lktcCdSts":"O","drawing":"Đang chỉnh sửa","poStatus":"Chưa có","pauseCancel":"—","note":"Chờ bổ sung thông số kỹ thuật"},
        {"name":"Hệ thống giám sát rung động cho máy nén khí trung tâm","customer":"SMC","requester":"Mr Park","mdRole":"MD2","picMD":"Mr Trường","picCD":"Mr Phong","paDue1":"01/12/2024","paDue2":"08/12/2024","paActual1":"03/12/2024","paActual2":"06/12/2024","paSts":"FD","lktcMdDue":"05/12/2024","lktcMdActual":"08/12/2024","lktcMdSts":"FD","lktcCdDue":"22/12/2024","lktcCdActual":"-","lktcCdSts":"O","drawing":"Đã gửi bản vẽ tổng thể","poStatus":"Có PO","pauseCancel":"—","note":"Đang chờ linh kiện nhập khẩu"},
    ]
    for item in data:
        db.session.add(Project.from_dict(item))
    db.session.commit()
    print(f"Seeded {len(data)} projects.")

# ── API Routes ──────────────────────────────────────────────────

# GET all projects
@app.route('/api/projects', methods=['GET'])
def get_projects():
    projects = Project.query.order_by(Project.id.desc()).all()
    return jsonify([p.to_dict() for p in projects])

# GET single project
@app.route('/api/projects/<int:project_id>', methods=['GET'])
def get_project(project_id):
    p = Project.query.get_or_404(project_id)
    return jsonify(p.to_dict())

# POST create project
@app.route('/api/projects', methods=['POST'])
def create_project():
    data = request.get_json()
    if not data or not data.get('name'):
        return jsonify({'error': 'Tên dự án không được để trống'}), 400
    project = Project.from_dict(data)
    db.session.add(project)
    db.session.commit()
    return jsonify(project.to_dict()), 201

# PUT update project
@app.route('/api/projects/<int:project_id>', methods=['PUT'])
def update_project(project_id):
    p = Project.query.get_or_404(project_id)
    data = request.get_json()
    if not data:
        return jsonify({'error': 'No data'}), 400

    fields = ['name','customer','requester','md_role','pic_md','pic_cd',
              'pa_due1','pa_due2','pa_actual1','pa_actual2','pa_sts',
              'lktc_md_due','lktc_md_actual','lktc_md_sts',
              'lktc_cd_due','lktc_cd_actual','lktc_cd_sts',
              'drawing','po_status','pause_cancel','note']
    map_keys = {
        'mdRole':'md_role','picMD':'pic_md','picCD':'pic_cd',
        'paDue1':'pa_due1','paDue2':'pa_due2','paActual1':'pa_actual1','paActual2':'pa_actual2','paSts':'pa_sts',
        'lktcMdDue':'lktc_md_due','lktcMdActual':'lktc_md_actual','lktcMdSts':'lktc_md_sts',
        'lktcCdDue':'lktc_cd_due','lktcCdActual':'lktc_cd_actual','lktcCdSts':'lktc_cd_sts',
        'drawing':'drawing','poStatus':'po_status','pauseCancel':'pause_cancel','note':'note',
    }
    for json_key, db_col in map_keys.items():
        if json_key in data:
            setattr(p, db_col, data[json_key])
    if 'name' in data:
        p.name = data['name']
    if 'customer' in data:
        p.customer = data['customer']
    if 'requester' in data:
        p.requester = data['requester']

    db.session.commit()
    return jsonify(p.to_dict())

# DELETE project
@app.route('/api/projects/<int:project_id>', methods=['DELETE'])
def delete_project(project_id):
    p = Project.query.get_or_404(project_id)
    db.session.delete(p)
    db.session.commit()
    return jsonify({'message': 'Deleted'}), 200

# ── Main ────────────────────────────────────────────────────────
if __name__ == '__main__':
    with app.app_context():
        db.create_all()
        seed_data()
    app.run(host='0.0.0.0', port=6000, debug=True)
