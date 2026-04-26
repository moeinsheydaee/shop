class GiftAuthModal extends HTMLElement {
  connectedCallback() {
    if (this._mounted) return;
    this._mounted = true;
    this.render();

    this.backdrop = this.querySelector('[data-backdrop]');
    this.closeBtn = this.querySelector('[data-close]');
    this.titleEl = this.querySelector('[data-title]');
    this.steps = {
      phone: this.querySelector('[data-step="phone"]'),
      otp: this.querySelector('[data-step="otp"]'),
      name: this.querySelector('[data-step="name"]'),
      interests: this.querySelector('[data-step="interests"]')
    };

    this.phoneInput = this.querySelector('[data-phone]');
    this.otpInput = this.querySelector('[data-otp]');
    this.nameInput = this.querySelector('[data-name]');
    this.counter = this.querySelector('[data-counter]');
    this.interestsWrap = this.querySelector('[data-interests]');
    this.interestButtons = Array.from(this.querySelectorAll('[data-interest]'));
    this.welcomeModal = this.querySelector('[data-welcome]');
    this.welcomeClose = this.querySelector('[data-welcome-close]');

    this.state = {
      phone: '',
      isExistingUser: false,
      selectedInterests: []
    };

    this.bindEvents();

    const triggerId = this.getAttribute('trigger-id');
    if (triggerId) {
      const trigger = document.getElementById(triggerId);
      if (trigger) trigger.addEventListener('click', () => this.open());
    }
  }

  bindEvents() {
    this.onEsc = (event) => {
      if (event.key === 'Escape') {
        if (this.welcomeModal.classList.contains('is-open')) {
          this.hideWelcome();
          return;
        }
        this.close();
      }
    };

    this.closeBtn.addEventListener('click', () => this.close());
    this.backdrop.addEventListener('click', (event) => {
      if (event.target === this.backdrop) this.close();
    });

    this.querySelector('[data-go-otp]').addEventListener('click', () => this.handlePhone());
    this.querySelector('[data-check-otp]').addEventListener('click', () => this.handleOtp());
    this.querySelector('[data-go-interests]').addEventListener('click', () => this.handleName());
    this.querySelector('[data-submit-interests]').addEventListener('click', () => this.submitSignup());

    this.interestButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const value = btn.getAttribute('data-interest');
        const index = this.state.selectedInterests.indexOf(value);
        if (index >= 0) {
          this.state.selectedInterests.splice(index, 1);
          btn.classList.remove('is-selected');
        } else {
          this.state.selectedInterests.push(value);
          btn.classList.add('is-selected');
        }
        this.counter.textContent = `${this.state.selectedInterests.length} مورد انتخاب شده`;
      });
    });

    this.welcomeClose.addEventListener('click', () => {
      this.hideWelcome();
      this.close();
    });
  }

  open() {
    this.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', this.onEsc);
    this.goStep('phone');
    requestAnimationFrame(() => this.classList.add('is-visible'));
  }

  close() {
    this.classList.remove('is-visible');
    this.hideWelcome();
    setTimeout(() => {
      this.classList.remove('is-open');
      document.body.style.overflow = '';
      window.removeEventListener('keydown', this.onEsc);
      this.resetState();
    }, 260);
  }

  resetState() {
    this.state = { phone: '', isExistingUser: false, selectedInterests: [] };
    this.phoneInput.value = '';
    this.otpInput.value = '';
    this.nameInput.value = '';
    this.counter.textContent = '0 مورد انتخاب شده';
    this.interestButtons.forEach((btn) => btn.classList.remove('is-selected'));
    this.goStep('phone');
  }

  normalizePhone(phone) {
    const persianDigits = '۰۱۲۳۴۵۶۷۸۹';
    const arabicDigits = '٠١٢٣٤٥٦٧٨٩';
    const latinized = (phone || '')
      .split('')
      .map((char) => {
        const faIndex = persianDigits.indexOf(char);
        if (faIndex >= 0) return String(faIndex);
        const arIndex = arabicDigits.indexOf(char);
        if (arIndex >= 0) return String(arIndex);
        return char;
      })
      .join('');

    const digits = latinized.replace(/\D/g, '');
    if (digits.length === 10 && digits.startsWith('9')) return `0${digits}`;
    return digits.slice(-11);
  }

  getUsers() {
    return JSON.parse(localStorage.getItem('golbaran_users') || '{}');
  }

  saveUsers(users) {
    localStorage.setItem('golbaran_users', JSON.stringify(users));
  }

  setCurrentUser(user) {
    localStorage.setItem('golbaran_current_user', JSON.stringify(user));
    this.dispatchEvent(new CustomEvent('auth-success', { detail: user, bubbles: true }));
  }

  handlePhone() {
    const phone = this.normalizePhone(this.phoneInput.value || '');
    if (!/^09\d{9}$/.test(phone)) {
      alert('لطفا شماره تماس معتبر وارد کنید.');
      return;
    }

    this.state.phone = phone;
    const users = this.getUsers();
    this.state.isExistingUser = Boolean(users[phone]);
    this.goStep('otp');
  }

  handleOtp() {
    const otp = (this.otpInput.value || '').trim();
    if (otp.length < 4) {
      alert('کد تایید را وارد کنید.');
      return;
    }

    if (this.state.isExistingUser) {
      const users = this.getUsers();
      const user = users[this.state.phone];
      this.setCurrentUser(user);
      this.close();
      return;
    }

    this.goStep('name');
  }

  handleName() {
    const name = (this.nameInput.value || '').trim();
    if (name.length < 3) {
      alert('لطفا نام و نام خانوادگی را کامل وارد کنید.');
      return;
    }
    this.state.fullName = name;
    this.goStep('interests');
  }

  submitSignup() {
    if (!this.state.selectedInterests.length) {
      alert('حداقل یک مورد از علایق را انتخاب کنید.');
      return;
    }

    const user = {
      phone: this.state.phone,
      fullName: this.state.fullName,
      interests: this.state.selectedInterests
    };
    const users = this.getUsers();
    users[this.state.phone] = user;
    this.saveUsers(users);
    this.setCurrentUser(user);
    this.showWelcome();
  }

  showWelcome() {
    this.welcomeModal.classList.add('is-open');
  }

  hideWelcome() {
    this.welcomeModal.classList.remove('is-open');
  }

  goStep(step) {
    Object.entries(this.steps).forEach(([key, node]) => {
      node.hidden = key !== step;
    });

    const titles = {
      phone: 'خوش آمدید به سایت گلباران',
      otp: 'ورود با کد تایید',
      name: 'تکمیل ثبت نام',
      interests: 'علایق گل و گیاه شما'
    };
    this.titleEl.textContent = titles[step] || titles.phone;
  }

  render() {
    this.innerHTML = `
      <style>
        gift-auth-modal { position: fixed; inset: 0; z-index: 120; display: none; }
        gift-auth-modal.is-open { display: block; }
        .gift-modal-backdrop { position: absolute; inset: 0; background: rgba(18,34,25,0.46); backdrop-filter: blur(3px); display: flex; align-items: center; justify-content: center; padding: 18px; opacity: 0; transition: opacity 260ms ease; }
        .gift-modal-panel { width: min(940px, 96vw); background: #fff; border: 1px solid #d9e2d4; border-radius: 22px; overflow: hidden; box-shadow: 0 26px 52px rgba(25,48,34,0.2); display: grid; grid-template-columns: 1fr 1fr; position: relative; transform: translateY(16px) scale(0.97); opacity: 0; transition: transform 300ms cubic-bezier(0.22,1,0.36,1), opacity 300ms ease; }
        gift-auth-modal.is-visible .gift-modal-backdrop { opacity: 1; }
        gift-auth-modal.is-visible .gift-modal-panel { transform: translateY(0) scale(1); opacity: 1; }
        .gift-modal-close { position: absolute; top: 10px; left: 10px; width: 34px; height: 34px; border-radius: 10px; border: 1px solid #c8d8bf; background: #f3f8ee; color: #245f3c; font-size: 1rem; cursor: pointer; z-index: 2; }
        .gift-modal-form { padding: 34px 28px; display: flex; flex-direction: column; gap: 14px; font-family: "RokhFaNum", Tahoma, "Segoe UI", sans-serif; color: #1f3d2b; }
        .gift-modal-form h3 { font-size: clamp(1.2rem, 2.8vw, 1.8rem); line-height: 1.7; }
        .gift-modal-form p { color: #5b6f60; font-size: 0.92rem; margin-bottom: 6px; }
        .gift-modal-input { width: 100%; border: 1px solid #c5d7bc; border-radius: 12px; padding: 12px 13px; font-family: inherit; font-size: 0.94rem; outline: none; background: #fff; }
        .gift-modal-input:focus { border-color: #2f7d4e; box-shadow: 0 0 0 3px rgba(47, 125, 78, 0.14); }
        .gift-modal-submit { border: none; border-radius: 12px; padding: 12px 14px; font-family: inherit; font-size: 0.94rem; font-weight: 700; color: #fff; background: linear-gradient(135deg, #2f7d4e, #245f3c); cursor: pointer; }
        .interests-list { max-height: 220px; overflow: auto; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; padding-left: 4px; }
        .interest-btn { border: 1px solid #cfe0c4; background: #f6fbf2; border-radius: 12px; padding: 8px; font-family: inherit; cursor: pointer; text-align: center; }
        .interest-btn img { width: 100%; aspect-ratio: 1 / 1; object-fit: cover; border-radius: 8px; margin-bottom: 6px; }
        .interest-btn span { display: block; font-size: 0.82rem; color: #31513d; font-weight: 700; }
        .interest-btn.is-selected { border-color: #2f7d4e; box-shadow: 0 0 0 2px rgba(47, 125, 78, 0.18) inset; }
        .selected-count { font-size: 0.86rem; color: #31513d; font-weight: 700; }
        .gift-modal-visual { min-height: 360px; border-inline-start: 1px solid #d9e2d4; background: linear-gradient(150deg, rgba(36,95,60,0.24), rgba(22,43,30,0.12)), url('/assets/hero-floral.svg') center/cover; }
        .welcome-overlay { position: absolute; inset: 0; display: none; align-items: center; justify-content: center; background: rgba(14, 28, 20, 0.55); padding: 18px; }
        .welcome-overlay.is-open { display: flex; }
        .welcome-card { width: min(420px, 92%); background: #fff; border-radius: 18px; padding: 16px; text-align: center; box-shadow: 0 16px 34px rgba(18, 34, 25, 0.24); }
        .welcome-card img { width: 92px; height: 92px; object-fit: cover; border-radius: 14px; margin-bottom: 8px; }
        .welcome-card h4 { font-size: 1.06rem; color: #1f3d2b; margin-bottom: 8px; }
        .welcome-card p { color: #5b6f60; font-size: 0.9rem; margin-bottom: 10px; }
        @media (max-width: 760px) {
          .gift-modal-panel { grid-template-columns: 1fr; }
          .gift-modal-visual { min-height: 180px; border-inline-start: none; border-top: 1px solid #d9e2d4; }
          .interests-list { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        }
      </style>
      <div class="gift-modal-backdrop" data-backdrop>
        <div class="gift-modal-panel" role="dialog" aria-modal="true" aria-labelledby="giftModalTitle">
          <button class="gift-modal-close" data-close aria-label="بستن">✕</button>
          <section class="gift-modal-form">
            <h3 id="giftModalTitle" data-title>خوش آمدید به سایت گلباران</h3>

            <div data-step="phone">
              <p>شماره تماس خود را وارد کنید.</p>
              <input class="gift-modal-input" data-phone type="tel" inputmode="numeric" placeholder="مثلا ۰۹۱۲۱۲۳۴۵۶۷" />
              <button class="gift-modal-submit" data-go-otp>دریافت کد تایید</button>
            </div>

            <div data-step="otp" hidden>
              <p>کد تایید پیامک شده را وارد کنید.</p>
              <input class="gift-modal-input" data-otp type="text" inputmode="numeric" placeholder="کد تایید" />
              <button class="gift-modal-submit" data-check-otp>تایید و ادامه</button>
            </div>

            <div data-step="name" hidden>
              <p>برای تکمیل ثبت نام، نام و نام خانوادگی را وارد کنید.</p>
              <input class="gift-modal-input" data-name type="text" placeholder="نام و نام خانوادگی" />
              <button class="gift-modal-submit" data-go-interests>مرحله بعد</button>
            </div>

            <div data-step="interests" hidden>
              <p>علایق گل و گیاه خود را انتخاب کنید.</p>
              <div class="interests-list" data-interests>
                <button type="button" class="interest-btn" data-interest="پتوس"><img src="/assets/product-a.svg" alt="پتوس" /><span>پتوس</span></button>
                <button type="button" class="interest-btn" data-interest="فیکوس"><img src="/assets/product-a.svg" alt="فیکوس" /><span>فیکوس</span></button>
                <button type="button" class="interest-btn" data-interest="سانسوریا"><img src="/assets/product-a.svg" alt="سانسوریا" /><span>سانسوریا</span></button>
                <button type="button" class="interest-btn" data-interest="رز"><img src="/assets/product-b.svg" alt="رز" /><span>رز</span></button>
                <button type="button" class="interest-btn" data-interest="لیلیوم"><img src="/assets/product-b.svg" alt="لیلیوم" /><span>لیلیوم</span></button>
                <button type="button" class="interest-btn" data-interest="ارکیده"><img src="/assets/product-b.svg" alt="ارکیده" /><span>ارکیده</span></button>
                <button type="button" class="interest-btn" data-interest="کاکتوس"><img src="/assets/product-a.svg" alt="کاکتوس" /><span>کاکتوس</span></button>
                <button type="button" class="interest-btn" data-interest="ساکولنت"><img src="/assets/product-a.svg" alt="ساکولنت" /><span>ساکولنت</span></button>
              </div>
              <div class="selected-count" data-counter>0 مورد انتخاب شده</div>
              <button class="gift-modal-submit" data-submit-interests>ثبت</button>
            </div>
          </section>
          <section class="gift-modal-visual" aria-label="تصویر گل و گیاه"></section>

          <div class="welcome-overlay" data-welcome>
            <div class="welcome-card">
              <img src="/assets/hero-floral.svg" alt="خوش آمدید" />
              <h4>به جهان زیبای گلباران خوش آمدید</h4>
              <p>پروفایل شما با موفقیت ایجاد شد.</p>
              <button class="gift-modal-submit" data-welcome-close>ورود به سایت</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }
}

if (!customElements.get('gift-auth-modal')) {
  customElements.define('gift-auth-modal', GiftAuthModal);
}
