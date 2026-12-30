/* ==================== 全局工具与 Axios 封装 ==================== */
(function (window) {
  'use strict';

  // ---------- 登录令牌 ----------
  const TOKEN_KEY = 'mall_token';
  let token = localStorage.getItem(TOKEN_KEY) || '';

  function getToken() {
    return token;
  }

  function setToken(t) {
    token = t || '';
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  }

  // ---------- Axios 实例 ----------
  const api = axios.create({ baseURL: '/', timeout: 10000 });

  // 请求拦截器：统一携带 token
  api.interceptors.request.use(function (config) {
    if (token) {
      config.headers.Authorization = 'Bearer ' + token;
    }
    return config;
  });

  // 统一解包后端 Result{code,message,data}：code=200 时返回 data，否则提示错误
  api.interceptors.response.use(
    function (resp) {
      const body = resp.data;
      if (body && typeof body === 'object' && 'code' in body) {
        if (body.code === 200) {
          return body.data;
        }
        showToast(body.message || '请求失败', 'error');
        return Promise.reject(new Error(body.message || '请求失败'));
      }
      return body;
    },
    function (err) {
      // 401：未登录或登录已过期，清除令牌并回到登录页
      if (err.response && err.response.status === 401) {
        setToken('');
        if (window.Auth) {
          window.Auth.showLogin();
        }
        // 页面初始化校验令牌时静默处理，不弹提示（属正常情况）
        if (!window.__silentAuth) {
          showToast('登录已失效，请重新登录', 'error');
        }
        return Promise.reject(err);
      }
      const msg =
        (err.response && err.response.data && err.response.data.message) ||
        err.message ||
        '网络错误';
      showToast(msg, 'error');
      return Promise.reject(err);
    }
  );

  // ---------- 轻提示 ----------
  function showToast(message, type) {
    const container = document.getElementById('toastContainer');
    const el = document.createElement('div');
    el.className = 'toast ' + (type || 'info');
    el.textContent = message;
    container.appendChild(el);
    setTimeout(function () {
      el.classList.add('hide');
    }, 2600);
    setTimeout(function () {
      if (el.parentNode) {
        container.removeChild(el);
      }
    }, 3000);
  }

  // ---------- 确认框（返回 Promise） ----------
  function showConfirm(message, title) {
    return new Promise(function (resolve, reject) {
      const modal = document.getElementById('confirmModal');
      document.getElementById('confirmTitle').textContent = title || '提示';
      document.getElementById('confirmMessage').textContent = message;
      modal.hidden = false;

      const okBtn = document.getElementById('confirmOk');
      const cancelBtn = document.getElementById('confirmCancel');

      function cleanup() {
        modal.hidden = true;
        okBtn.onclick = null;
        cancelBtn.onclick = null;
      }
      okBtn.onclick = function () {
        cleanup();
        resolve();
      };
      cancelBtn.onclick = function () {
        cleanup();
        reject();
      };
    });
  }

  // ---------- 弹窗开关 ----------
  function openModal(id) {
    document.getElementById(id).hidden = false;
  }
  function closeModal(id) {
    document.getElementById(id).hidden = true;
  }

  // ---------- 数字千分位 ----------
  function fmtMoney(n) {
    if (n === null || n === undefined || n === '') {
      return '';
    }
    return Number(n).toLocaleString('zh-CN');
  }

  // ---------- HTML 转义，防止 XSS ----------
  function esc(str) {
    if (str === null || str === undefined) {
      return '';
    }
    return String(str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // ---------- 带鉴权令牌的文件下载（Axios Blob） ----------
  // 说明：后端导出/附件接口受 JWT 拦截器保护，window.open 不会携带 Authorization 头会返回 401；
  // 改用 axios 携带 token 请求 Blob，再通过临时 <a download> 触发浏览器保存，错误提示复用上方响应拦截器。
  function downloadAuthFile(url, filename) {
    return api.get(url, { responseType: 'blob', timeout: 30000 })
      .then(function (blob) {
        if (!blob || blob.size === 0) {
          showToast('文件内容为空，下载取消', 'warning');
          return;
        }
        const objUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = objUrl;
        a.download = filename || 'download';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(function () {
          URL.revokeObjectURL(objUrl);
        }, 1500);
      })
      .catch(function () {
        // 错误提示已在响应拦截器中统一处理
      });
  }

  // 暴露到全局
  window.api = api;
  window.showToast = showToast;
  window.showConfirm = showConfirm;
  window.openModal = openModal;
  window.closeModal = closeModal;
  window.fmtMoney = fmtMoney;
  window.esc = esc;
  window.getToken = getToken;
  window.setToken = setToken;
  window.downloadAuthFile = downloadAuthFile;
})(window);
