(function () {
  'use strict';

  // This page must work without the app bundle, so it talks to Supabase
  // directly with the same public, RLS-bound publishable key.
  var cfg = window.NTOMA_CONFIG || {};
  var base = (cfg.supabaseUrl || '').replace(/\/$/, '');
  var key = cfg.supabasePublishableKey || '';
  var session = null;

  var $ = function (id) { return document.getElementById(id); };
  var show = function (id, on) { $(id).classList.toggle('hidden', !on); };

  function fail(el, message) {
    $(el).textContent = message || '';
  }

  function api(path, options) {
    var opts = options || {};
    var headers = { apikey: key, 'Content-Type': 'application/json' };
    if (opts.token) headers.Authorization = 'Bearer ' + opts.token;
    return fetch(base + path, {
      method: opts.method || 'GET',
      headers: headers,
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    }).then(function (res) {
      return res.text().then(function (text) {
        var data = null;
        try { data = text ? JSON.parse(text) : null; } catch (e) { data = null; }
        if (!res.ok) {
          var message = (data && (data.msg || data.message || data.error_description || data.error)) || 'Request failed (HTTP ' + res.status + ').';
          var err = new Error(message);
          err.status = res.status;
          throw err;
        }
        return data;
      });
    });
  }

  // Support address is a placeholder until a real inbox exists. Say so rather
  // than offering a mailto that silently bounces.
  var support = 'support@ntoma.example';
  var placeholder = /\.(example|invalid|test)$/i.test(support.split('@')[1] || '');
  $('support-note').textContent = placeholder
    ? 'No support inbox is published yet, so deletions are self-service only. If this page fails, the same action is available in the app under Account → Delete my account.'
    : 'Need help? Email ' + support + '.';

  if (!base || !key) {
    show('step-signin', false);
    $('support-note').textContent = 'This page is not configured (missing Supabase settings). Use the app instead.';
    return;
  }

  $('form-signin').addEventListener('submit', function (event) {
    event.preventDefault();
    fail('signin-error', '');
    var email = $('email').value.trim();
    var password = $('password').value;
    if (!email || !password) return fail('signin-error', 'Enter your email and password.');
    $('btn-signin').disabled = true;
    $('btn-signin').textContent = 'Signing in…';
    api('/auth/v1/token?grant_type=password', { method: 'POST', body: { email: email, password: password } })
      .then(function (data) {
        session = data;
        $('who').textContent = (data.user && data.user.email) || email;
        show('step-signin', false);
        show('step-confirm', true);
      })
      .catch(function (err) {
        fail('signin-error', err.status === 400 ? 'That email and password do not match.' : err.message);
      })
      .then(function () {
        $('btn-signin').disabled = false;
        $('btn-signin').textContent = 'Continue';
      });
  });

  $('confirm').addEventListener('input', function () {
    // Exact match, not case-folded. `.toUpperCase()` let "delete" or "Delete"
    // through, which defeats the point of asking for the word — the friction is
    // the feature. In-app uses toUpperCase() deliberately? No: same reasoning
    // applies, and both are now exact.
    $('btn-delete').disabled = this.value.trim() !== 'DELETE';
  });

  $('btn-delete').addEventListener('click', function () {
    if (!session) return;
    fail('delete-error', '');
    $('btn-delete').disabled = true;
    $('btn-delete').textContent = 'Deleting…';
    // The database function takes no arguments and reads the caller's identity
    // from the token, so this page cannot reach any account but the signed-in one.
    api('/rest/v1/rpc/ntoma_request_account_deletion', { method: 'POST', token: session.access_token, body: {} })
      .then(function () {
        show('step-confirm', false);
        show('step-done', true);
      })
      .catch(function (err) {
        fail(
          'delete-error',
          'Nothing was deleted. ' +
            (err.status === 401 ? 'Your session expired — reload the page and sign in again.' : err.message)
        );
        $('btn-delete').disabled = false;
        $('btn-delete').textContent = 'Delete my account permanently';
      });
  });
})();
