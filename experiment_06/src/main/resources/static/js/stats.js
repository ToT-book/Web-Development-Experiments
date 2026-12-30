/* ==================== 数据统计：楼层分布 + 经营状态占比 ==================== */
(function (window) {
  'use strict';

  const floorColors = { '1F': '#409EFF', '2F': '#67C23A', '3F': '#E6A23C', 'B1': '#909399' };
  const statusColors = { '营业中': '#67C23A', '空置': '#909399', '装修中': '#E6A23C', '已退租': '#F56C6C' };

  function renderRows(boxId, items, colors) {
    const box = document.getElementById(boxId);
    if (!items || !items.length) {
      box.innerHTML = '<div class="empty">暂无数据</div>';
      return;
    }
    box.innerHTML = items.map(function (it) {
      const color = colors[it.name] || '#409EFF';
      return (
        '<div class="chart-row">' +
          '<span class="chart-label">' + esc(it.name) + '</span>' +
          '<div class="chart-bar"><div class="chart-fill" style="width:' + it.percent + '%;background:' + color + '"></div></div>' +
          '<span class="chart-count">' + it.count + ' 间</span>' +
        '</div>'
      );
    }).join('');
  }

  function load() {
    return api.get('/api/stats').then(function (data) {
      renderRows('floorStats', data.floorDistribution, floorColors);
      renderRows('statusStats', data.statusDistribution, statusColors);
    });
  }

  window.Stats = { load: load };
})(window);
