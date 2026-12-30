/* ==================== 工作台：轮播图 + 统计卡片 + 快捷操作 + 公告 ==================== */
(function (window) {
  'use strict';

  const banners = [
    { tag: '招商 · LEASING', title: '黄金铺位 · 火热招租', sub: '抢占核心位置，共赢商业未来', img: 'imag/zs.png', accent: '#ffb700' },
    { tag: '焕新 · RENOVATION', title: '美食街 · 精装修进行中', sub: '全新美食街区，即将焕新亮相', img: 'imag/msj.png', accent: '#ff7a45' },
    { tag: '盛典 · SALE', title: '年末大促 · 全场狂欢', sub: '年终盛典，惠享不停', img: 'imag/nmdc.png', accent: '#ff4d6d' }
  ];

  const statMeta = [
    { label: '营业中店铺', icon: '🏪', gradient: 'linear-gradient(135deg, #409EFF, #79bbff)' },
    { label: '空置铺位', icon: '🏢', gradient: 'linear-gradient(135deg, #909399, #b1b3b8)' },
    { label: '装修中店铺', icon: '🔧', gradient: 'linear-gradient(135deg, #f7b733, #f5a623)' },
    { label: '月租金总收入（元）', icon: '💰', gradient: 'linear-gradient(135deg, #67C23A, #a0e06a)' }
  ];

  const notices = [
    { time: '2026-11-12', title: '商场美食街精装修进行中', content: '预计 12 月底全新亮相，敬请期待。' },
    { time: '2026-11-10', title: '年末大促活动报名开始', content: '请各商户于 11 月 20 日前完成报名。' },
    { time: '2026-11-05', title: '消防巡检通知', content: '本月消防巡检将于 11 月 25 日进行。' }
  ];

  let current = 0;
  let timer = null;

  /* ---------- 轮播图 ---------- */
  function renderCarousel() {
    const track = document.getElementById('carouselTrack');
    const dots = document.getElementById('carouselDots');
    track.innerHTML = banners.map(function (b) {
      return (
        '<div class="banner-item" style="background-image:url(' + b.img + ')">' +
          '<div class="banner-mask"></div>' +
          '<div class="banner-text">' +
            '<span class="banner-tag" style="background-color:' + b.accent + '">' + esc(b.tag) + '</span>' +
            '<h3>' + esc(b.title) + '</h3>' +
            '<p>' + esc(b.sub) + '</p>' +
            '<span class="banner-more">了解更多 ›</span>' +
          '</div>' +
        '</div>'
      );
    }).join('');
    dots.innerHTML = banners.map(function (_, i) {
      return '<span class="dot" data-index="' + i + '"></span>';
    }).join('');
    goTo(0);
  }

  function goTo(index) {
    current = (index + banners.length) % banners.length;
    document.getElementById('carouselTrack').style.transform = 'translateX(-' + current * 100 + '%)';
    document.querySelectorAll('#carouselDots .dot').forEach(function (d, i) {
      d.classList.toggle('active', i === current);
    });
  }

  function startAuto() {
    stopAuto();
    timer = setInterval(function () {
      goTo(current + 1);
    }, 4000);
  }

  function stopAuto() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  function bindCarousel() {
    document.getElementById('carouselPrev').onclick = function () { goTo(current - 1); };
    document.getElementById('carouselNext').onclick = function () { goTo(current + 1); };
    document.getElementById('carouselDots').onclick = function (e) {
      const idx = e.target.getAttribute('data-index');
      if (idx !== null) {
        goTo(Number(idx));
      }
    };
    const carousel = document.getElementById('carousel');
    carousel.onmouseenter = stopAuto;
    carousel.onmouseleave = startAuto;
  }

  /* ---------- 统计卡片 ---------- */
  function renderStats(overview) {
    const row = document.getElementById('statRow');
    row.innerHTML = overview.map(function (item) {
      const meta = statMeta.find(function (m) { return m.label === item.label; }) || statMeta[0];
      return (
        '<div class="card stat-card"><div class="stat-inner">' +
          '<div class="stat-icon" style="background-image:' + meta.gradient + '">' + meta.icon + '</div>' +
          '<div class="stat-info">' +
            '<div class="stat-value">' + fmtMoney(item.value) + '</div>' +
            '<div class="stat-label">' + esc(item.label) + '</div>' +
          '</div>' +
        '</div></div>'
      );
    }).join('');
  }

  function loadOverview() {
    return api.get('/api/stats').then(function (data) {
      renderStats(data.overview || []);
    });
  }

  /* ---------- 快捷操作 ---------- */
  function renderQuickActions() {
    const actions = [
      { label: '新增店铺', icon: '➕', gradient: 'linear-gradient(135deg, #409EFF, #79bbff)', run: function () { window.switchView('shop'); window.Shop.openAdd(); } },
      { label: '合同管理', icon: '📄', gradient: 'linear-gradient(135deg, #67C23A, #a0e06a)', run: function () { window.switchView('contract'); } },
      { label: '数据统计', icon: '📊', gradient: 'linear-gradient(135deg, #f7b733, #f5a623)', run: function () { window.switchView('stats'); } },
      { label: '店铺巡检', icon: '🔧', gradient: 'linear-gradient(135deg, #909399, #b1b3b8)', run: function () { showToast('店铺巡检为演示功能', 'info'); } }
    ];
    const box = document.getElementById('quickActions');
    box.innerHTML = actions.map(function (a, i) {
      return (
        '<div class="quick-action" data-index="' + i + '">' +
          '<div class="quick-action-icon" style="background-image:' + a.gradient + '">' + a.icon + '</div>' +
          '<span>' + esc(a.label) + '</span>' +
        '</div>'
      );
    }).join('');
    box.onclick = function (e) {
      const item = e.target.closest('.quick-action');
      if (item) {
        actions[Number(item.getAttribute('data-index'))].run();
      }
    };
  }

  /* ---------- 系统公告 ---------- */
  function renderNotices() {
    document.getElementById('notices').innerHTML = notices.map(function (n) {
      return (
        '<div class="timeline-item">' +
          '<div class="timeline-dot"></div>' +
          '<div class="timeline-time">' + esc(n.time) + '</div>' +
          '<div class="notice-title">' + esc(n.title) + '</div>' +
          '<div class="notice-content">' + esc(n.content) + '</div>' +
        '</div>'
      );
    }).join('');
  }

  function init() {
    renderCarousel();
    bindCarousel();
    startAuto();
    renderQuickActions();
    renderNotices();
  }

  window.Dashboard = {
    init: init,
    loadOverview: loadOverview
  };
})(window);
