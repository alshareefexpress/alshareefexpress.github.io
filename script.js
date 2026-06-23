/* ==========================================
   الشريف للشحن — Front-end Logic
   ========================================== */

(function () {
  'use strict';

  const WA_PHONE = '966565874775'; // International format without '+'
  const PRICE = '23';

  /* -------- Service Selection -------- */
  window.selectService = function (service) {
    const serviceInput = document.getElementById('serviceInput');
    const orderBadge = document.getElementById('orderBadge');
    const cards = document.querySelectorAll('.product-card');

    if (serviceInput) serviceInput.value = service;
    if (orderBadge) orderBadge.textContent = `📦 بوليصة ${service}`;

    cards.forEach((c) => {
      c.classList.toggle('selected', c.dataset.service === service);
    });

    // Smooth scroll to order form
    const orderSection = document.getElementById('order');
    if (orderSection) {
      orderSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      // Focus the first field after a short delay
      setTimeout(() => {
        const first = document.getElementById('senderName');
        if (first) first.focus();
      }, 700);
    }
  };

  /* -------- DOM Ready -------- */
  document.addEventListener('DOMContentLoaded', () => {
    // Update copyright year
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    // Set initial selected card
    const smsCard = document.querySelector('.product-card[data-service="SMSA"]');
    if (smsCard) smsCard.classList.add('selected');

    // Form submission
    const form = document.getElementById('orderForm');
    if (form) form.addEventListener('submit', handleSubmit);

    // Real-time validation clearing
    form?.querySelectorAll('input').forEach((input) => {
      input.addEventListener('input', () => {
        input.classList.remove('invalid');
      });
    });
  });

  /* -------- Form Submit Handler -------- */
  function handleSubmit(e) {
    e.preventDefault();

    const form = e.currentTarget;
    const data = collectData(form);

    // Validate
    const missing = validate(data);
    if (missing.length > 0) {
      showToast(`يرجى تعبئة: ${missing.join('، ')}`, 'error');
      // Highlight first missing field
      const firstMissing = form.querySelector(`[name="${missing[0]}"]`);
      if (firstMissing) {
        firstMissing.classList.add('invalid');
        firstMissing.focus();
        firstMissing.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    const message = buildMessage(data);
    const url = `https://wa.me/${WA_PHONE}?text=${encodeURIComponent(message)}`;

    showToast('✅ جاري تحويلك إلى واتساب...', 'success');

    // Open WhatsApp in new tab
    setTimeout(() => {
      window.open(url, '_blank', 'noopener');
    }, 600);
  }

  /* -------- Collect Form Data -------- */
  function collectData(form) {
    const fd = new FormData(form);
    return {
      service: fd.get('service') || 'SMSA',
      senderName: (fd.get('senderName') || '').trim(),
      senderPhone: (fd.get('senderPhone') || '').trim(),
      senderCity: (fd.get('senderCity') || '').trim(),
      senderAddress: (fd.get('senderAddress') || '').trim(),
      shipmentContent: (fd.get('shipmentContent') || '').trim(),
      shipmentWeight: (fd.get('shipmentWeight') || '').trim(),
      shipmentDims: (fd.get('shipmentDims') || '').trim(),
      receiverName: (fd.get('receiverName') || '').trim(),
      receiverPhone: (fd.get('receiverPhone') || '').trim(),
      receiverCity: (fd.get('receiverCity') || '').trim(),
      receiverAddress: (fd.get('receiverAddress') || '').trim(),
    };
  }

  /* -------- Validate Required Fields -------- */
  function validate(d) {
    const required = [
      ['senderName', 'اسم المرسل'],
      ['senderPhone', 'رقم جوال المرسل'],
      ['senderCity', 'مدينة المرسل'],
      ['senderAddress', 'عنوان المرسل'],
      ['shipmentContent', 'محتوى الشحنة'],
      ['shipmentWeight', 'الوزن'],
      ['shipmentDims', 'الأبعاد'],
      ['receiverName', 'اسم المستلم'],
      ['receiverPhone', 'رقم جوال المستلم'],
      ['receiverCity', 'مدينة المستلم'],
      ['receiverAddress', 'عنوان المستلم'],
    ];
    const missing = [];
    for (const [key, label] of required) {
      if (!d[key]) missing.push(label);
    }
    return missing;
  }

  /* -------- Build WhatsApp Message -------- */
  function buildMessage(d) {
    return `🟡 *طلب بوليصة جديد — الشريف للشحن*

📦 *الخدمة:* ${d.service}

━━━━━━━━━━━━━━━
👤 *بيانات المرسل*
━━━━━━━━━━━━━━━
• الاسم: ${d.senderName}
• الجوال: ${d.senderPhone}
• المدينة: ${d.senderCity}
• العنوان: ${d.senderAddress}

━━━━━━━━━━━━━━━
📦 *تفاصيل الشحنة*
━━━━━━━━━━━━━━━
• المحتوى: ${d.shipmentContent}
• الوزن: ${d.shipmentWeight}
• الأبعاد: ${d.shipmentDims}

━━━━━━━━━━━━━━━
🎯 *بيانات المستلم*
━━━━━━━━━━━━━━━
• الاسم: ${d.receiverName}
• الجوال: ${d.receiverPhone}
• المدينة: ${d.receiverCity}
• العنوان: ${d.receiverAddress}

━━━━━━━━━━━━━━━
💰 *المبلغ المطلوب:* ${PRICE} ريال سعودي
━━━━━━━━━━━━━━━

🔖 النشاط موثّق في منصة العمل الحر
رقم الوثيقة: FL-241032333`;
  }

  /* -------- Toast Notifications -------- */
  let toastTimer = null;
  function showToast(msg, type = 'info') {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.className = `toast show ${type}`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, 3500);
  }
})();
