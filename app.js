(() => {
  const KEY='tarefasFamiliares.v1';
  const $=id=>document.getElementById(id);
  const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
  let items=JSON.parse(localStorage.getItem(KEY)||'[]'), showAll=false;
  const save=()=>localStorage.setItem(KEY,JSON.stringify(items));
  const pretty=d=>new Date(`${d}T12:00:00`).toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'});
  function render(){const date=today();$('dateLabel').textContent=pretty(date);const who=$('personFilter').value;const people=[...new Set(items.map(x=>x.assignee).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt-BR'));$('personFilter').innerHTML='<option value="">Todos</option>'+people.map(p=>`<option>${esc(p)}</option>`).join('');$('personFilter').value=who;
    const list=items.filter(x=>(showAll||x.date===date)&&(!who||x.assignee===who)).sort((a,b)=>a.date.localeCompare(b.date)||a.done-b.done||a.name.localeCompare(b.name,'pt-BR'));
    $('tasks').innerHTML=list.map(x=>`<article class="task ${x.done?'done':''}"><input class="check" type="checkbox" data-check="${x.id}" ${x.done?'checked':''} aria-label="Concluir ${esc(x.name)}"><div class="task-copy"><button class="edit" data-edit="${x.id}" aria-label="Editar">⋯</button><div class="task-name">${esc(x.name)}</div><div class="task-meta">${esc(x.assignee)}${showAll?' · '+pretty(x.date):''}</div></div></article>`).join('');$('empty').hidden=!!list.length;$('progress').textContent=`${items.filter(x=>x.date===date&&x.done).length} concluídas hoje`;$('allBtn').textContent=showAll?'Só hoje':'Ver todas';$('dayTitle').textContent=showAll?'Todas as atividades':'Atividades de hoje';}
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function open(item){$('taskForm').reset();$('taskId').value=item?.id||'';$('taskName').value=item?.name||'';$('assignee').value=item?.assignee||'';$('taskDate').value=item?.date||today();$('formTitle').textContent=item?'Editar atividade':'Nova atividade';$('deleteBtn').hidden=!item;$('editor').showModal();}
  $('addBtn').onclick=()=>open();$('closeBtn').onclick=()=>$('editor').close();$('todayBtn').onclick=()=>{showAll=false;render()};$('allBtn').onclick=()=>{showAll=!showAll;render()};$('personFilter').onchange=render;
  $('taskForm').onsubmit=e=>{e.preventDefault();const id=$('taskId').value;const val={id:id||crypto.randomUUID(),name:$('taskName').value.trim(),assignee:$('assignee').value.trim(),date:$('taskDate').value,done:false};const old=items.find(x=>x.id===id);if(old){val.done=old.done;Object.assign(old,val)}else items.push(val);save();$('editor').close();render()};
  $('deleteBtn').onclick=()=>{const id=$('taskId').value;items=items.filter(x=>x.id!==id);save();$('editor').close();render()};
  $('tasks').onclick=e=>{const b=e.target.closest('[data-edit]');if(b)open(items.find(x=>x.id===b.dataset.edit))};$('tasks').onchange=e=>{const id=e.target.dataset.check;if(!id)return;const item=items.find(x=>x.id===id);item.done=e.target.checked;save();render()};
  if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js');render();
})();
