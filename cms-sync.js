/**
 * L - TRAVELING — synchroniseur public.
 * À coller dans le fichier HTML fourni, juste avant </body>.
 * Le site ne lit QUE des données publiques (clé publishable/anon). Aucune écriture admin.
 */
(function () {
  'use strict';

  var CFG = {
    url: 'https://rokzikmjkdmilxrvanos.supabase.co',
    key: 'sb_publishable_rV_f2I7_y5VuHkXOuo5VWA_9VZHrBbD'
  };
  var REST = CFG.url + '/rest/v1/';

  if (!document.getElementById('ltv-price-style')) {
    var priceStyle = document.createElement('style');
    priceStyle.id = 'ltv-price-style';
    priceStyle.textContent = `
      .ltv-prices{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap;margin:10px 0 6px}
      .ltv-price-old{font-size:14px;color:#8c8c8c;text-decoration:line-through;text-decoration-thickness:2px;text-decoration-color:#c50916}
      .ltv-price-new{font-size:22px;font-weight:900;color:#fff;background:linear-gradient(100deg,#fff6cf,#d9a441,#fffbe8,#b97a1d);background-size:220% 100%;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;animation:ltvPricePulse 1.8s ease-in-out infinite,ltvGoldSlide 5s linear infinite;filter:drop-shadow(0 0 8px #d9a44199)}
      @keyframes ltvPricePulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.72;transform:scale(1.045)}}
      @keyframes ltvGoldSlide{to{background-position:220% 0}}
      .ltv-price-note{font-size:12px;color:#c50916;font-weight:700;line-height:1.45}
      .ltv-details{list-style:none;padding:0;margin:10px 0 0;display:grid;gap:5px;font-size:13px;color:#444}
      .ltv-details li{padding-left:18px;position:relative}
      .ltv-details li:before{content:'✓';position:absolute;left:0;color:#c50916;font-weight:900}
      .ltv-cat{display:inline-block;margin-top:8px;color:#c50916;font-weight:800;font-size:11px;letter-spacing:.4px;text-transform:uppercase}
      @media(prefers-reduced-motion:reduce){.ltv-price-new{animation:none}}
    `;
    document.head.appendChild(priceStyle);
  }

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function md(v) {
    return esc(v).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>').replace(/\n/g, '<br>');
  }
  function headers() {
    return { 'apikey': CFG.key, 'Authorization': 'Bearer ' + CFG.key, 'Accept': 'application/json' };
  }
  async function get(table, query) {
    try {
      var res = await fetch(REST + table + '?' + (query || 'select=*'), { headers: headers() });
      if (!res.ok) throw new Error(table + ' HTTP ' + res.status);
      return await res.json();
    } catch (e) {
      console.warn('[LTV-CMS] lecture ' + table + ' impossible:', e);
      return [];
    }
  }
  function setText(sel, value) {
    var el = document.querySelector(sel);
    if (el && value) el.textContent = value;
  }
  function setHref(sel, value) {
    var el = document.querySelector(sel);
    if (el && value) el.setAttribute('href', value);
  }

  function applySettings(rows) {
    var s = rows && rows[0];
    if (!s) return;
    if (s.company_name) {
      document.title = s.company_name + ' | Votre voyage commence ici';
      setText('.brand span', s.company_name);
      var strong = document.querySelector('footer strong');
      if (strong) strong.textContent = s.company_name;
    }
    if (s.logo_url) {
      var logo = document.querySelector('.brand img');
      if (logo) logo.setAttribute('src', s.logo_url);
    }
    if (s.hero_title) {
      var h1 = document.querySelector('.hero h1');
      if (h1) h1.innerHTML = esc(s.hero_title).replace(/\n/g, '<br>');
    }
    if (s.hero_subtitle) setText('.hero p', s.hero_subtitle);
    if (s.hero_image_url) {
      var heroImg = document.querySelector('.hero-logo img');
      if (heroImg) heroImg.setAttribute('src', s.hero_image_url);
    }
    if (s.hero_primary_cta_label) setText('.hero-actions a:first-child', s.hero_primary_cta_label);
    if (s.hero_primary_cta_url) setHref('.hero-actions a:first-child', s.hero_primary_cta_url);
    if (s.hero_secondary_cta_label) setText('.hero-actions a:nth-child(2)', s.hero_secondary_cta_label);
    if (s.hero_secondary_cta_url) setHref('.hero-actions a:nth-child(2)', s.hero_secondary_cta_url);
    if (s.intro_text) setText('.about-copy > p', s.intro_text);

    if (s.email) {
      var mail = document.querySelector('.topbar a[href^="mailto:"]');
      if (mail) { mail.textContent = s.email; mail.href = 'mailto:' + s.email; }
      var mail2 = document.querySelector('.contact-info a[href^="mailto:"]');
      if (mail2) {
        mail2.href = 'mailto:' + s.email;
        var st = mail2.querySelector('strong'); if (st) st.textContent = s.email;
      }
    }
    if (s.phone) {
      var digits = s.phone.replace(/\D/g, '');
      var tel = document.querySelector('.topbar a[href^="tel:"]');
      if (tel) { tel.textContent = s.phone; tel.href = 'tel:+' + digits; }
      var tel2 = document.querySelector('.contact-info a[href^="tel:"]');
      if (tel2) {
        tel2.href = 'tel:+' + digits;
        var st2 = tel2.querySelector('strong'); if (st2) st2.textContent = s.phone;
      }
    }
    if (s.address) {
      var items = document.querySelectorAll('.contact-item');
      for (var i = 0; i < items.length; i++) {
        if (items[i].textContent.indexOf('Adresse') !== -1) {
          var strong = items[i].querySelector('strong'); if (strong) strong.textContent = s.address;
        }
      }
    }
    if (s.whatsapp) {
      var wa = 'https://wa.me/' + s.whatsapp.replace(/\D/g, '');
      var waBtn = document.querySelector('.contact-buttons a:first-child');
      if (waBtn) waBtn.href = wa;
      var float = document.querySelector('.wa-float');
      if (float) float.href = wa;
    }
    if (s.facebook_url) {
      var fb = document.querySelectorAll('.contact-buttons a')[1];
      if (fb) fb.href = s.facebook_url;
    }
    if (s.instagram_url || s.linkedin_url || s.tiktok_url) {
      var extra = [s.instagram_url, s.linkedin_url, s.tiktok_url].filter(Boolean)
        .map(function (u, i) { return '<a class="btn btn-light" href="' + esc(u) + '" target="_blank" rel="noopener">' + ['Instagram', 'LinkedIn', 'TikTok'][i] + ' ↗</a>'; }).join('');
      var panel = document.querySelector('.contact-buttons');
      if (panel && !document.getElementById('ltv-socials')) {
        var div = document.createElement('div'); div.id = 'ltv-socials'; div.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;margin-top:10px'; div.innerHTML = extra; panel.parentNode.appendChild(div);
      }
    }
  }

  function renderAnnonces(rows) {
    var old = document.getElementById('ltv-banner');
    if (old) old.remove();
    var list = (rows || []).filter(function (a) { return a.featured; }).slice(0, 3);
    if (!list.length) return;
    var html = '<div id="ltv-banner" style="background:linear-gradient(90deg,#151515,#a50b14);color:#fff;padding:14px 0">' +
      '<div class="container" style="display:flex;gap:18px;flex-wrap:wrap;align-items:center;justify-content:space-between">' +
      list.map(function (a) {
        return '<div style="flex:1 1 220px"><strong style="color:#ffb9bd;font-size:12px">ACTUALITÉ</strong><div style="font-weight:800">' + esc(a.title) + '</div>' +
          (a.description ? '<div style="font-size:13px;opacity:.85">' + esc(a.description).slice(0, 120) + '</div>' : '') + '</div>';
      }).join('') + '</div></div>';
    var topbar = document.querySelector('.topbar');
    if (topbar) topbar.insertAdjacentHTML('afterend', html);
  }

  function renderPublications(rows) {
    var old = document.getElementById('ltv-actualites');
    if (old) old.remove();
    if (!rows || !rows.length) return;
    var html = '<section class="services" id="ltv-actualites"><div class="container"><div class="section-head">' +
      '<span class="kicker">À la une</span><h2>Actualités & publications</h2></div><div class="cards">' +
      rows.map(function (p) {
        return '<article class="service-card">' +
          (p.cover_url ? '<img src="' + esc(p.cover_url) + '" alt="" style="width:100%;height:150px;object-fit:cover;border-radius:12px;margin-bottom:12px">' : '') +
          '<div class="service-icon">✦</div><h3>' + esc(p.title) + '</h3>' +
          '<p>' + md(p.excerpt || String(p.body || '').slice(0, 180)) + '</p>' +
          (p.category ? '<small style="color:#c50916;font-weight:700">' + esc(p.category) + '</small>' : '') +
          '</article>';
      }).join('') + '</div></div></section>';
    var contact = document.querySelector('section.contact');
    if (contact) contact.insertAdjacentHTML('beforebegin', html);
  }

  function renderServices(rows) {
    var olds = document.querySelectorAll('[data-ltv-dynamic="1"]');
    for (var i = 0; i < olds.length; i++) olds[i].remove();
    if (!rows || !rows.length) return;
    var grid = document.querySelector('#services .cards');
    if (!grid) return;
    rows.forEach(function (s) {
      var art = document.createElement('article');
      art.className = 'service-card';
      art.setAttribute('data-ltv-dynamic', '1');
      var details = '';
      if (s.details) {
        details = '<ul class="ltv-details">' + String(s.details).split('\n').map(function (line) {
          var t = line.trim();
          return t ? '<li>' + esc(t) + '</li>' : '';
        }).filter(Boolean).join('') + '</ul>';
      }
      var prices = '';
      if (s.old_price || s.new_price) {
        prices = '<div class="ltv-prices">' +
          (s.old_price ? '<span class="ltv-price-old">' + esc(s.old_price) + '</span>' : '') +
          (s.new_price ? '<span class="ltv-price-new">' + esc(s.new_price) + '</span>' : '') +
          '</div>' +
          (s.price_note ? '<div class="ltv-price-note">' + md(s.price_note) + '</div>' : '');
      }
      art.innerHTML = '<div class="service-icon">' + (s.icon_url ? '<img src="' + esc(s.icon_url) + '" alt="" style="width:32px;height:32px;object-fit:contain">' : '✦') + '</div>' +
        '<h3>' + esc(s.name) + '</h3>' +
        (s.description ? '<p>' + md(s.description) + '</p>' : '') +
        (s.category ? '<span class="ltv-cat">' + esc(s.category) + '</span>' : '') +
        details + prices +
        (s.cta_label ? '<a class="more" href="' + esc(s.cta_url || '#contact') + '" target="_blank" rel="noopener">' + esc(s.cta_label) + ' →</a>' : '');
      grid.appendChild(art);
    });
  }

  function renderHomeSections(rows) {
    var olds = document.querySelectorAll('[data-ltv-section="1"]');
    for (var i = 0; i < olds.length; i++) olds[i].remove();
    (rows || []).forEach(function (s) {
      var sec = document.createElement('section');
      sec.className = 'services';
      sec.setAttribute('data-ltv-section', '1');
      sec.innerHTML = '<div class="container"><div class="section-head"><span class="kicker">' + esc(s.section_key || '') + '</span>' +
        '<h2>' + esc(s.title || '') + '</h2><p>' + md(s.body) + '</p></div>' +
        (s.button_label ? '<div style="text-align:center"><a class="btn btn-red" href="' + esc(s.button_url || '#contact') + '">' + esc(s.button_label) + '</a></div>' : '') + '</div>';
      var contact = document.querySelector('section.contact');
      if (contact) contact.insertAdjacentHTML('beforebegin', sec.outerHTML);
    });
  }

  function renderContactForm() {
    if (document.getElementById('ltv-contact-form')) return;
    var panel = document.querySelector('.contact-panel');
    if (!panel) return;
    var wrap = document.createElement('form');
    wrap.id = 'ltv-contact-form';
    wrap.style.cssText = 'margin-top:14px;display:grid;gap:8px';
    wrap.innerHTML = '<input required placeholder="Votre nom" name="name" style="padding:11px;border:1px solid #eee;border-radius:10px">' +
      '<input placeholder="Téléphone" name="phone" style="padding:11px;border:1px solid #eee;border-radius:10px">' +
      '<input type="email" placeholder="E-mail" name="email" style="padding:11px;border:1px solid #eee;border-radius:10px">' +
      '<textarea required placeholder="Votre message" name="message" rows="3" style="padding:11px;border:1px solid #eee;border-radius:10px"></textarea>' +
      '<button type="submit" class="btn btn-red" style="border:0">Envoyer ma demande</button>' +
      '<div id="ltv-form-status" style="font-size:13px"></div>';
    wrap.addEventListener('submit', async function (e) {
      e.preventDefault();
      var f = new FormData(wrap);
      var status = document.getElementById('ltv-form-status');
      status.textContent = 'Envoi en cours…';
      try {
        var payload = {
          name: String(f.get('name') || '').trim(),
          phone: String(f.get('phone') || '').trim(),
          email: String(f.get('email') || '').trim(),
          message: String(f.get('message') || '').trim(),
          status: 'new'
        };
        var res = await fetch(REST + 'contact_requests', {
          method: 'POST',
          headers: Object.assign(headers(), { 'Content-Type': 'application/json', 'Prefer': 'return=minimal' }),
          body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        status.style.color = '#1b8a3a';
        status.textContent = 'Merci ! Votre demande a bien été transmise.';
        wrap.reset();
      } catch (err) {
        status.style.color = '#c50916';
        status.textContent = 'Impossible d’envoyer pour le moment. Réessayez ou contactez-nous par WhatsApp.';
      }
    });
    panel.appendChild(wrap);
  }

  async function init() {
    var settings = await get('site_settings', 'select=*&id=eq.1');
    applySettings(settings);
    var annonces = await get('annonces', 'select=*&active=eq.true&order=position.asc');
    renderAnnonces(annonces);
    var pubs = await get('publications', 'select=*&status=eq.published&order=published_at.desc&limit=12');
    renderPublications(pubs);
    var services = await get('services', 'select=*&active=eq.true&order=position.asc');
    renderServices(services);
    var sections = await get('home_sections', 'select=*&visible=eq.true&order=position.asc');
    renderHomeSections(sections);
    renderContactForm();
    console.info('[LTV-CMS] synchronisation terminée.');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
