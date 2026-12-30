/* ==================== 登录 / 注册视图 ==================== */
(function (window) {
  'use strict';

  let mode = 'login'; // login | register

  /* ---------- 视图切换 ---------- */
  function showLogin() {
    var layer = document.getElementById('authLayer');
    if (!layer) {
      // 浏览器缓存了旧版 index.html（无登录层），带时间戳强制重新加载
      location.replace(location.pathname + '?t=' + Date.now());
      return;
    }
    layer.hidden = false;
    document.getElementById('layoutRoot').hidden = true;
  }

  function hideLogin() {
    document.getElementById('authLayer').hidden = true;
    document.getElementById('layoutRoot').hidden = false;
  }

  function setMode(m) {
    mode = m;
    document.querySelectorAll('.auth-tab').forEach(function (t) {
      t.classList.toggle('active', t.getAttribute('data-mode') === m);
    });
    document.getElementById('auth_nicknameItem').hidden = m !== 'register';
    document.getElementById('auth_confirmItem').hidden = m !== 'register';
    document.getElementById('auth_submit').textContent = m === 'login' ? '登 录' : '注 册';
    setErr('');
    document.getElementById('auth_password').value = '';
    document.getElementById('auth_confirm').value = '';
  }

  function setErr(msg) {
    document.getElementById('auth_err').textContent = msg || '';
  }

  /* ---------- 顶栏用户信息 ---------- */
  function setUser(user) {
    const el = document.getElementById('pageUser');
    if (el) {
      el.textContent = (user && (user.nickname || user.username)) || '';
    }
  }

  /* ---------- 提交登录 / 注册 ---------- */
  function submit() {
    const username = document.getElementById('auth_username').value.trim();
    const password = document.getElementById('auth_password').value;
    const confirm = document.getElementById('auth_confirm').value;
    const nickname = document.getElementById('auth_nickname').value.trim();

    if (!username) {
      setErr('请输入用户名');
      return;
    }
    if (!password) {
      setErr('请输入密码');
      return;
    }
    if (mode === 'register') {
      if (password.length < 6) {
        setErr('密码长度不能少于 6 位');
        return;
      }
      if (password !== confirm) {
        setErr('两次输入的密码不一致');
        return;
      }
    }
    setErr('');

    if (mode === 'login') {
      api
        .post('/api/auth/login', { username: username, password: password })
        .then(function (data) {
          setToken(data.token);
          setUser(data.user);
          showToast('登录成功', 'success');
          hideLogin();
          if (window.initApp) {
            window.initApp();
          }
        })
        .catch(function () {});
    } else {
      api
        .post('/api/auth/register', {
          username: username,
          password: password,
          nickname: nickname
        })
        .then(function () {
          showToast('注册成功，请登录', 'success');
          setMode('login');
        })
        .catch(function () {});
    }
  }

  /* ---------- 退出登录 ---------- */
  function logout() {
    setToken('');
    setUser(null);
    showToast('已退出登录', 'success');
    showLogin();
  }

  /* ---------- 初始化 ---------- */
  function init() {
    document.querySelectorAll('.auth-tab').forEach(function (t) {
      t.onclick = function () {
        setMode(t.getAttribute('data-mode'));
      };
    });
    document.getElementById('auth_submit').onclick = submit;
    document.getElementById('auth_password').onkeyup = function (e) {
      if (e.key === 'Enter') {
        submit();
      }
    };
    document.getElementById('auth_confirm').onkeyup = function (e) {
      if (e.key === 'Enter') {
        submit();
      }
    };
    document.getElementById('btnLogout').onclick = logout;

    // 已有令牌则校验有效性，无令牌直接显示登录页
    if (getToken()) {
      window.__silentAuth = true; // 初始化校验阶段静默处理 401，不弹提示
      api
        .get('/api/auth/me')
        .then(function (user) {
          window.__silentAuth = false;
          setUser(user);
          hideLogin();
          if (window.initApp) {
            window.initApp();
          }
        })
        .catch(function () {
          window.__silentAuth = false;
          setToken('');
          showLogin();
        });
    } else {
      showLogin();
    }
  }

  window.Auth = {
    init: init,
    showLogin: showLogin,
    hideLogin: hideLogin,
    logout: logout
  };
})(window);
