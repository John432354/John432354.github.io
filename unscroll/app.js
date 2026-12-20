/* Unscroll — a calm, bounded social client.
   No infinite scroll. No recommendations. Only people you follow.
   Everything runs locally; demo data, no network, no tracking. */
(function () {
  'use strict';

  var DATA = window.UNCROLL_DATA;
  var LS_KEY = 'unscroll:v1:state';
  var PAGE_SIZE = 6;
  var STORY_MS = 5200;

  var DEFAULTS = {
    following: DATA.accounts.map(function (a) { return a.id; }),
    likes: [],
    saved: [],
    seen: [],
    read: [],
    extraComments: {},
    extraMessages: {},
    replies: {},
    shown: 1,
    filter: 'all',
    onboarded: false,
    reduceMotion: false
  };

  /* ---------------- state ---------------- */
  var state = loadState();

  function loadState() {
    var s = JSON.parse(JSON.stringify(DEFAULTS));
    try {
      var raw = localStorage.getItem(LS_KEY);
      if (raw) {
        var p = JSON.parse(raw);
        Object.keys(s).forEach(function (k) {
          if (p[k] !== undefined && p[k] !== null) s[k] = p[k];
        });
      }
    } catch (e) { /* private mode etc. — run on defaults */ }
    return s;
  }
  function save() {
    try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (e) {}
  }

  /* ---------------- tiny helpers ---------------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function acct(id) {
    for (var i = 0; i < DATA.accounts.length; i++) if (DATA.accounts[i].id === id) return DATA.accounts[i];
    return null;
  }
  function isFollowing(id) { return state.following.indexOf(id) !== -1; }
  function initials(name) {
    return name.split(' ').map(function (w) { return w[0]; }).slice(0, 2).join('').toUpperCase();
  }
  function avatar(a, cls) {
    return '<div class="ini ' + (cls || '') + '" style="background:' + a.color + '">' + esc(initials(a.name)) + '</div>';
  }
  function today() {
    try {
      return new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
    } catch (e) { return ''; }
  }

  /* ---------------- icons ---------------- */
  var I = {
    heart: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>',
    bubble: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/></svg>',
    bookmark: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2z"/></svg>',
    send: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>',
    chevron: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>',
    stories: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-13c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zm0 8c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3z"/></svg>',
    msgs: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/></svg>',
    you: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>',
    mark: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path fill="currentColor" stroke="none" d="M9.5 8.2a3.7 3.7 0 1 0 0 7.6 3.7 3.7 0 0 0 0-7.6Zm5 0a3.7 3.7 0 1 0 0 7.6 3.7 3.7 0 0 0 0-7.6Z"/><path d="M3.5 19.8 20.5 4.2"/></svg>'
  };

  /* ---------------- data selectors ---------------- */
  function followedPosts() {
    return DATA.posts.filter(function (p) { return isFollowing(p.account); });
  }
  function visibleStories() {
    return DATA.stories.filter(function (s) { return isFollowing(s.account); });
  }
  function followedConvs() {
    return DATA.conversations.filter(function (c) { return isFollowing(c.account); });
  }
  function storySeen(s) {
    return s.items.every(function (it) { return state.seen.indexOf(it.id) !== -1; });
  }
  function refreshCounts(article, postId) {
    var p = null;
    for (var i = 0; i < DATA.posts.length; i++) if (DATA.posts[i].id === postId) p = DATA.posts[i];
    if (!p) return;
    var counts = article.querySelector('.p-counts');
    if (counts) counts.innerHTML = '<b>' + likeCount(p) + '</b> likes · <b>' + postComments(p).length + '</b> comments';
  }
  function postComments(p) {
    var base = (p.comments || []).map(function (c) {
      return { account: c.account, text: c.text, time: p.time };
    });
    var extra = (state.extraComments[p.id] || []).map(function (t) {
      return { account: 'me', text: t, time: 'now' };
    });
    return base.concat(extra);
  }
  function likeCount(p) {
    return p.likes + (state.likes.indexOf(p.id) !== -1 ? 1 : 0);
  }
  function convMessages(c) {
    return (c.messages || []).concat(state.extraMessages[c.id] || [], state.replies[c.id] || []);
  }
  function lastMessage(c) {
    var m = convMessages(c);
    return m[m.length - 1];
  }
  function unreadCount() {
    return followedConvs().filter(function (c) { return state.read.indexOf(c.id) === -1; }).length;
  }

  /* ---------------- router ---------------- */
  var route = { name: 'posts' };

  function parseRoute() {
    var h = (location.hash || '').replace(/^#\/?/, '');
    var parts = h.split('/').filter(Boolean);
    if (parts[0] === 'stories') route = { name: 'stories' };
    else if (parts[0] === 'messages' && parts[1]) route = { name: 'thread', id: parts[1] };
    else if (parts[0] === 'messages') route = { name: 'messages' };
    else if (parts[0] === 'you') route = { name: 'you' };
    else if (parts[0] === 'following') route = { name: 'following' };
    else route = { name: 'posts' };
  }

  function go(hash) { location.hash = hash; }

  /* ---------------- chrome ---------------- */
  function demoBanner() {
    return '<div class="demo">' + I.info +
      '<span>Demo data — a design study. Nothing here is real, nothing leaves your phone.</span></div>';
  }

  function topbar(opts) {
    return '<div class="topbar"><div class="topbar-row">' +
      '<h1><span class="brandmark">' + I.mark + '</span>' + esc(opts.title) + '</h1>' +
      (opts.right || '') + '</div>' +
      (opts.sub ? '<p class="sub">' + esc(opts.sub) + '</p>' : '') +
      '</div>';
  }

  function updateTabs() {
    var map = { posts: 'posts', stories: 'stories', messages: 'messages', thread: 'messages', you: 'you', following: 'you' };
    var active = map[route.name] || 'posts';
    $all('.tab').forEach(function (t) {
      t.classList.toggle('on', t.getAttribute('data-tab') === active);
    });
    var dot = $('#tab-msg-dot');
    if (dot) dot.classList.toggle('show', unreadCount() > 0);
  }

  function render() {
    parseRoute();
    closeViewer(true);
    var view = $('#view');
    var html = '';
    if (route.name === 'posts') html = viewPosts();
    else if (route.name === 'stories') html = viewStories();
    else if (route.name === 'messages') html = viewMessages();
    else if (route.name === 'thread') html = viewThread(route.id);
    else if (route.name === 'you') html = viewYou();
    else if (route.name === 'following') html = viewFollowing();
    view.innerHTML = html;
    view.className = route.name === 'thread' ? 'thread-mode' : '';
    view.scrollTop = 0;
    updateTabs();
    if (route.name === 'thread') {
      var t = $('#thread');
      if (t) t.scrollTop = t.scrollHeight;
    }
    if (route.name === 'following') {
      var inp = $('#follow-search');
      if (inp) inp.focus();
    }
  }

  /* ---------------- posts ---------------- */
  function viewPosts() {
    var all = state.filter === 'saved' ? DATA.posts.filter(function (p) { return state.saved.indexOf(p.id) !== -1; }) : followedPosts();
    var shown = Math.min(state.shown * PAGE_SIZE, all.length);
    var list = all.slice(0, shown);

    var h = topbar({
      title: 'Unscroll',
      sub: 'Only people you follow. The list ends — there is nothing hiding below it.',
      right: '<span class="date">' + esc(today()) + '</span>'
    });
    h += demoBanner();

    h += '<div class="chips">' +
      '<button class="chip ' + (state.filter === 'all' ? 'on' : '') + '" data-action="filter" data-key="all">From people you follow</button>' +
      '<button class="chip ' + (state.filter === 'saved' ? 'on' : '') + '" data-action="filter" data-key="saved">Saved (' + state.saved.length + ')</button>' +
      '</div>';

    if (!list.length) {
      h += '<div class="empty"><div class="mark">' + I.check + '</div>' +
        (state.filter === 'saved'
          ? 'Nothing saved yet. Tap the bookmark on a post and it will wait for you here — in a list that also ends.'
          : 'You follow no one right now. That is a valid choice, and the feed is honestly empty.') +
        '<div class="mt16"><button class="btn small" data-action="go-following">Manage who you follow</button></div></div>';
      return h;
    }

    list.forEach(function (p) { h += postCard(p); });

    if (shown < all.length) {
      h += '<div class="more-wrap"><div class="center">' +
        '<button class="btn" data-action="more-posts">Show ' + Math.min(PAGE_SIZE, all.length - shown) + ' more</button>' +
        '<p class="more-note">Showing ' + shown + ' of ' + all.length + ' · loads only when you tap, never on scroll</p>' +
        '</div></div>';
    } else {
      h += '<div class="terminal">' +
        '<div class="mark">' + I.check + '</div>' +
        '<h3>You’re all caught up</h3>' +
        '<p>That is every post from people you follow. No infinite scroll, no recommendations, no autoplay — the feed ends here, on purpose.</p>' +
        '<div class="row">' +
        '<button class="btn small" data-action="restart-posts">Review from the start</button>' +
        '<button class="btn small ghost" data-action="take-break">Take a break</button>' +
        '</div></div>';
    }
    return h;
  }

  function postCard(p) {
    var a = acct(p.account);
    var liked = state.likes.indexOf(p.id) !== -1;
    var saved = state.saved.indexOf(p.id) !== -1;
    var comments = postComments(p);
    var h = '<article class="post">' +
      '<div class="p-head">' + avatar(a) +
      '<div class="who"><b>' + esc(a.name) + '</b><span>@' + esc(a.handle) + '</span></div>' +
      '<span class="time">' + esc(p.time) + '</span></div>' +
      '<div class="p-art" style="background:' + p.art + '"></div>' +
      '<div class="p-body">' +
      '<div class="p-actions">' +
      '<button class="icobtn ' + (liked ? 'liked' : '') + '" data-action="like" data-id="' + p.id + '" aria-label="Like">' + I.heart + '</button>' +
      '<button class="icobtn" data-action="comments" data-id="' + p.id + '" aria-label="Comments">' + I.bubble + '</button>' +
      '<button class="icobtn ' + (saved ? 'saved' : '') + '" data-action="save" data-id="' + p.id + '" aria-label="Save">' + I.bookmark + '</button>' +
      '</div>' +
      '<p class="p-counts"><b>' + likeCount(p) + '</b> likes · <b>' + comments.length + '</b> comments</p>' +
      '<p class="p-cap"><b>' + esc(a.name) + '</b>' + esc(p.caption) + '</p>';
    if (comments.length) {
      h += '<ul class="p-comments">';
      comments.slice(-3).forEach(function (c) {
        var ca = c.account === 'me' ? DATA.me : acct(c.account);
        h += '<li><b>' + esc(ca.name) + '</b>' + esc(c.text) + '</li>';
      });
      h += '</ul>';
      if (comments.length > 3) h += '<button class="p-viewall" data-action="comments" data-id="' + p.id + '">View all ' + comments.length + ' comments</button>';
    }
    h += '</div></article>';
    return h;
  }

  /* ---------------- stories ---------------- */
  function viewStories() {
    var stories = visibleStories();
    var h = topbar({
      title: 'Stories',
      sub: 'From people you follow. One tap, one story — it stops at the end of a person’s story.'
    });
    h += demoBanner();

    if (!stories.length) {
      h += '<div class="empty"><div class="mark">' + I.stories + '</div>' +
        'No stories from people you follow. The tray is honestly empty.</div>';
      return h;
    }

    h += '<div class="tray-head"><h2>New for you</h2><span>' + stories.length + ' people</span></div>' +
      '<div class="tray">';
    stories.forEach(function (s) {
      var a = acct(s.account);
      var seen = storySeen(s);
      h += '<button class="tr-item ' + (seen ? 'seen' : '') + '" data-action="open-story" data-id="' + s.id + '">' +
        '<span class="tr-avatar">' + avatar(a) + '</span>' +
        '<span class="tr-name">' + esc(a.name.split(' ')[0]) + '</span>' +
        '<span class="tr-time">' + esc(s.time) + '</span>' +
        '</button>';
    });
    h += '</div>';

    var unseen = stories.filter(function (s) { return !storySeen(s); }).length;
    h += '<div class="about"><h3>How stories behave here</h3>' +
      '<ul>' +
      '<li>Stories never roll from one person into the next. You choose what plays.</li>' +
      '<li>One story lasts about five seconds, then stops. No autoplay, no loop.</li>' +
      '<li>Seen stories fade to grey so the tray stays honest.</li>' +
      '</ul>' +
      '<p class="mt12 dim">' + unseen + ' unseen · ' + (stories.length - unseen) + ' seen. When this tray is empty, it stays empty.</p>' +
      '</div>';
    return h;
  }

  /* ---------------- messages ---------------- */
  function viewMessages() {
    var convs = followedConvs();
    var h = topbar({
      title: 'Messages',
      sub: 'Only people you follow. Nothing here was recommended or injected.'
    });
    h += demoBanner();

    if (!convs.length) {
      h += '<div class="empty"><div class="mark">' + I.msgs + '</div>' +
        'No conversations. Follow someone and the talk starts there.</div>';
      return h;
    }

    h += '<div class="inbox-head"><h2>Inbox</h2><span>' + convs.length + ' conversations</span></div>';
    convs.forEach(function (c) {
      var a = acct(c.account);
      var last = lastMessage(c);
      var unread = state.read.indexOf(c.id) === -1;
      var mine = last.from === 'me';
      h += '<button class="conv" data-action="conv" data-id="' + c.id + '">' + avatar(a) +
        '<span class="mid"><b>' + esc(a.name) + '</b>' +
        '<span>' + (mine ? 'You: ' : '') + esc(last.text) + '</span></span>' +
        '<span class="right"><time>' + esc(c.time) + '</time>' +
        (unread ? '<span class="unread">new</span>' : '') +
        '</span></button>';
    });
    return h;
  }

  function viewThread(id) {
    var c = DATA.conversations.filter(function (x) { return x.id === id; })[0];
    if (!c || !isFollowing(c.account)) {
      return topbar({ title: 'Messages', sub: 'That conversation is not available.' }) +
        '<div class="empty"><div class="mark">' + I.msgs + '</div>Gone, or you don’t follow that person.<div class="mt16"><button class="btn small" data-action="go-messages">Back to inbox</button></div></div>';
    }
    var a = acct(c.account);

    if (state.read.indexOf(c.id) === -1) { state.read.push(c.id); save(); }

    var h = '<div class="topbar"><div class="topbar-row">' +
      '<button class="back" data-action="go-messages">' + I.back + ' Inbox</button>' +
      '<span style="flex:1"></span>' + '</div>' +
      '<div class="p-head" style="padding:6px 14px 10px">' + avatar(a) +
      '<div class="who"><b>' + esc(a.name) + '</b><span>@' + esc(a.handle) + '</span></div>' +
      '</div></div>';

    h += '<div class="thread-wrap"><div class="thread" id="thread">';
    convMessages(c).forEach(function (m) {
      h += bubble(c, m);
    });
    h += '</div>' +
      '<form class="composer" data-form="thread" data-id="' + c.id + '">' +
      '<input name="text" placeholder="Message ' + esc(a.name.split(' ')[0]) + '…" autocomplete="off" maxlength="280" aria-label="Message">' +
      '<button class="send" type="submit" aria-label="Send">' + I.send + '</button>' +
      '</form></div>';
    return h;
  }

  function bubble(c, m) {
    var mine = m.from === 'me';
    var a = mine ? DATA.me : acct(c.account);
    return '<div class="bubble-row ' + (mine ? 'me' : '') + '">' + avatar(a) +
      '<span class="bubble">' + esc(m.text) + '</span>' +
      '<time>' + esc(m.time || '') + '</time></div>';
  }

  /* ---------------- you / following ---------------- */
  function viewYou() {
    var h = topbar({
      title: 'You',
      sub: 'Your circle, your feed, your call. Nothing is on by default.'
    });
    h += demoBanner();

    var following = state.following.length;
    var storiesSeen = visibleStories().filter(storySeen).length;
    var seenPosts = Math.min(state.shown * PAGE_SIZE, followedPosts().length);

    h += '<div class="profile-card">' + avatar(DATA.me) +
      '<div><b>' + esc(DATA.me.name) + '</b><span>@' + esc(DATA.me.handle) + '</span>' +
      '<div class="mt8 dim">' + esc(DATA.me.bio) + '</div></div></div>';

    h += '<div class="stats">' +
      '<div class="stat"><b>' + following + '</b><span>following</span></div>' +
      '<div class="stat"><b>' + seenPosts + '</b><span>posts seen</span></div>' +
      '<div class="stat"><b>' + state.saved.length + '</b><span>saved</span></div>' +
      '</div>';

    h += '<div class="section-title">Your circle</div>';
    h += '<button class="row" data-action="go-following">' +
      '<span class="ini" style="background:#3d8b6e">' + following + '</span>' +
      '<span class="mid"><b>Following</b><span>Feed, stories and messages come only from these people</span></span>' +
      '<span class="chev">' + I.chevron + '</span></button>';
    h += installRow();
    h += '<button class="row" data-action="go-posts">' +
      '<span class="ini" style="background:#7b6cf6">' + I.home + '</span>' +
      '<span class="mid"><b>Your feed</b><span>' + followedPosts().length + ' posts, in batches of ' + PAGE_SIZE + '</span></span>' +
      '<span class="chev">' + I.chevron + '</span></button>';

    h += '<div class="section-title">Settings</div>';
    h += '<div class="setting"><div class="lab"><b>Reduce motion</b><span>Stories never auto-advance; animations settle down</span></div>' +
      '<button class="switch ' + (state.reduceMotion ? 'on' : '') + '" data-action="toggle-motion" role="switch" aria-checked="' + state.reduceMotion + '" aria-label="Reduce motion"></button></div>';
    h += '<button class="row" data-action="reset">' +
      '<span class="ini" style="background:#8a4a3c">' + I.close + '</span>' +
      '<span class="mid"><b>Reset demo data</b><span>Clear likes, saves, follows and messages</span></span>' +
      '<span class="chev">' + I.chevron + '</span></button>';

    h += '<div class="about"><h3>Why Unscroll exists</h3>' +
      '<p>Most feeds are built to never end. Unscroll is built to end.</p>' +
      '<ul>' +
      '<li><b>No infinite scroll.</b> Posts load in explicit batches and the list stops with a “caught up” marker.</li>' +
      '<li><b>No recommendations.</b> Only people you follow — no “suggested for you”, no ads, no algorithmic filler.</li>' +
      '<li><b>No autoplay.</b> Stories are tapped, not rolled. A story stops at its own end.</li>' +
      '<li><b>No tracking.</b> Everything is demo data in your browser. No accounts, no servers.</li>' +
      '</ul></div>';
    return h;
  }

  function installRow() {
    var installed = false;
    try { installed = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (e) {}
    if (installed) {
      return '<div class="setting"><div class="lab"><b>Installed</b><span>Unscroll opens from your home screen</span></div>' +
        '<span class="badge-note">' + I.check + ' ready</span></div>';
    }
    var ios = /iphone|ipad|ipod/i.test(navigator.userAgent || '');
    var hint = installReady
      ? 'Ready — tap to add it to your home screen'
      : (ios ? 'On iPhone: Share → Add to Home Screen' : 'Add it to your home screen for one-tap access');
    return '<button class="row" data-action="install">' +
      '<span class="ini" style="background:#3a4a63">' + I.share + '</span>' +
      '<span class="mid"><b>Install Unscroll</b><span>' + esc(hint) + '</span></span>' +
      '<span class="chev">' + I.chevron + '</span></button>';
  }

  function viewFollowing() {
    var q = (state.followQuery || '').toLowerCase();
    var list = DATA.accounts.filter(function (a) {
      return !q || a.name.toLowerCase().indexOf(q) !== -1 || a.handle.toLowerCase().indexOf(q) !== -1;
    });
    var h = topbar({
      title: 'Following',
      sub: 'Unfollowed people vanish from your feed, stories and messages. Nothing replaces them.'
    });
    h += '<div class="search">' + I.search + '<input id="follow-search" placeholder="Search people" value="' + esc(state.followQuery || '') + '" aria-label="Search people"></div>';
    if (!list.length) {
      h += '<div class="empty"><div class="mark">' + I.search + '</div>No one matches that.</div>';
      return h;
    }
    list.forEach(function (a) {
      var on = isFollowing(a.id);
      h += '<div class="row">' + avatar(a) +
        '<span class="mid"><b>' + esc(a.name) + '</b><span>@' + esc(a.handle) + ' · ' + esc(a.bio) + '</span></span>' +
        '<button class="follow-btn ' + (on ? 'on' : '') + '" data-action="follow" data-id="' + a.id + '">' + (on ? 'Following' : 'Follow') + '</button>' +
        '</div>';
    });
    return h;
  }

  /* ---------------- story viewer ---------------- */
  var v = { story: null, item: 0, timer: null, open: false };

  function openStory(id) {
    var s = null;
    for (var i = 0; i < DATA.stories.length; i++) if (DATA.stories[i].id === id) s = DATA.stories[i];
    if (!s || !isFollowing(s.account)) return;
    v.story = s;
    v.item = 0;
    v.open = true;
    $('#viewer').classList.add('open');
    renderStoryItem();
  }

  function renderStoryItem() {
    var s = v.story;
    var item = s.items[v.item];
    var a = acct(s.account);
    if (state.seen.indexOf(item.id) === -1) { state.seen.push(item.id); save(); }

    var segs = '';
    for (var i = 0; i < s.items.length; i++) {
      var cls = i < v.item ? 'done' : '';
      var inner = i < v.item ? '<i></i>' : '';
      segs += '<span class="v-seg ' + cls + '">' + inner + '</span>';
    }

    var h = '<div class="v-stage" style="background:' + item.art + '"><div class="v-shade"></div></div>' +
      '<button class="v-tap prev" data-action="v-prev" aria-label="Previous"></button>' +
      '<button class="v-tap next" data-action="v-next" aria-label="Next"></button>' +
      '<div class="v-top"><div class="v-progress">' + segs + '</div>' +
      '<div class="v-head">' + avatar(a) +
      '<div class="who"><b>' + esc(a.name) + '</b><span>' + esc(s.time) + ' ago</span></div>' +
      '<button class="v-close" data-action="v-close" aria-label="Close">' + I.close + '</button>' +
      '</div></div>' +
      '<div class="v-caption">' + esc(item.caption) + '</div>' +
      '<div class="v-end hidden"><b>You’ve seen ' + esc(a.name.split(' ')[0]) + '’s story.</b>' +
      '<p>That is the end of it — stories never roll into the next person.</p>' +
      '<div class="row" style="justify-content:center;gap:8px;flex-wrap:wrap">' +
      '<button class="btn small" data-action="v-close">Back to stories</button>' +
      (nextStoryId() ? '<button class="btn small ghost" data-action="v-next-story" data-id="' + nextStoryId() + '">Next story</button>' : '') +
      '</div></div>';

    $('#viewer').innerHTML = h;
    var seg = $all('.v-seg')[v.item];
    if (seg) {
      var fill = document.createElement('i');
      seg.appendChild(fill);
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          fill.style.transition = 'width ' + STORY_MS + 'ms linear';
          fill.style.width = '100%';
        });
      });
    }
    if (!state.reduceMotion) {
      clearTimeout(v.timer);
      v.timer = setTimeout(function () { vNext(); }, STORY_MS);
    }
  }

  function nextStoryId() {
    var stories = visibleStories();
    var idx = -1;
    for (var i = 0; i < stories.length; i++) if (stories[i].id === v.story.id) idx = i;
    if (idx >= 0 && idx < stories.length - 1) return stories[idx + 1].id;
    return null;
  }

  function vNext() {
    if (!v.open || !v.story) return;
    clearTimeout(v.timer);
    if (v.item < v.story.items.length - 1) { v.item++; renderStoryItem(); }
    else showStoryEnd();
  }
  function vPrev() {
    if (!v.open || !v.story) return;
    clearTimeout(v.timer);
    if (v.item > 0) { v.item--; renderStoryItem(); }
  }
  function showStoryEnd() {
    clearTimeout(v.timer);
    var end = $('#viewer .v-end');
    if (end) end.classList.remove('hidden');
    var cap = $('#viewer .v-caption');
    if (cap) cap.classList.add('hidden');
  }
  function openNextStory() {
    var id = nextStoryId();
    if (id) { openStory(id); }
    else { closeViewer(); }
  }
  function closeViewer(silent) {
    clearTimeout(v.timer);
    v.open = false;
    v.story = null;
    var el = $('#viewer');
    if (el) { el.classList.remove('open'); el.innerHTML = ''; }
    if (!silent) render();
  }

  /* ---------------- sheets (comments) ---------------- */
  var overlayTimer = null;

  function openSheet(html) {
    var o = $('#overlay');
    o.innerHTML = '<div class="scrim" data-action="close-overlay"></div><div class="sheet">' + html + '</div>';
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        var scrim = $('#overlay .scrim'), sheet = $('#overlay .sheet');
        if (scrim) scrim.classList.add('open');
        if (sheet) sheet.classList.add('open');
      });
    });
  }
  function closeSheet() { $('#overlay').innerHTML = ''; }

  function openComments(postId) {
    var p = null;
    for (var i = 0; i < DATA.posts.length; i++) if (DATA.posts[i].id === postId) p = DATA.posts[i];
    if (!p) return;
    var a = acct(p.account);
    var comments = postComments(p);
    var h = '<div class="sheet-grab"></div>' +
      '<div class="sheet-head"><h3>Comments</h3><button class="x" data-action="close-overlay" aria-label="Close">' + I.close + '</button></div>' +
      '<div class="sheet-body">' +
      '<div class="comment">' + avatar(a) + '<div class="c-body"><b>' + esc(a.name) + '</b><p>' + esc(p.caption) + '</p><time>' + esc(p.time) + '</time></div></div>';
    comments.forEach(function (c) {
      var ca = c.account === 'me' ? DATA.me : acct(c.account);
      h += '<div class="comment">' + avatar(ca) + '<div class="c-body"><b>' + esc(ca.name) + '</b><p>' + esc(c.text) + '</p><time>' + esc(c.time) + '</time></div></div>';
    });
    if (!comments.length) h += '<p class="dim center" style="padding:18px 0">No comments yet. Yours would be first.</p>';
    h += '</div>' +
      '<form class="composer sheet-composer" data-form="comment" data-id="' + p.id + '">' +
      '<input name="text" placeholder="Add a comment…" autocomplete="off" maxlength="200" aria-label="Comment">' +
      '<button class="send" type="submit" aria-label="Send comment">' + I.send + '</button></form>' +
      '</div>';
    openSheet(h);
  }

  /* ---------------- composer submit ---------------- */
  function submitThread(form) {
    var id = form.getAttribute('data-id');
    var c = null;
    for (var i = 0; i < DATA.conversations.length; i++) if (DATA.conversations[i].id === id) c = DATA.conversations[i];
    var input = form.querySelector('input[name="text"]');
    var text = (input.value || '').trim();
    if (!c || !text) return;
    if (!state.extraMessages[id]) state.extraMessages[id] = [];
    state.extraMessages[id].push({ from: 'me', text: text, time: 'now' });
    save();
    input.value = '';

    appendBubble(c, { from: 'me', text: text, time: 'now' });
    scheduleReply(c);
  }

  function submitComment(form) {
    var id = form.getAttribute('data-id');
    if (!state.extraComments[id]) state.extraComments[id] = [];
    var input = form.querySelector('input[name="text"]');
    var text = (input.value || '').trim();
    if (!text) return;
    state.extraComments[id].push(text);
    save();
    closeSheet();
    openComments(id); // re-render with the new comment
    toast('Comment added');
  }

  function appendBubble(c, m) {
    var t = $('#thread');
    if (!t) return;
    var row = document.createElement('div');
    row.innerHTML = bubble(c, m);
    t.appendChild(row.firstChild);
    t.scrollTop = t.scrollHeight;
  }

  function scheduleReply(c) {
    var t = $('#thread');
    if (!t) return;
    var ty = document.createElement('div');
    ty.className = 'bubble-row typing-row';
    ty.innerHTML = avatar(acct(c.account)) + '<span class="typing"><i></i><i></i><i></i></span>';
    t.appendChild(ty);
    t.scrollTop = t.scrollHeight;
    setTimeout(function () {
      ty.remove();
      if ($('#thread') !== t) return;
      var pool = c.replies || [];
      var sent = (state.replies[c.id] || []).length;
      var text = pool.length ? pool[sent % pool.length] : '…';
      if (!state.replies[c.id]) state.replies[c.id] = [];
      state.replies[c.id].push({ from: 'them', text: text, time: 'now' });
      save();
      appendBubble(c, { from: 'them', text: text, time: 'now' });
      updateTabs();
    }, 1200);
  }

  /* ---------------- toast ---------------- */
  var toastTimer = null;
  function toast(msg) {
    var el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2200);
  }

  /* ---------------- install / PWA ---------------- */
  var installReady = false;
  var deferred = null;

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    installReady = true;
    if (route.name === 'you') render();
  });

  function doInstall() {
    if (deferred) {
      deferred.prompt();
      deferred.userChoice.then(function () { deferred = null; installReady = false; });
    } else if (/iphone|ipad|ipod/i.test(navigator.userAgent || '')) {
      toast('On iPhone: tap Share, then “Add to Home Screen”.');
    } else {
      toast('Open the browser menu and choose “Add to Home Screen”.');
    }
  }

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }

  /* ---------------- actions ---------------- */
  function handleAction(el) {
    var action = el.getAttribute('data-action');
    var id = el.getAttribute('data-id');
    switch (action) {
      case 'tab':
        go('#/' + el.getAttribute('data-tab'));
        break;
      case 'filter':
        state.filter = id;
        save();
        render();
        break;
      case 'more-posts': {
        var y = $('#view').scrollTop;
        state.shown += 1;
        save();
        render();
        $('#view').scrollTop = y;
        toast('Loaded the next batch. It still ends.');
        break;
      }
      case 'restart-posts':
        state.shown = 1;
        save();
        render();
        break;
      case 'take-break':
        toast('Feed paused. Go look at something real.');
        break;
      case 'like': {
        var i = state.likes.indexOf(id);
        var onLike = i === -1;
        if (onLike) state.likes.push(id); else state.likes.splice(i, 1);
        save();
        var likeBtn = el.closest('.icobtn');
        if (likeBtn) likeBtn.classList.toggle('liked', onLike);
        var likeArt = el.closest('.post');
        if (likeArt) refreshCounts(likeArt, id);
        break;
      }
      case 'save': {
        var j = state.saved.indexOf(id);
        var onSave = j === -1;
        if (onSave) state.saved.push(id); else state.saved.splice(j, 1);
        save();
        var saveBtn = el.closest('.icobtn');
        if (saveBtn) saveBtn.classList.toggle('saved', onSave);
        toast(onSave ? 'Saved. Find it under the Saved tab.' : 'Removed from saved.');
        break;
      }
      case 'comments':
        openComments(id);
        break;
      case 'open-story':
        openStory(id);
        break;
      case 'v-next': vNext(); break;
      case 'v-prev': vPrev(); break;
      case 'v-close': closeViewer(); break;
      case 'v-next-story': openNextStory(); break;
      case 'close-overlay': closeSheet(); break;
      case 'conv':
        go('#/messages/' + id);
        break;
      case 'go-messages': go('#/messages'); break;
      case 'go-posts': go('#/posts'); break;
      case 'go-following': go('#/following'); break;
      case 'follow': {
        var k = state.following.indexOf(id);
        var a = acct(id);
        if (k === -1) { state.following.push(id); toast('Followed ' + a.name + '.'); }
        else { state.following.splice(k, 1); toast('Unfollowed ' + a.name + '. They leave every feed.'); }
        save();
        render();
        break;
      }
      case 'install': doInstall(); break;
      case 'toggle-motion':
        state.reduceMotion = !state.reduceMotion;
        document.body.classList.toggle('reduce-motion', state.reduceMotion);
        save(); render();
        break;
      case 'reset':
        if (confirm('Reset all demo data — likes, saves, follows, messages and settings?')) {
          try { localStorage.removeItem(LS_KEY); } catch (e) {}
          location.reload();
        }
        break;
      case 'ob-done':
        state.onboarded = true;
        save();
        $('#onboard').classList.remove('open');
        break;
    }
  }

  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-action]') : null;
    if (!el) return;
    e.preventDefault();
    handleAction(el);
  });

  document.addEventListener('submit', function (e) {
    var form = e.target;
    var kind = form.getAttribute('data-form');
    if (kind === 'thread') { e.preventDefault(); submitThread(form); }
    else if (kind === 'comment') { e.preventDefault(); submitComment(form); }
  });

  document.addEventListener('input', function (e) {
    if (e.target && e.target.id === 'follow-search') {
      state.followQuery = e.target.value;
      // re-render list without losing focus
      var pos = e.target.selectionStart;
      render();
      var inp = $('#follow-search');
      if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
    }
  });

  window.addEventListener('hashchange', render);

  /* ---------------- boot ---------------- */
  document.body.classList.toggle('reduce-motion', state.reduceMotion);
  render();
  if (!state.onboarded) $('#onboard').classList.add('open');
})();
