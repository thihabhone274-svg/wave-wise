/* ============================================================
   PUBLIC REACTIONS (like / dislike) — real Supabase table.

   Design:
   - Anyone can SEE counts, even a logged-out visitor.
   - Only a signed-in user can react, and only to their own row
     (enforced by the database itself via RLS — see
     service_reactions_migration.sql).
   - The DETAILED reason for a dislike ("price", "unavailable"...)
     is separate, private product feedback, and still goes to the
     existing `feedback` table via API.feedback.create().

   This module keeps the exact same HTML contract that
   components.js already renders (.thumb-row / .thumb-up /
   .thumb-down / .count / .dislike-pop / .chip / [data-dp-submit]
   / [data-dp-cancel]) — so nothing else in the app needed to
   change. Swap the data source in, keep the UI the same: that's
   the whole point of having a template layer.
   ============================================================ */
(function () {

  function sb() {
    if (window.__MTP_SB) return window.__MTP_SB;
    try {
      if (window.supabase && typeof supabaseConfigured === 'function' && supabaseConfigured()) {
        window.__MTP_SB = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
        return window.__MTP_SB;
      }
    } catch (e) {}
    return null;
  }

  window.__MTP_LIKES = window.__MTP_LIKES || {}; // refId(slug) -> {up, down, mine}
  var _uuidCache = {};

  function serviceUuid(refId) {
    if (_uuidCache[refId]) return _uuidCache[refId];
    var s = (typeof API !== 'undefined' && API.services && API.services.get) ? API.services.get(refId) : null;
    var uuid = s && s.service_uuid;
    if (uuid) _uuidCache[refId] = uuid;
    return uuid || null;
  }

  function currentUser() {
    try { return (typeof API !== 'undefined' && API.getCurrentUser) ? API.getCurrentUser() : null; } catch (e) { return null; }
  }

  async function loadCounts(refId) {
    var client = sb(), uuid = serviceUuid(refId);
    if (!client || !uuid) return { up: 0, down: 0, mine: null };
    var res = await client.from('service_reactions').select('user_id,is_like').eq('service_id', uuid);
    if (res.error || !res.data) throw new Error(res.error?.message || 'Reaction counts unavailable');
    var me = currentUser(), up = 0, down = 0, mine = null;
    res.data.forEach(function (r) {
      if (r.is_like) up++; else down++;
      if (me && r.user_id === me.id) mine = r.is_like ? 'up' : 'down';
    });
    return { up: up, down: down, mine: mine };
  }

  function refreshThumb(refId) {
    var state = window.__MTP_LIKES[refId] || { up: 0, down: 0, mine: null };
    document.querySelectorAll('.thumb-row[data-ref="' + refId + '"]').forEach(function (row) {
      var up = row.querySelector('.thumb-up'), down = row.querySelector('.thumb-down');
      if (up) { up.classList.toggle('active', state.mine === 'up'); up.setAttribute?.('aria-pressed',String(state.mine==='up')); var cu = up.querySelector('.count'); if (cu) cu.textContent = state.up; }
      if (down) { down.classList.toggle('active', state.mine === 'down'); down.setAttribute?.('aria-pressed',String(state.mine==='down')); var cd = down.querySelector('.count'); if (cd) cd.textContent = state.down; }
    });
  }

  // Only fetch counts for cards actually on screen right now — cheap,
  // and it means adding new pages never requires touching this file.
  async function hydrateVisible() {
    if (!sb()) return; // not configured yet / offline — leave zeros showing
    var rows = document.querySelectorAll('.thumb-row[data-ref]');
    var ids = Array.from(new Set(Array.from(rows).map(function (r) { return r.dataset.ref; })));
    for (var i = 0; i < ids.length; i++) {
      var id = ids[i];
      try { window.__MTP_LIKES[id] = await loadCounts(id); refreshThumb(id); } catch(e) { console.warn('Reaction counts unavailable',e); }
    }
  }

  async function setReaction(refId, isLike) {
    var client = sb(), me = currentUser();
    if (!client) { showToast('Reactions are unavailable offline','error'); return; }
    if (!me) {
      showToast('Log in to rate a service', 'info');
      if (typeof Auth !== 'undefined' && Auth.showAuth) Auth.showAuth('login');
      return;
    }
    var uuid = serviceUuid(refId);
    if (!uuid) { showToast('Service is unavailable','error'); return; }

    var state = window.__MTP_LIKES[refId] || { up: 0, down: 0, mine: null };
    var already = state.mine === (isLike ? 'up' : 'down');

    try {
      var result;
      if (already) {
        result=await client.from('service_reactions').delete().eq('service_id', uuid).eq('user_id', me.id);
      } else {
        result=await client.from('service_reactions').upsert(
          [{ service_id: uuid, user_id: me.id, is_like: isLike, updated_at: new Date().toISOString() }],
          { onConflict: 'service_id,user_id' }
        );
      }
      if(result.error) throw new Error(result.error.message);
    } catch (e) {
      showToast('Could not save your rating — try again', 'error');
      return;
    }

    try { window.__MTP_LIKES[refId] = await loadCounts(refId); refreshThumb(refId); } catch(e) { showToast('Reaction saved; counts could not refresh','info'); return true; }
    if (!already) {
      showToast(isLike ? "Thanks — this helps other travellers" : 'Noted, thanks for the honest rating', isLike ? 'success' : 'info');
    }
    return true;
  }

  // Save a reaction immediately. Feedback is separate and optional.
  var pending=new Set();
  document.addEventListener('click',async function(e){
    const thumb=e.target.closest('.thumb');if(!thumb)return;
    const row=thumb.closest('.thumb-row');if(!row)return;
    e.stopPropagation();const refId=row.dataset.ref;if(pending.has(refId))return;
    pending.add(refId);thumb.disabled=true;
    try{await setReaction(refId,thumb.dataset.act==='up');}
    finally{pending.delete(refId);thumb.disabled=false;}
  },true);
  window.MTPReactions = { hydrateVisible: hydrateVisible, refreshThumb: refreshThumb };
})();
