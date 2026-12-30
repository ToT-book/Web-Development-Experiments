/* ==================== 店铺管理：搜索 + 表格 + 分页 + 增删改 + 批量删除 + 导出 ==================== */
(function (window) {
  'use strict';

  let currentPage = 1;
  const pageSize = 5;
  let total = 0;
  let listData = [];
  let editingId = null; // null 表示新增
  let selectedIds = [];
  let currentLogo = '';

  const statusTag = { '营业中': 'success', '空置': 'info', '装修中': 'warning', '已退租': 'danger' };

  /* ---------- 查询与渲染 ---------- */
  function fetchShops() {
    const name = document.getElementById('s_name').value.trim();
    const code = document.getElementById('s_code').value.trim();
    const status = document.getElementById('s_status').value;
    return api.get('/api/shops', {
      params: {
        page: currentPage,
        size: pageSize,
        name: name || undefined,
        code: code || undefined,
        status: status || undefined
      }
    }).then(function (data) {
      listData = data.list || [];
      total = data.total || 0;
      renderTable();
      renderPagination();
    });
  }

  function renderTable() {
    const tbody = document.getElementById('shopTbody');
    if (!listData.length) {
      tbody.innerHTML = '<tr><td colspan="10" class="empty">暂无数据</td></tr>';
      document.getElementById('chkAll').checked = false;
      return;
    }
    tbody.innerHTML = listData.map(function (r) {
      const logo = r.img
        ? '<img class="shop-logo" src="' + esc(r.img) + '" alt="">'
        : '<span class="shop-logo shop-logo--empty">' + esc((r.name || '').charAt(0)) + '</span>';
      const checked = selectedIds.indexOf(r.id) > -1 ? 'checked' : '';
      return (
        '<tr>' +
          '<td><input type="checkbox" class="row-chk" value="' + r.id + '" ' + checked + '></td>' +
          '<td><div class="shop-cell">' + logo + '<span>' + esc(r.name) + '</span></div></td>' +
          '<td>' + esc(r.code) + '</td>' +
          '<td>' + esc(r.floor) + '</td>' +
          '<td class="num">' + fmtMoney(r.area) + '</td>' +
          '<td class="num">' + fmtMoney(r.rent) + '</td>' +
          '<td><span class="tag ' + (statusTag[r.status] || 'info') + '">' + esc(r.status) + '</span></td>' +
          '<td>' + esc(r.manager) + '</td>' +
          '<td>' + esc(r.phone) + '</td>' +
          '<td class="ops">' +
            '<button class="btn small primary" data-act="edit" data-id="' + r.id + '">编辑</button>' +
            '<button class="btn small danger" data-act="del" data-id="' + r.id + '">删除</button>' +
          '</td>' +
        '</tr>'
      );
    }).join('');
    syncChkAll();
  }

  function renderPagination() {
    const box = document.getElementById('shopPagination');
    const pages = Math.max(1, Math.ceil(total / pageSize));
    let html = '<span class="total">共 ' + total + ' 条</span>';
    html += '<button class="page-btn" data-page="' + (currentPage - 1) + '"' + (currentPage <= 1 ? ' disabled' : '') + '>上一页</button>';
    for (let i = 1; i <= pages; i++) {
      html += '<button class="page-btn' + (i === currentPage ? ' active' : '') + '" data-page="' + i + '">' + i + '</button>';
    }
    html += '<button class="page-btn" data-page="' + (currentPage + 1) + '"' + (currentPage >= pages ? ' disabled' : '') + '>下一页</button>';
    box.innerHTML = html;
  }

  function syncChkAll() {
    const all = document.querySelectorAll('#shopTbody .row-chk');
    const checked = document.querySelectorAll('#shopTbody .row-chk:checked');
    document.getElementById('chkAll').checked = all.length > 0 && all.length === checked.length;
  }

  /* ---------- 表单 ---------- */
  function clearErrors() {
    document.querySelectorAll('#shopModal .err').forEach(function (e) { e.textContent = ''; });
  }
  function setErr(id, msg) {
    document.getElementById('e_' + id).textContent = msg;
  }

  function setLogo(url) {
    currentLogo = url || '';
    const preview = document.getElementById('f_logoPreview');
    const remove = document.getElementById('f_logoRemove');
    const btnText = document.getElementById('f_logoBtnText');
    if (currentLogo) {
      preview.src = currentLogo;
      preview.hidden = false;
      remove.hidden = false;
      btnText.textContent = '更换 Logo';
    } else {
      preview.hidden = true;
      remove.hidden = true;
      btnText.textContent = '上传 Logo';
    }
  }

  function fillForm(r) {
    document.getElementById('f_name').value = r.name || '';
    document.getElementById('f_code').value = r.code || '';
    document.getElementById('f_floor').value = r.floor || '1F';
    document.getElementById('f_area').value = r.area != null ? r.area : 0;
    document.getElementById('f_rent').value = r.rent != null ? r.rent : 0;
    document.getElementById('f_status').value = r.status || '营业中';
    document.getElementById('f_manager').value = r.manager || '';
    document.getElementById('f_phone').value = r.phone || '';
    setLogo(r.img || '');
  }

  function openAdd() {
    editingId = null;
    document.getElementById('shopModalTitle').textContent = '新增店铺';
    clearErrors();
    fillForm({ floor: '1F', area: 0, rent: 0, status: '营业中' });
    openModal('shopModal');
  }

  function openEdit(id) {
    const row = listData.find(function (r) { return r.id === id; });
    if (!row) {
      return;
    }
    editingId = id;
    document.getElementById('shopModalTitle').textContent = '编辑店铺';
    clearErrors();
    fillForm(row);
    openModal('shopModal');
  }

  function validate() {
    clearErrors();
    let ok = true;
    const name = document.getElementById('f_name').value.trim();
    const code = document.getElementById('f_code').value.trim();
    const manager = document.getElementById('f_manager').value.trim();
    const phone = document.getElementById('f_phone').value.trim();
    const area = document.getElementById('f_area').value;
    const rent = document.getElementById('f_rent').value;
    if (!name) { setErr('name', '请输入店铺名称'); ok = false; }
    if (!code) { setErr('code', '请输入铺位号'); ok = false; }
    if (area === '' || Number(area) < 0) { setErr('area', '请输入非负面积'); ok = false; }
    if (rent === '' || Number(rent) < 0) { setErr('rent', '请输入非负月租金'); ok = false; }
    if (!manager) { setErr('manager', '请输入负责人'); ok = false; }
    if (!/^1[3-9]\d{9}$/.test(phone)) { setErr('phone', '请输入正确的手机号码'); ok = false; }
    return ok;
  }

  function collect() {
    return {
      name: document.getElementById('f_name').value.trim(),
      code: document.getElementById('f_code').value.trim(),
      floor: document.getElementById('f_floor').value,
      area: Number(document.getElementById('f_area').value),
      rent: Number(document.getElementById('f_rent').value),
      status: document.getElementById('f_status').value,
      manager: document.getElementById('f_manager').value.trim(),
      phone: document.getElementById('f_phone').value.trim(),
      img: currentLogo
    };
  }

  function saveShop() {
    if (!validate()) {
      return;
    }
    const body = collect();
    const req = editingId ? api.put('/api/shops/' + editingId, body) : api.post('/api/shops', body);
    req.then(function () {
      showToast(editingId ? '店铺信息已更新' : '新增店铺成功', 'success');
      closeModal('shopModal');
      fetchShops();
      window.Dashboard.loadOverview();
    }).catch(function () {});
  }

  /* ---------- 删除 / 批量删除 / 导出 ---------- */
  function deleteShop(id) {
    const row = listData.find(function (r) { return r.id === id; });
    showConfirm('确定要删除店铺「' + (row ? row.name : '') + '」吗？', '提示')
      .then(function () { return api.delete('/api/shops/' + id); })
      .then(function () {
        showToast('删除成功', 'success');
        selectedIds = selectedIds.filter(function (x) { return x !== id; });
        if (listData.length === 1 && currentPage > 1) {
          currentPage -= 1;
        }
        fetchShops();
        window.Dashboard.loadOverview();
      })
      .catch(function () {});
  }

  function batchDelete() {
    if (!selectedIds.length) {
      showToast('请先勾选要删除的店铺', 'warning');
      return;
    }
    showConfirm('确定要删除选中的 ' + selectedIds.length + ' 家店铺吗？', '提示')
      .then(function () { return api.post('/api/shops/batch-delete', selectedIds); })
      .then(function () {
        showToast('批量删除成功', 'success');
        selectedIds = [];
        currentPage = 1;
        fetchShops();
        window.Dashboard.loadOverview();
      })
      .catch(function () {});
  }

  function exportCsv() {
    window.downloadAuthFile('/api/export/shops', 'shops.csv');
  }

  function uploadLogo(file) {
    const fd = new FormData();
    fd.append('file', file);
    api.post('/api/file/upload', fd).then(function (data) {
      setLogo(data.url);
      showToast('Logo 上传成功', 'success');
    }).catch(function () {});
  }

  /* ---------- 事件绑定 ---------- */
  function bind() {
    document.getElementById('btnSearch').onclick = function () {
      currentPage = 1;
      fetchShops();
    };
    document.getElementById('btnReset').onclick = function () {
      document.getElementById('s_name').value = '';
      document.getElementById('s_code').value = '';
      document.getElementById('s_status').value = '';
      currentPage = 1;
      fetchShops();
    };
    document.getElementById('btnAddShop').onclick = openAdd;
    document.getElementById('btnBatchDelete').onclick = batchDelete;
    document.getElementById('btnExportShops').onclick = exportCsv;
    document.getElementById('btnSaveShop').onclick = saveShop;

    // 表格事件委托（操作按钮 + 行勾选）
    document.getElementById('shopTbody').onclick = function (e) {
      const btn = e.target.closest('button[data-act]');
      if (btn) {
        const id = Number(btn.getAttribute('data-id'));
        if (btn.getAttribute('data-act') === 'edit') {
          openEdit(id);
        } else {
          deleteShop(id);
        }
        return;
      }
      const chk = e.target.closest('.row-chk');
      if (chk) {
        const id = Number(chk.value);
        if (chk.checked) {
          if (selectedIds.indexOf(id) < 0) {
            selectedIds.push(id);
          }
        } else {
          selectedIds = selectedIds.filter(function (x) { return x !== id; });
        }
        syncChkAll();
      }
    };

    // 全选
    document.getElementById('chkAll').onchange = function (e) {
      const checked = e.target.checked;
      const ids = listData.map(function (r) { return r.id; });
      if (checked) {
        ids.forEach(function (id) {
          if (selectedIds.indexOf(id) < 0) {
            selectedIds.push(id);
          }
        });
      } else {
        selectedIds = selectedIds.filter(function (id) { return ids.indexOf(id) < 0; });
      }
      renderTable();
    };

    // 分页
    document.getElementById('shopPagination').onclick = function (e) {
      const btn = e.target.closest('.page-btn');
      if (!btn || btn.disabled) {
        return;
      }
      const page = Number(btn.getAttribute('data-page'));
      const pages = Math.max(1, Math.ceil(total / pageSize));
      if (page < 1 || page > pages) {
        return;
      }
      currentPage = page;
      fetchShops();
    };

    // Logo 上传
    document.getElementById('f_logoFile').onchange = function (e) {
      if (e.target.files && e.target.files[0]) {
        uploadLogo(e.target.files[0]);
      }
      e.target.value = '';
    };
    document.getElementById('f_logoRemove').onclick = function () {
      setLogo('');
    };
  }

  window.Shop = {
    init: function () {
      bind();
      fetchShops();
    },
    fetchShops: fetchShops,
    openAdd: openAdd
  };
})(window);
