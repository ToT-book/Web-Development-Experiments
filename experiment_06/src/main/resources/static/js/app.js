/* ==================== 应用入口：导航切换 + 弹窗关闭 + 初始化 ==================== */
(function (window) {
  'use strict';

  const menuTitles = { dashboard: '工作台', shop: '店铺管理', contract: '合同管理', stats: '数据统计' };

  /* 切换视图 */
  function switchView(view) {
    document.querySelectorAll('.menu-item').forEach(function (m) {
      m.classList.toggle('active', m.getAttribute('data-view') === view);
    });
    document.querySelectorAll('.view').forEach(function (v) {
      v.hidden = v.id !== 'view-' + view;
    });
    document.getElementById('pageTitle').textContent = menuTitles[view] || '工作台';

    // 切换到某视图时刷新该视图数据
    if (view === 'dashboard') {
      window.Dashboard.loadOverview();
    } else if (view === 'shop') {
      window.Shop.fetchShops();
    } else if (view === 'contract') {
      window.Contract.fetchContracts();
    } else if (view === 'stats') {
      window.Stats.load();
    }
  }

  function initDate() {
    document.getElementById('pageDate').textContent = new Date().toLocaleDateString('zh-CN', {
      year: 'numeric', month: 'long', day: 'numeric', weekday: 'long'
    });
  }

  function bindMenu() {
    document.querySelectorAll('.menu-item').forEach(function (m) {
      m.onclick = function () {
        switchView(m.getAttribute('data-view'));
      };
    });
  }

  function bindModalClose() {
    // 带 data-close 的按钮关闭对应弹窗
    document.querySelectorAll('[data-close]').forEach(function (el) {
      el.onclick = function () {
        closeModal(el.getAttribute('data-close'));
      };
    });
    // 点击遮罩空白处关闭（确认框除外，避免误触）
    document.querySelectorAll('.modal-mask').forEach(function (mask) {
      mask.addEventListener('click', function (e) {
        if (e.target === mask && mask.id !== 'confirmModal') {
          mask.hidden = true;
        }
      });
    });
  }

  window.switchView = switchView;

  // 主界面初始化：登录成功后由 Auth 模块调用
  window.initApp = function () {
    initDate();
    bindMenu();
    bindModalClose();
    window.Dashboard.init();
    window.Shop.init();
    window.Contract.init();
    window.Dashboard.loadOverview();
  };

  document.addEventListener('DOMContentLoaded', function () {
    // 先进入登录/注册视图，登录成功后再初始化主界面
    window.Auth.init();
  });
})(window);
