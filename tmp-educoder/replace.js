(async () => {
  const FILE_URL = 'https://raw.githubusercontent.com/wujinpeng233/oncall/main/tmp-educoder/alu-gatelevel-polygon.circ';
  const text = await fetch(FILE_URL, { mode: 'cors' }).then(r => {
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.text();
  });
  console.log('fetched length:', text.length);
  if (text.length < 600000) { console.error('file too short, abort'); return; }
  if (!text.trimEnd().endsWith('</project>')) { console.error('bad tail, abort'); return; }

  function clickSave() {
    const btn = [...document.querySelectorAll('button, [role="button"], .btn')]
      .find(b => /保存|save/i.test(b.textContent || '')
                 && !/恢复|重置|reset|提交|submit/i.test(b.textContent || ''));
    if (btn) { console.log('click save:', btn.textContent.trim()); btn.click(); }
    else { console.log('no save button found; try Ctrl+S'); }
  }

  const cmEls = [...document.querySelectorAll('.CodeMirror')].filter(el => el.CodeMirror);
  if (cmEls.length) {
    const cm = cmEls[0].CodeMirror;
    cm.setValue(text); cm.refresh();
    console.log('CodeMirror5 set:', cm.getValue().length);
    setTimeout(clickSave, 1500); return;
  }
  const cm6El = document.querySelector('.cm-editor');
  if (cm6El && cm6El.cmView && cm6El.cmView.view) {
    const view = cm6El.cmView.view;
    view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: text } });
    console.log('CodeMirror6 set');
    setTimeout(clickSave, 1500); return;
  }
  if (window.monaco && window.monaco.editor && window.monaco.editor.getModels) {
    const models = window.monaco.editor.getModels();
    const model = models.find(m => m.uri && m.uri.path.endsWith('.circ')) || models[0];
    if (model) {
      model.setValue(text);
      console.log('Monaco set:', model.getValueLength());
      setTimeout(clickSave, 1500); return;
    }
  }
  const ta = document.querySelector('textarea');
  if (ta) {
    const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
    setter.call(ta, text);
    ta.dispatchEvent(new Event('input', { bubbles: true }));
    ta.dispatchEvent(new Event('change', { bubbles: true }));
    console.log('textarea set');
    setTimeout(clickSave, 1500); return;
  }
  console.error('EDITOR NOT FOUND - check iframe context or use plan B');
})();
