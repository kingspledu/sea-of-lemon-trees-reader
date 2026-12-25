(() => {
  'use strict';

  const WORD_RE = /[A-Za-z0-9ÁÉÍÓÚÑáéíóúñüÜ]+(?:['’-][A-Za-z0-9ÁÉÍÓÚÑáéíóúñüÜ]+)*/g;

  let TIMING = null;
  let CATALOG = null;
  let SCENE_MAP = null;
  let SEGS = [];
  let CHAPTER_STARTS = new Map(); // chapter_num -> start_segment_index
  const wordLocation = new Map(); // "sentence_id:word_idx" -> { page, sceneId }

  const aState = {
    barVisible: true,
    follow: true,
    engine: 'webaudio', // 'webaudio' | 'media'
    rate: 1.0,
    playing: false,
    curSegIdx: 0,
    curGlobalTime: 0,
  };

  let audioCtx = null;
  const bufferCache = new Map();
  let activeSources = [];
  let webAudioStartCtxTime = 0;
  let webAudioStartGlobalTime = 0;
  let scheduledUpToIdx = -1;
  const mediaAudioEl = new Audio();
  let rafId = null;
  let lastActiveSent = null;
  let lastActiveWord = null;

  function fmtTime(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }

  // Build bottom audio bar DOM once
  function createAudioBar() {
    if (document.getElementById('soltAudioBar')) return;
    const bar = document.createElement('footer');
    bar.id = 'soltAudioBar';
    bar.className = 'solt-audio-bar';
    bar.setAttribute('aria-label', '오디오북 TTS 재생바');
    bar.innerHTML = `
      <button class="ab-btn play" id="abPlay" type="button">▶ 듣기</button>
      <button class="ab-btn" id="abPrev" type="button" title="이전 문장">⏮</button>
      <button class="ab-btn" id="abNext" type="button" title="다음 문장">⏭</button>
      <select class="ab-select" id="abChapter" title="오디오 장 선택">
        <option value="0">장 불러오는 중...</option>
      </select>
      <input type="range" class="ab-scrubber" id="abScrub" min="0" max="1000" value="0" aria-label="재생 위치" />
      <span class="ab-time" id="abTime">0:00 / 2:53</span>
      <span class="ab-speaker" id="abSpeaker">Roberto · Achird</span>
      <select class="ab-select" id="abRate" title="재생 속도">
        <option value="0.85">0.85x</option>
        <option value="1" selected>1.0x</option>
        <option value="1.15">1.15x</option>
        <option value="1.25">1.25x</option>
      </select>
      <button class="ab-btn active" id="abFollow" type="button" title="재생 위치 자동 따라가기">따라가기 ON</button>
      <button class="ab-btn" id="abEngine" type="button" title="Web Audio 정밀컷 / HTMLAudio 잠금화면 호환 전환">WebAudio컷</button>
      <button class="ab-btn" id="abHide" type="button" title="오디오바 숨기기">✕</button>
    `;
    document.body.appendChild(bar);
    document.body.classList.add('has-audio-bar');

    document.getElementById('abPlay').addEventListener('click', () => aState.playing ? pausePlayback() : startPlayback());
    document.getElementById('abPrev').addEventListener('click', () => seekToSeg(Math.max(0, aState.curSegIdx - 1)));
    document.getElementById('abNext').addEventListener('click', () => seekToSeg(Math.min(SEGS.length - 1, aState.curSegIdx + 1)));
    document.getElementById('abChapter').addEventListener('change', (e) => seekToSeg(Number(e.target.value)));
    document.getElementById('abScrub').addEventListener('input', (e) => {
      if (!TIMING) return;
      const t = (Number(e.target.value) / 1000) * TIMING.duration;
      aState.curGlobalTime = t;
      aState.curSegIdx = findSegmentAtGlobalTime(t);
      if (aState.playing) startPlayback(t);
      else updateAudioBarUI();
    });
    document.getElementById('abRate').addEventListener('change', (e) => {
      aState.rate = Number(e.target.value);
      if (aState.playing) startPlayback(aState.curGlobalTime);
    });
    document.getElementById('abFollow').addEventListener('click', (e) => {
      aState.follow = !aState.follow;
      e.currentTarget.classList.toggle('active', aState.follow);
      e.currentTarget.textContent = aState.follow ? '따라가기 ON' : '따라가기 OFF';
    });
    document.getElementById('abEngine').addEventListener('click', (e) => {
      aState.engine = aState.engine === 'webaudio' ? 'media' : 'webaudio';
      e.currentTarget.textContent = aState.engine === 'webaudio' ? 'WebAudio컷' : 'HTMLAudio';
      if (aState.playing) startPlayback(aState.curGlobalTime);
    });
    document.getElementById('abHide').addEventListener('click', () => setAudioBarVisible(false));
  }

  function setAudioBarVisible(visible) {
    aState.barVisible = visible;
    const bar = document.getElementById('soltAudioBar');
    if (bar) bar.classList.toggle('hidden', !visible);
    document.body.classList.toggle('audio-bar-collapsed', !visible);
    const btn = document.getElementById('btnAudioBar');
    if (btn) btn.classList.toggle('active', visible);
  }

  // Decorate rendered scene containers with .audio-word spans WITHOUT altering original text or .vocab-word
  function decorateSceneElement(container, sceneId) {
    if (!SCENE_MAP || !SCENE_MAP[sceneId]) return;
    if (container.dataset.audioDecorated === sceneId) return;
    const mapEntry = SCENE_MAP[sceneId];
    const lineEls = container.querySelectorAll('.verse-line');
    let lastCueSid = null;

    lineEls.forEach((lineEl, lineIdx) => {
      const toks = mapEntry.lines[lineIdx];
      if (!toks || !toks.length) return;

      // Spaced typography line (e.g. "s   l   o   w   l   y")
      if (toks.length === 1 && toks[0].spaced) {
        const t = toks[0];
        const span = document.createElement('span');
        span.className = 'audio-word';
        span.dataset.sent = t.s;
        span.dataset.wi = String(t.w);
        while (lineEl.firstChild) span.appendChild(lineEl.firstChild);
        lineEl.appendChild(span);
      } else {
        let tokCursor = 0;
        const walker = document.createTreeWalker(lineEl, NodeFilter.SHOW_TEXT, null);
        const textNodes = [];
        let node;
        while ((node = walker.nextNode())) {
          if (node.nodeValue && node.nodeValue.trim()) textNodes.push(node);
        }

        for (const tn of textNodes) {
          if (tokCursor >= toks.length) break;
          const parentEl = tn.parentElement;
          // If already inside a single-word .vocab-word span, annotate it in place!
          if (parentEl && parentEl.classList.contains('vocab-word')) {
            const matches = tn.nodeValue.match(WORD_RE);
            if (matches && matches.length === 1 && tokCursor < toks.length) {
              const t = toks[tokCursor++];
              if (t.s) {
                parentEl.classList.add('audio-word');
                parentEl.dataset.sent = t.s;
                parentEl.dataset.wi = String(t.w);
              }
              continue;
            }
          }

          // Split text node around word tokens
          const val = tn.nodeValue;
          WORD_RE.lastIndex = 0;
          let m;
          let lastPos = 0;
          const frag = document.createDocumentFragment();
          let wrappedAny = false;
          while ((m = WORD_RE.exec(val)) !== null && tokCursor < toks.length) {
            if (m.index > lastPos) frag.appendChild(document.createTextNode(val.slice(lastPos, m.index)));
            const t = toks[tokCursor++];
            if (t.s) {
              const sp = document.createElement('span');
              sp.className = 'audio-word';
              sp.dataset.sent = t.s;
              sp.dataset.wi = String(t.w);
              sp.textContent = m[0];
              frag.appendChild(sp);
            } else {
              frag.appendChild(document.createTextNode(m[0]));
            }
            lastPos = m.index + m[0].length;
            wrappedAny = true;
          }
          if (wrappedAny) {
            if (lastPos < val.length) frag.appendChild(document.createTextNode(val.slice(lastPos)));
            tn.parentNode.replaceChild(frag, tn);
          }
        }
      }

      // Add subtle play button on the first line of each sentence
      const firstValidTok = toks.find(t => t.s);
      const firstSid = firstValidTok ? firstValidTok.s : null;
      if (firstSid && firstSid !== lastCueSid) {
        lastCueSid = firstSid;
        lineEl.classList.add('has-audio-cue');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'sent-play-btn';
        btn.dataset.seekSent = firstSid;
        btn.title = '이 문장부터 듣기';
        btn.textContent = '▶';
        lineEl.insertBefore(btn, lineEl.firstChild);
      }
    });

    container.dataset.audioDecorated = sceneId;
  }

  function decorateAllVisibleScenes() {
    if (!SCENE_MAP) return;
    document.querySelectorAll('.scene-block[data-scene-id]').forEach(el => {
      decorateSceneElement(el, el.dataset.sceneId);
    });
    const spreadVerse = document.getElementById('spreadVerse');
    if (spreadVerse && spreadVerse.dataset.sceneId) {
      decorateSceneElement(spreadVerse, spreadVerse.dataset.sceneId);
    }
    if (lastActiveSent) updateHighlightDOM(lastActiveSent, lastActiveWord, false);
  }

  // --- Audio Playback Engine ---
  async function loadBuffer(src) {
    if (bufferCache.has(src)) return bufferCache.get(src);
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const res = await fetch(src);
    const arr = await res.arrayBuffer();
    const buf = await audioCtx.decodeAudioData(arr);
    bufferCache.set(src, buf);
    return buf;
  }

  function stopAllAudio() {
    activeSources.forEach(s => { try { s.stop(); s.disconnect(); } catch (_) {} });
    activeSources = [];
    mediaAudioEl.pause();
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
  }

  function findSegmentAtGlobalTime(t) {
    for (let i = 0; i < SEGS.length; i++) {
      const s = SEGS[i];
      if (t >= s.global_offset && t < s.global_offset + s.duration) return i;
    }
    return Math.max(0, SEGS.length - 1);
  }

  async function scheduleWebAudioFrom(globalTime) {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') await audioCtx.resume();
    stopAllAudio();

    const startIdx = findSegmentAtGlobalTime(globalTime);
    const now = audioCtx.currentTime + 0.04;
    webAudioStartCtxTime = now;
    webAudioStartGlobalTime = globalTime;
    scheduledUpToIdx = startIdx - 1;

    async function scheduleIdx(idx) {
      if (!aState.playing || aState.engine !== 'webaudio' || idx >= SEGS.length) return;
      const seg = SEGS[idx];
      const buf = await loadBuffer(seg.src);
      if (!aState.playing || aState.engine !== 'webaudio') return;

      const offsetIntoClip = idx === startIdx ? Math.max(0, globalTime - seg.global_offset) : 0;
      const playStartInSrc = seg.trim_start + offsetIntoClip;
      const playDurInSrc = Math.max(0.01, seg.trim_end - playStartInSrc);
      const whenCtx = webAudioStartCtxTime + ((seg.global_offset + offsetIntoClip - webAudioStartGlobalTime) / aState.rate);

      const srcNode = audioCtx.createBufferSource();
      srcNode.buffer = buf;
      srcNode.playbackRate.value = aState.rate;
      srcNode.connect(audioCtx.destination);
      srcNode.start(Math.max(audioCtx.currentTime, whenCtx), playStartInSrc, playDurInSrc);
      activeSources.push(srcNode);
      scheduledUpToIdx = idx;

      if (idx + 1 < SEGS.length) loadBuffer(SEGS[idx + 1].src).catch(() => {});
      srcNode.onended = () => {
        if (!aState.playing || aState.engine !== 'webaudio') return;
        if (idx + 1 >= SEGS.length) {
          pausePlayback();
          aState.curGlobalTime = 0;
          updateAudioBarUI();
        } else if (scheduledUpToIdx < idx + 1) {
          scheduleIdx(idx + 1);
        }
      };
      if (idx < startIdx + 2 && idx + 1 < SEGS.length) scheduleIdx(idx + 1);
    }

    await scheduleIdx(startIdx);
    startTick();
  }

  function playMediaFrom(globalTime) {
    stopAllAudio();
    const idx = findSegmentAtGlobalTime(globalTime);
    const seg = SEGS[idx];
    if (!seg) return;
    aState.curSegIdx = idx;
    mediaAudioEl.src = seg.src;
    mediaAudioEl.playbackRate = aState.rate;
    const targetSrcTime = seg.trim_start + Math.max(0, globalTime - seg.global_offset);
    mediaAudioEl.onloadedmetadata = () => {
      mediaAudioEl.currentTime = targetSrcTime;
      mediaAudioEl.play().catch(() => {});
    };
    mediaAudioEl.ontimeupdate = () => {
      if (!aState.playing || aState.engine !== 'media') return;
      if (mediaAudioEl.currentTime >= seg.trim_end - 0.03) {
        if (idx + 1 < SEGS.length) playMediaFrom(SEGS[idx + 1].global_offset);
        else pausePlayback();
      }
    };
    mediaAudioEl.onended = () => {
      if (aState.playing && aState.engine === 'media' && idx + 1 < SEGS.length) {
        playMediaFrom(SEGS[idx + 1].global_offset);
      }
    };
    startTick();
  }

  function updateMediaSession(seg) {
    if (!('mediaSession' in navigator) || !seg) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: `A Sea of Lemon Trees — C0${seg.chapter} (${seg.speaker})`,
      artist: `${seg.speaker} (${seg.voice})`,
      album: 'A Sea of Lemon Trees (pp. 1–6)'
    });
    navigator.mediaSession.setActionHandler('play', () => startPlayback());
    navigator.mediaSession.setActionHandler('pause', () => pausePlayback());
    navigator.mediaSession.setActionHandler('previoustrack', () => seekToSeg(Math.max(0, aState.curSegIdx - 1)));
    navigator.mediaSession.setActionHandler('nexttrack', () => seekToSeg(Math.min(SEGS.length - 1, aState.curSegIdx + 1)));
  }

  function startPlayback(fromGlobalTime = aState.curGlobalTime) {
    if (!TIMING || !SEGS.length) return;
    setAudioBarVisible(true);
    aState.playing = true;
    aState.curGlobalTime = Math.max(0, Math.min(TIMING.duration - 0.05, fromGlobalTime));
    const btn = document.getElementById('abPlay');
    if (btn) btn.textContent = '⏸ 일시정지';
    if (aState.engine === 'webaudio') scheduleWebAudioFrom(aState.curGlobalTime);
    else playMediaFrom(aState.curGlobalTime);
  }

  function pausePlayback() {
    aState.playing = false;
    stopAllAudio();
    const btn = document.getElementById('abPlay');
    if (btn) btn.textContent = '▶ 듣기';
  }

  function seekToSeg(idx) {
    const seg = SEGS[idx];
    if (!seg) return;
    aState.curSegIdx = idx;
    aState.curGlobalTime = seg.global_offset;
    updateAudioBarUI();
    if (aState.playing) startPlayback(seg.global_offset);
    else updateHighlightDOM(seg.sentence_id, 0, true);
  }

  function ensureWordVisible(wordEl) {
    if (!aState.follow || !wordEl) return;
    const topbar = document.getElementById('topbar');
    const audioBar = document.getElementById('soltAudioBar');
    const safeTop = (topbar ? topbar.getBoundingClientRect().bottom : 56) + 16;
    const safeBot = (audioBar && !audioBar.classList.contains('hidden') ? audioBar.getBoundingClientRect().top : window.innerHeight) - 18;
    const rect = wordEl.getBoundingClientRect();
    if (rect.top < safeTop || rect.bottom > safeBot) {
      const reader = window.SOLT_READER;
      if (reader && reader.getState().mode === 'spread') {
        wordEl.scrollIntoView({ block: 'center', behavior: 'smooth' });
      } else {
        const targetY = window.scrollY + rect.top - safeTop - (safeBot - safeTop) * 0.28;
        window.scrollTo({ top: Math.max(0, targetY), behavior: 'smooth' });
      }
    }
  }

  function updateHighlightDOM(sentId, wordIdx, allowAutoTurn) {
    lastActiveSent = sentId;
    lastActiveWord = wordIdx;

    const reader = window.SOLT_READER;
    if (allowAutoTurn && aState.follow && sentId && reader) {
      const loc = wordLocation.get(`${sentId}:${wordIdx ?? 0}`) || wordLocation.get(`${sentId}:0`);
      if (loc) {
        const rs = reader.getState();
        if (rs.mode === 'page' && rs.currentPage !== loc.page) {
          reader.goToPage(loc.page, false);
        } else if (rs.mode === 'spread') {
          const targetIdx = reader.getSceneIndexById(loc.sceneId);
          if (targetIdx >= 0 && rs.currentScene !== targetIdx) {
            reader.jumpToSceneIndex(targetIdx);
          }
        }
      }
    }

    document.querySelectorAll('.audio-word.is-active').forEach(e => e.classList.remove('is-active'));
    document.querySelectorAll('.audio-word.in-active-sent').forEach(e => e.classList.remove('in-active-sent'));
    document.querySelectorAll('.sent-play-btn.active').forEach(e => e.classList.remove('active'));

    if (!sentId) return;
    const escId = CSS.escape(sentId);
    document.querySelectorAll(`.audio-word[data-sent="${escId}"]`).forEach(e => e.classList.add('in-active-sent'));
    document.querySelectorAll(`.sent-play-btn[data-seek-sent="${escId}"]`).forEach(e => e.classList.add('active'));

    let targetEl = null;
    if (wordIdx != null) {
      targetEl = document.querySelector(`.audio-word[data-sent="${escId}"][data-wi="${wordIdx}"]`);
      if (targetEl) targetEl.classList.add('is-active');
    } else {
      targetEl = document.querySelector(`.audio-word[data-sent="${escId}"]`);
    }
    if (targetEl && allowAutoTurn) ensureWordVisible(targetEl);
  }

  function updateAudioBarUI() {
    if (!TIMING) return;
    const seg = SEGS[aState.curSegIdx] || SEGS[0];
    const tEl = document.getElementById('abTime');
    const sEl = document.getElementById('abScrub');
    const spEl = document.getElementById('abSpeaker');
    const chEl = document.getElementById('abChapter');
    if (tEl) tEl.textContent = `${fmtTime(aState.curGlobalTime)} / ${fmtTime(TIMING.duration)}`;
    if (sEl) sEl.value = Math.round((aState.curGlobalTime / Math.max(0.1, TIMING.duration)) * 1000);
    if (seg && spEl) spEl.textContent = `${seg.speaker} · ${seg.voice}`;
    if (seg && chEl && CHAPTER_STARTS.has(seg.chapter)) {
      chEl.value = String(CHAPTER_STARTS.get(seg.chapter));
    }
    if (seg) updateMediaSession(seg);
  }

  function startTick() {
    const tick = () => {
      if (!aState.playing) return;
      if (aState.engine === 'webaudio' && audioCtx) {
        aState.curGlobalTime = webAudioStartGlobalTime + (audioCtx.currentTime - webAudioStartCtxTime) * aState.rate;
      } else if (aState.engine === 'media') {
        const seg = SEGS[aState.curSegIdx];
        if (seg) aState.curGlobalTime = seg.global_offset + Math.max(0, mediaAudioEl.currentTime - seg.trim_start);
      }

      const idx = findSegmentAtGlobalTime(aState.curGlobalTime);
      aState.curSegIdx = idx;
      const seg = SEGS[idx];
      if (seg) {
        const srcTime = (aState.curGlobalTime - seg.global_offset) + seg.trim_start;
        let activeWi = null;
        for (const w of seg.words) {
          if (w.start != null && w.end != null && srcTime >= w.start - 0.04 && srcTime <= w.end + 0.06) {
            activeWi = w.word;
            break;
          }
        }
        if (seg.sentence_id !== lastActiveSent || activeWi !== lastActiveWord) {
          updateHighlightDOM(seg.sentence_id, activeWi, true);
        }
        if (aState.engine === 'webaudio' && idx + 2 < SEGS.length && scheduledUpToIdx < idx + 2) {
          loadBuffer(SEGS[idx + 2].src).catch(() => {});
        }
      }
      updateAudioBarUI();
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  }

  // Event delegation: sentence play button & double-click seek (does NOT interfere with .vocab-word click!)
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.sent-play-btn[data-seek-sent]');
    if (btn) {
      e.stopPropagation();
      const idx = SEGS.findIndex(s => s.sentence_id === btn.dataset.seekSent);
      if (idx >= 0) startPlayback(SEGS[idx].global_offset);
    }
  });

  document.addEventListener('dblclick', (e) => {
    const aw = e.target.closest('.audio-word[data-sent]');
    if (aw) {
      const idx = SEGS.findIndex(s => s.sentence_id === aw.dataset.sent);
      if (idx >= 0) startPlayback(SEGS[idx].global_offset);
    }
  });

  window.addEventListener('solt-view-rendered', () => {
    decorateAllVisibleScenes();
  });

  async function init() {
    try {
      const [timingRes, mapRes, catRes] = await Promise.all([
        fetch('audio/pilot_timing.json?v=273'),
        fetch('audio/scene_word_map.json?v=273'),
        fetch('audio/catalog.json?v=273')
      ]);
      if (!timingRes.ok || !mapRes.ok) return;
      TIMING = await timingRes.json();
      SCENE_MAP = await mapRes.json();
      CATALOG = catRes.ok ? await catRes.json() : null;
      SEGS = TIMING.segments || [];

      Object.entries(SCENE_MAP).forEach(([sceneId, info]) => {
        info.lines.forEach(toks => {
          toks.forEach(t => {
            if (t.s) wordLocation.set(`${t.s}:${t.w}`, { page: info.page, sceneId });
          });
        });
      });

      createAudioBar();

      // Populate dynamic chapter dropdown from catalog.json
      const chSel = document.getElementById('abChapter');
      if (chSel && CATALOG && Array.isArray(CATALOG.chapters) && CATALOG.chapters.length) {
        chSel.innerHTML = '';
        CATALOG.chapters.forEach(ch => {
          CHAPTER_STARTS.set(ch.chapter, ch.start_segment_index);
          const opt = document.createElement('option');
          opt.value = String(ch.start_segment_index);
          const pMin = ch.pages[0], pMax = ch.pages[ch.pages.length - 1];
          const pLabel = pMin === pMax ? `p.${pMin}` : `p.${pMin}–${pMax}`;
          const shortTitle = ch.title.length > 26 ? ch.title.slice(0, 26) + '…' : ch.title;
          opt.textContent = `C${String(ch.chapter).padStart(2, '0')} · ${shortTitle} (${pLabel})`;
          chSel.appendChild(opt);
        });
      }

      const topBtn = document.getElementById('btnAudioBar');
      if (topBtn) {
        if (CATALOG?.max_page) {
          topBtn.title = `TTS 오디오북 재생바 열기/닫기 (pp. 1–${CATALOG.max_page})`;
        }
        topBtn.addEventListener('click', () => setAudioBarVisible(!aState.barVisible));
      }

      const maxAudioPage = CATALOG?.max_page || TIMING?.max_page || 6;
      const curPage = window.SOLT_READER?.getState()?.currentPage || 1;
      setAudioBarVisible(curPage <= maxAudioPage);
      decorateAllVisibleScenes();
      updateAudioBarUI();
    } catch (_) {
      // Fail silently if audio assets are absent so reading experience is never disrupted
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
