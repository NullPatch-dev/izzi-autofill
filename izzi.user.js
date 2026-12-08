// ==UserScript==
// @name         IZZI AutoFill
// @namespace    izzi-autofill
// @version      0.1.0
// @description  Fill supported IZZI practice exercises on demand.
// @match        https://ua.izzi.digital/*
// @run-at       document-idle
// @grant        none
// @license      MIT
// ==/UserScript==

(() => {
  'use strict';
  if (location.hostname !== 'ua.izzi.digital' || window.top !== window.self) return;
  const id = 'izzi-autofill-launcher';
  if (document.getElementById(id)) return;
  const panel = document.createElement('div');
  panel.id = id;
  panel.style.cssText = 'position:fixed;bottom:20px;right:20px;z-index:2147483647;display:flex;flex-direction:column;align-items:flex-end;gap:8px;font:14px system-ui,sans-serif;max-width:260px';
  const status = document.createElement('span');
  status.style.cssText = 'background:#172033;color:white;padding:7px 10px;border-radius:7px;display:none';
  status.setAttribute('role','status');
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'IZZI AutoFill';
  button.style.cssText = 'background:#253bce;color:white;border:1px solid #fff;border-radius:9px;padding:12px 18px;cursor:pointer;font:600 14px system-ui,sans-serif;box-shadow:0 3px 12px #0003';
  button.addEventListener('click', async () => {
    if (button.disabled) return;
    button.disabled = true;
    status.style.display = 'block';
    status.textContent = 'Working…';
    try {
      await (async () => {

  'use strict';
  if (location.hostname !== 'ua.izzi.digital') {
    console.warn('Открой урок на ua.izzi.digital.');
    return;
  }
  const types = [
    ['Сопоставление', '.pkc-matching', v => Array.isArray(v.matchesPairs) && typeof v.swapItems === 'function'],
    ['Перетаскивание', '.pkc-drago', v => Array.isArray(v.conf?.targets) && Array.isArray(v.conf?.items) && typeof v.validate === 'function'],
    ['Пропуски', '.pkc-fill-in', v => Array.isArray(v.conf?.inputs) && typeof v.fillInputChange === 'function'],
    ['Таблицы', '.pkc-tables-fill-in', v => Array.isArray(v.conf?.rows) && typeof v.fillChange === 'function']
  ];
  const eq = (a,b) => String(a) === String(b);
  const children = v => {
    const result = [], seen = new Set(), stack = [v];
    while (stack.length) {
      const x = stack.pop();
      if (!x || seen.has(x)) continue;
      seen.add(x); result.push(x); stack.push(...(x.$children || []));
    }
    return result;
  };
  function findVM(el, predicate) {
    const seeds = new Set([el.__vue__, el.parentElement?.__vue__]);
    for (const node of el.querySelectorAll('*')) if (node.__vue__) seeds.add(node.__vue__);
    for (const seed of seeds) {
      for (let v = seed; v; v = v.$parent) {
        if (v.$el === el && predicate(v)) return v;
      }
    }
    for (const seed of seeds) for (const v of children(seed)) {
      if (v.$el === el && predicate(v)) return v;
    }
    return null;
  }
  function answer(q, override) {
    if (!q || !Array.isArray(q.validAnswers) || !q.validAnswers.length) return null;
    if (Array.isArray(q.selectAnswers) && q.selectAnswers.length) {
      const value = q.selectAnswers.find(x => eq(x.id, q.validAnswers[0]));
      return value === undefined ? null : {value, select:true};
    }
    return {value: String(override ?? q.validAnswers[0]), select:false};
  }
  function applyQuestion(vm, q, result, components) {
    if (!result) return false;
    const c = components.find(x => x.question === q && typeof x.onInput === 'function');
    if (c) c.onInput(result.select ? result.value : {target:{value:result.value}});
    else vm.$set(q, 'answer', result.value);
    return true;
  }
  const report = [];
  for (const [type, selector, predicate] of types) {
    for (const el of document.querySelectorAll(selector)) {
      const id = el.id || el.closest('.izzi-block')?.id || type;
      try {
        const v = findVM(el, predicate);
        if (!v) throw Error('Компонент Vue не найден');
        if (v.isShowSolution || v.isSolved) { report.push({id,type,status:'Уже решено или показано решение'}); continue; }
        let count = 0;
        if (type === 'Сопоставление') {
          const rows = v.matchesPairs;
          const movable = v.conf?.randomizeLock === 'right' ? 'left' : 'right';
          const fixed = movable === 'left' ? 'right' : 'left';
          // Check that a complete mapping is available before changing the exercise.
          const ids = rows.map(r => String(r[movable].id)).sort();
          if (JSON.stringify(ids) !== JSON.stringify(rows.map(r=>String(r[fixed].id)).sort())) throw Error('Не совпадают наборы пар');
          v.userTouched?.(); v.unselectItems?.();
          for (let i=0;i<rows.length;i++) {
            const j = rows.findIndex((r,k)=>k>=i && eq(r[movable].id,rows[i][fixed].id));
            if (j<0) throw Error('Пара не найдена');
            if (j!==i) v.swapItems(rows[i][movable].uid,rows[j][movable].uid);
            count++;
          }
        } else if (type === 'Перетаскивание') {
          const c = v.conf;
          if (c.validationMode === 'addition') throw Error('Арифметический режим не поддерживается');
          const plan = c.targets.map(t => {
            if (!Array.isArray(t.accepts)) throw Error('Нет схемы для области');
            return t.accepts.map(id => {
              const item = c.items.find(x=>eq(x.id,id));
              if (!item) throw Error('Элемент не найден');
              return item;
            });
          });
          if (!v.beginEditing()) throw Error('Редактирование недоступно');
          v.clearDragPresentation?.();
          v.selectedItem = null; v.selectedTarget = null; v.hoveredTarget = null;
          if (!c.clone) c.items.forEach(x=>{x.dropped=false;});
          c.targets.forEach((t,i)=>{
            t.items = plan[i].map(x=>{
              if (!c.clone) x.dropped=true;
              return c.clone || c.multiple ? {...x} : x;
            });
            count += t.items.length;
          });
          v.itemsNavIndex=0;
          v.validate(false);
          v.$nextTick(()=>v.getAccessibillityElements?.());
        } else if (type === 'Пропуски') {
          if (!['type','select'].includes(v.conf.action)) throw Error('Этот режим пропусков не поддерживается');
          const list = children(v);
          for (const [i,q] of v.conf.inputs.entries()) {
            if (applyQuestion(v,q,answer(q,v.uniquePermutationMode ? v.permutationValidOrder?.[i] : undefined),list)) count++;
          }
          v.fillInputChange();
        } else {
          const list = children(v);
          v.fillChange();
          for (const row of v.conf.rows) for (const cell of row.cells || []) {
            const q=cell.question;
            if (!q || q.isActive === false || !['fill-in','select'].includes(q.type)) continue;
            if (applyQuestion(v,q,answer(q),list)) count++;
          }
          // The table component validates answers through its input children.
          for (const c of list) {
            if (c.question && c.question.answer != null) {
              c.validateTextInputs?.(); c.validateSelectInputs?.();
            }
          }
        }
        await v.$nextTick();
        report.push({id,type,status:count ? 'Заполнено: '+count : 'Нет доступных ответов'});
      } catch (e) { report.push({id,type,status:'Пропущено: '+e.message}); }
    }
  }
  console.table(report);
  console.log('IZZI: заполнение завершено. Проверь ответы на странице. Скрипт не отправляет задания.');
  if (!report.length) console.warn('На странице нет поддерживаемых загруженных упражнений.');

      })();
      status.textContent = 'Finished. Review the page and console report.';
    } catch (error) {
      console.error('IZZI AutoFill:', error);
      status.textContent = 'Error. See the browser console.';
    } finally {
      button.disabled = false;
    }
  });
  panel.append(status, button);
  document.body.appendChild(panel);
})();
