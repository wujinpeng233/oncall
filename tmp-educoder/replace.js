(async () => {
  function setStatus(s) { try { document.title = 'REPLACE_' + s; } catch (e) {} }
  const FILE_URL = 'https://raw.githubusercontent.com/wujinpeng233/oncall/main/tmp-educoder/alu-gatelevel-polygon.circ';
  let text;
  try {
    text = await fetch(FILE_URL, { mode: 'cors' }).then(r => {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.text();
    });
  } catch (e) { setStatus('FETCH_FAIL_' + e.message); return; }
  if (text.length < 600000) { setStatus('FILE_TOO_SHORT_' + text.length); return; }
  if (!text.trimEnd().endsWith('</project>')) { setStatus('BAD_TAIL'); return; }

  function tryDoc(doc, win) {
    const cmEls = [...doc.querySelectorAll('.CodeMirror')].filter(el => el.CodeMirror);
    if (cmEls.length) {
      const cm = cmEls[0].CodeMirror;
      cm.setValue(text); cm.refresh();
      return 'CM5_' + cm.getValue().length;
    }
    const cm6El = doc.querySelector('.cm-editor');
    if (cm6El && cm6El.cmView && cm6El.cmView.view) {
      const view = cm6El.cmView.view;
      view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: text } });
      return 'CM6_' + text.length;
    }
    const mon = win.monaco || window.monaco;
    if (mon && mon.editor && mon.editor.getModels) {
      const models = mon.editor.getModels();
      const model = models.find(m => m.uri && m.uri.path.endsWith('.circ')) || models[0];
      if (model) { model.setValue(text); return 'MONACO_' + model.getValueLength(); }
    }
    const ta = doc.querySelector('textarea');
    if (ta) {
      const setter = Object.getOwnPropertyDescriptor(win.HTMLTextAreaElement.prototype, 'value').set;
      setter.call(ta, text);
      ta.dispatchEvent(new win.Event('input', { bubbles: true }));
      ta.dispatchEvent(new win.Event('change', { bubbles: true }));
      return 'TEXTAREA_' + text.length;
    }
    return null;
  }

  let res = tryDoc(document, window);
  if (res) { setStatus('OK_' + res); return; }
  const frames = [...document.querySelectorAll('iframe')];
  for (const fr of frames) {
    try {
      const d = fr.contentDocument, w = fr.contentWindow;
      if (!d || !w) continue;
      res = tryDoc(d, w);
      if (res) { setStatus('OK_IFRAME_' + res); return; }
    } catch (e) { /* cross-origin, skip */ }
  }
  setStatus('EDITOR_NOT_FOUND_frames' + frames.length);
})();
