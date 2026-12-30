/* ==================== 合同管理：列表 + 增删改 + 附件上传下载 + 导出 ==================== */
(function (window) {
  'use strict';

  let listData = [];
  let editingId = null;
  let currentFile = '';

  const statusTag = { '履行中': 'success', '即将到期': 'warning', '已到期': 'danger', '已终止': 'info' };

  function fetchContracts() {
    return api.get('/api/contracts').then(function (data) {
      listData = data || [];
      renderTable();
    });
  }

  function renderTable() {
    const tbody = document.getElementById('contractTbody');
    if (!listData.length) {
      tbody.innerHTML = '<tr><td colspan="7" class="empty">暂无数据</td></tr>';
      return;
    }
    tbody.innerHTML = listData.map(function (r) {
      return (
        '<tr>' +
          '<td>' + esc(r.contractNo) + '</td>' +
          '<td>' + esc(r.shopName) + '</td>' +
          '<td>' + esc(r.startDate) + '</td>' +
          '<td>' + esc(r.endDate) + '</td>' +
          '<td class="num">' + fmtMoney(r.monthlyRent) + '</td>' +
          '<td><span class="tag ' + (statusTag[r.status] || 'info') + '">' + esc(r.status) + '</span></td>' +
          '<td class="ops">' +
            '<button class="btn small primary" data-act="edit" data-id="' + r.id + '">编辑</button>' +
            '<button class="btn small danger" data-act="del" data-id="' + r.id + '">删除</button>' +
            '<button class="btn small" data-act="file" data-id="' + r.id + '">附件</button>' +
          '</td>' +
        '</tr>'
      );
    }).join('');
  }

  /* ---------- 表单 ---------- */
  function clearErrors() {
    document.querySelectorAll('#contractModal .err').forEach(function (e) { e.textContent = ''; });
  }
  function setErr(id, msg) {
    document.getElementById('ec_' + id).textContent = msg;
  }

  function setFile(url) {
    currentFile = url || '';
    const dl = document.getElementById('c_fileDownload');
    const rm = document.getElementById('c_fileRemove');
    const name = document.getElementById('c_fileName');
    const btnText = document.getElementById('c_fileBtnText');
    if (currentFile) {
      dl.hidden = false;
      rm.hidden = false;
      name.textContent = currentFile.split('/').pop();
      btnText.textContent = '重新上传';
    } else {
      dl.hidden = true;
      rm.hidden = true;
      name.textContent = '';
      btnText.textContent = '上传附件';
    }
  }

  function fillForm(r) {
    document.getElementById('c_contractNo').value = r.contractNo || '';
    document.getElementById('c_shopName').value = r.shopName || '';
    document.getElementById('c_startDate').value = r.startDate || '';
    document.getElementById('c_endDate').value = r.endDate || '';
    document.getElementById('c_monthlyRent').value = r.monthlyRent != null ? r.monthlyRent : 0;
    document.getElementById('c_status').value = r.status || '履行中';
    setFile(r.file || '');
  }

  function openAdd() {
    editingId = null;
    document.getElementById('contractModalTitle').textContent = '新增合同';
    clearErrors();
    fillForm({ status: '履行中', monthlyRent: 0 });
    openModal('contractModal');
  }

  function openEdit(id) {
    const row = listData.find(function (r) { return r.id === id; });
    if (!row) {
      return;
    }
    editingId = id;
    document.getElementById('contractModalTitle').textContent = '编辑合同';
    clearErrors();
    fillForm(row);
    openModal('contractModal');
  }

  function validate() {
    clearErrors();
    let ok = true;
    const no = document.getElementById('c_contractNo').value.trim();
    const shop = document.getElementById('c_shopName').value.trim();
    const start = document.getElementById('c_startDate').value;
    const end = document.getElementById('c_endDate').value;
    const rent = document.getElementById('c_monthlyRent').value;
    if (!no) { setErr('contractNo', '请输入合同编号'); ok = false; }
    if (!shop) { setErr('shopName', '请输入店铺名称'); ok = false; }
    if (!start) { setErr('startDate', '请选择开始日期'); ok = false; }
    if (!end) { setErr('endDate', '请选择到期日期'); ok = false; }
    if (start && end && end < start) { setErr('endDate', '到期日期不能早于开始日期'); ok = false; }
    if (rent === '' || Number(rent) < 0) { setErr('monthlyRent', '请输入非负月租金'); ok = false; }
    return ok;
  }

  function collect() {
    return {
      contractNo: document.getElementById('c_contractNo').value.trim(),
      shopName: document.getElementById('c_shopName').value.trim(),
      startDate: document.getElementById('c_startDate').value,
      endDate: document.getElementById('c_endDate').value,
      monthlyRent: Number(document.getElementById('c_monthlyRent').value),
      status: document.getElementById('c_status').value,
      file: currentFile
    };
  }

  function saveContract() {
    if (!validate()) {
      return;
    }
    const body = collect();
    const req = editingId ? api.put('/api/contracts/' + editingId, body) : api.post('/api/contracts', body);
    req.then(function () {
      showToast(editingId ? '合同已更新' : '新增合同成功', 'success');
      closeModal('contractModal');
      fetchContracts();
    }).catch(function () {});
  }

  /* ---------- 删除 / 附件 / 导出 ---------- */
  function deleteContract(id) {
    const row = listData.find(function (r) { return r.id === id; });
    showConfirm('确定要删除合同「' + (row ? row.contractNo : '') + '」吗？', '提示')
      .then(function () { return api.delete('/api/contracts/' + id); })
      .then(function () {
        showToast('删除成功', 'success');
        fetchContracts();
      })
      .catch(function () {});
  }

  function downloadFile(url) {
    if (!url) {
      showToast('该合同暂无附件', 'warning');
      return;
    }
    const fname = url.split('/').pop();
    window.downloadAuthFile('/api/file/download/' + fname, fname);
  }

  function uploadFile(file) {
    const fd = new FormData();
    fd.append('file', file);
    api.post('/api/file/upload', fd).then(function (data) {
      setFile(data.url);
      showToast('附件上传成功', 'success');
    }).catch(function () {});
  }

  function exportCsv() {
    window.downloadAuthFile('/api/export/contracts', 'contracts.csv');
  }

  function bind() {
    document.getElementById('btnAddContract').onclick = openAdd;
    document.getElementById('btnExportContracts').onclick = exportCsv;
    document.getElementById('btnSaveContract').onclick = saveContract;

    document.getElementById('contractTbody').onclick = function (e) {
      const btn = e.target.closest('button[data-act]');
      if (!btn) {
        return;
      }
      const id = Number(btn.getAttribute('data-id'));
      const act = btn.getAttribute('data-act');
      if (act === 'edit') {
        openEdit(id);
      } else if (act === 'del') {
        deleteContract(id);
      } else if (act === 'file') {
        const row = listData.find(function (r) { return r.id === id; });
        downloadFile(row ? row.file : '');
      }
    };

    document.getElementById('c_fileInput').onchange = function (e) {
      if (e.target.files && e.target.files[0]) {
        uploadFile(e.target.files[0]);
      }
      e.target.value = '';
    };
    document.getElementById('c_fileRemove').onclick = function () {
      setFile('');
    };
    document.getElementById('c_fileDownload').onclick = function () {
      downloadFile(currentFile);
    };
  }

  window.Contract = {
    init: function () {
      bind();
      fetchContracts();
    },
    fetchContracts: fetchContracts
  };
})(window);
