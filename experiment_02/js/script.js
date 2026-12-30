document.addEventListener('DOMContentLoaded', function() {
  
  /* ================= 1. 大轮播图控制（3张） ================= */
  const heroSlides = document.querySelectorAll('.hero-slide');
  const heroDots = document.querySelector('.hero-dots');
  let heroIndex = 0;
  let heroTimer;

  // 动态生成圆点
  heroSlides.forEach((_, i) => {
    const li = document.createElement('li');
    if(i === 0) li.classList.add('active');
    li.addEventListener('click', () => goToHeroSlide(i));
    heroDots.appendChild(li);
  });
  const hDots = document.querySelectorAll('.hero-dots li');

  function goToHeroSlide(index) {
    heroSlides[heroIndex].classList.remove('active');
    hDots[heroIndex].classList.remove('active');
    heroIndex = (index + heroSlides.length) % heroSlides.length;
    heroSlides[heroIndex].classList.add('active');
    hDots[heroIndex].classList.add('active');
  }

  function startHeroAutoPlay() {
    heroTimer = setInterval(() => goToHeroSlide(heroIndex + 1), 4000);
  }
  
  const heroCarousel = document.querySelector('.hero-carousel');
  heroCarousel.addEventListener('mouseenter', () => clearInterval(heroTimer));
  heroCarousel.addEventListener('mouseleave', startHeroAutoPlay);
  startHeroAutoPlay();

  /* ================= 2. 左侧小轮播图控制（4张） ================= */
  const miniSlides = document.querySelectorAll('.mini-slide');
  const miniDots = document.querySelector('.mini-dots');
  let miniIndex = 0;
  let miniTimer;

  miniSlides.forEach((_, i) => {
    const li = document.createElement('li');
    if(i === 0) li.classList.add('active');
    li.addEventListener('click', () => goToMiniSlide(i));
    miniDots.appendChild(li);
  });
  const mDots = document.querySelectorAll('.mini-dots li');

  function goToMiniSlide(index) {
    miniSlides[miniIndex].classList.remove('active');
    mDots[miniIndex].classList.remove('active');
    miniIndex = (index + miniSlides.length) % miniSlides.length;
    miniSlides[miniIndex].classList.add('active');
    mDots[miniIndex].classList.add('active');
  }

  function startMiniAutoPlay() {
    miniTimer = setInterval(() => goToMiniSlide(miniIndex + 1), 3000);
  }

  const miniCarousel = document.querySelector('.mini-carousel');
  miniCarousel.addEventListener('mouseenter', () => clearInterval(miniTimer));
  miniCarousel.addEventListener('mouseleave', startMiniAutoPlay);
  startMiniAutoPlay();

  /* ================= 3. 导航栏登录按钮 ================= */
  const navLogin = document.getElementById('navLogin');
  navLogin.addEventListener('click', function(e) {
    e.preventDefault();
    openModal();
  });

  /* ================= 4. 下拉列表导航跳转与触发 ================= */
  const quickNav = document.getElementById('quickNav');
  quickNav.addEventListener('change', function() {
    const val = this.value;
    if(val === 'news') document.getElementById('news').scrollIntoView({behavior: 'smooth'});
    else if(val === 'notice') document.getElementById('notice').scrollIntoView({behavior: 'smooth'});
    else if(val === 'login') openModal();
    this.value = ''; // 重置
  });

  /* ================= 5. 返回顶部按钮 ================= */
  const backToTop = document.getElementById('backToTop');
  window.addEventListener('scroll', () => {
    if(window.scrollY > 300) backToTop.classList.add('show');
    else backToTop.classList.remove('show');
  });
  backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ================= 6. 登录表单验证 ================= */
  const loginModal = document.getElementById('loginModal');
  const closeLogin = document.getElementById('closeLogin');
  const loginForm = document.getElementById('loginForm');
  const loginTip = document.getElementById('loginTip');

  const usernameInput = document.getElementById('username');
  const passwordInput = document.getElementById('password');
  const captchaInput = document.getElementById('captcha');
  
  const errUsername = document.getElementById('err-username');
  const errPassword = document.getElementById('err-password');
  const errCaptcha = document.getElementById('err-captcha');

  function openModal() { 
    loginModal.classList.add('show'); 
    drawCaptcha(); 
  }
  function closeModal() { 
    loginModal.classList.remove('show'); 
    loginForm.reset(); 
    clearErrors(); 
    loginTip.textContent = ''; 
  }

  closeLogin.addEventListener('click', closeModal);
  loginModal.addEventListener('click', (e) => { if(e.target === loginModal) closeModal(); });

  // 生成验证码
  const captchaCanvas = document.getElementById('captchaCanvas');
  const ctx = captchaCanvas.getContext('2d');
  let currentCaptcha = '';

  function drawCaptcha() {
    ctx.fillStyle = '#f0f0f0'; 
    ctx.fillRect(0, 0, 100, 40);
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    currentCaptcha = '';
    for(let i=0; i<4; i++) {
      const char = chars[Math.floor(Math.random() * chars.length)];
      currentCaptcha += char;
      ctx.font = '22px Arial';
      ctx.fillStyle = `rgb(${Math.random()*100},${Math.random()*100},${Math.random()*100})`;
      ctx.save();
      ctx.translate(15 + i*20, 28);
      ctx.rotate((Math.random() - 0.5) * 0.5);
      ctx.fillText(char, 0, 0);
      ctx.restore();
    }
    // 干扰线
    for(let i=0; i<3; i++){
      ctx.beginPath();
      ctx.moveTo(Math.random()*100, Math.random()*40);
      ctx.lineTo(Math.random()*100, Math.random()*40);
      ctx.strokeStyle = `rgba(${Math.random()*255},${Math.random()*255},${Math.random()*255},0.5)`;
      ctx.stroke();
    }
  }
  captchaCanvas.addEventListener('click', drawCaptcha);

  // 校验函数
  function showError(input, errEl, msg) {
    input.classList.add('invalid');
    errEl.textContent = msg;
    errEl.classList.add('show');
  }
  function clearError(input, errEl) {
    input.classList.remove('invalid');
    errEl.textContent = '';
    errEl.classList.remove('show');
  }
  function clearErrors() {
    clearError(usernameInput, errUsername);
    clearError(passwordInput, errPassword);
    clearError(captchaInput, errCaptcha);
  }

  // 实时监听清除错误
  usernameInput.addEventListener('input', () => { if(usernameInput.value.trim() !== '') clearError(usernameInput, errUsername); });
  passwordInput.addEventListener('input', () => { if(passwordInput.value.length >= 8) clearError(passwordInput, errPassword); });
  captchaInput.addEventListener('input', () => { if(captchaInput.value.trim() !== '') clearError(captchaInput, errCaptcha); });

  // 提交校验
  loginForm.addEventListener('submit', function(e) {
    e.preventDefault();
    let isValid = true;

    // 验证学号/工号（必须为6位数字）
    const username = usernameInput.value.trim();
    const idRegex = /^\d{6}$/;
    if(username === '') {
      showError(usernameInput, errUsername, '请输入学号/工号');
      isValid = false;
    } else if(!idRegex.test(username)) {
      showError(usernameInput, errUsername, '学号/工号必须为6位数字');
      isValid = false;
    } else {
      clearError(usernameInput, errUsername);
    }

    // 验证密码（至少8位，须同时包含字母和数字）
    const password = passwordInput.value;
    const pwdRegex = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;
    if(password === '') {
      showError(passwordInput, errPassword, '请输入密码');
      isValid = false;
    } else if(password.length < 8) {
      showError(passwordInput, errPassword, '密码长度不能少于8位');
      isValid = false;
    } else if(!pwdRegex.test(password)) {
      showError(passwordInput, errPassword, '密码须同时包含字母和数字');
      isValid = false;
    } else {
      clearError(passwordInput, errPassword);
    }

    // 验证验证码
    const captcha = captchaInput.value.trim();
    if(captcha === '') {
      showError(captchaInput, errCaptcha, '请输入验证码');
      isValid = false;
    } else if(captcha.toLowerCase() !== currentCaptcha.toLowerCase()) {
      showError(captchaInput, errCaptcha, '验证码错误，请重试');
      drawCaptcha();
      isValid = false;
    } else {
      clearError(captchaInput, errCaptcha);
    }

    // 全部验证通过
    if(isValid) {
      loginTip.textContent = '验证成功，正在进入系统...';
      setTimeout(() => {
        closeModal();
        alert('模拟登录成功！欢迎您：' + username);
      }, 1000);
    } else {
      drawCaptcha(); // 失败刷新验证码
      captchaInput.value = '';
    }
  });

});
