import {element} from '../media.js';

const $=id=>document.getElementById(id);
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const clone=rows=>rows.map(row=>row.slice());
const jump=node=>{node.focus({preventScroll:true});node.scrollIntoView({block:'start'})};

export function createEditor(api){
  let groups=[],section=null,rows=[],generation=0,saving=false;
  const dirty=()=>section&&!same(rows,section.rows);
  const mayLeave=()=>!saving&&(!dirty()||window.confirm('Discard unpublished changes to '+section.title+'?'));
  window.addEventListener('beforeunload',event=>{
    if(dirty()){event.preventDefault();event.returnValue=true}
  });

  function clear(){
    generation++;groups=[];section=null;rows=[];
    $('workspace').hidden=$('publicPage').hidden=$('retryText').hidden=true;
    for(const id of ['textRows','differences','sectionChoice','loadStatus','publishStatus','textNotice'])$(id).replaceChildren();
  }
  async function load(){
    clear();
    const current=generation;
    $('loadStatus').textContent='Loading website content…';
    try{
      const result=await api('admin/content');
      if(current!==generation)return;
      groups=result;
      $('sectionChoice').replaceChildren(...groups.map(s=>new Option(s.title,s.id)));
      $('loadStatus').textContent='';
      $('workspace').hidden=$('publicPage').hidden=false;
      choose('offerings');
    }catch(err){
      if(current!==generation)return;
      $('loadStatus').textContent=err.message;
      $('retryText').hidden=false;
    }
  }
  function choose(id){
    if(!mayLeave()){$('sectionChoice').value=section.id;return}
    section=groups.find(s=>s.id===id);
    rows=clone(section.rows);
    $('sectionChoice').value=id;
    for(const key of ['offerings','history'])$(key).setAttribute('aria-pressed',String(key===id));
    $('publicPage').href=section.page==='home'?(['history','milestones'].includes(id)?'/#about':'/'):'/'+section.page+'/';
    edit();
  }
  $('retryText').onclick=load;
  $('sectionChoice').onchange=e=>choose(e.target.value);
  for(const key of ['offerings','history'])$(key).onclick=()=>{if(section.id!==key)choose(key)};

  function label(i){return section.labels?.[i]||'Item '+(i+1)}
  function updateButtons(){
    $('reviewText').disabled=$('discardText').disabled=!dirty();
    $('addRow').hidden=!section.max||rows.length>=section.max;
  }
  function rowButton(title,disabled,action){
    const button=element('button',title);
    button.type='button';button.disabled=disabled;button.onclick=action;
    return button;
  }
  function redraw(index){
    $('textNotice').textContent='';
    $('textRows').replaceChildren(...rows.map((row,i)=>{
      const card=element('div'),top=element('div'),fields=element('div');
      card.className='textCard';top.className='titlebar';fields.className='fieldGrid';
      top.append(element('strong',label(i)));
      if(section.max){
        const tools=element('div');tools.className='rowTools';
        function move(j){
          [rows[i],rows[j]]=[rows[j],rows[i]];
          redraw(j);
        }
        tools.append(rowButton('↑ Up',i===0,()=>move(i-1)),
          rowButton('↓ Down',i===rows.length-1,()=>move(i+1)),
          rowButton('Remove',rows.length===1,()=>{
            if(row.some(Boolean)&&!window.confirm('Remove '+label(i)+' from this draft?'))return;
            rows.splice(i,1);redraw(Math.min(i,rows.length-1));
          }));
        top.append(tools);
      }
      section.fields.forEach(([name,lang,max],j)=>{
        const wrapper=element('label',name),field=element(max>240?'textarea':'input');
        field.lang=lang;field.maxLength=max;field.required=true;
        field.value=row[j];
        if(max>240)field.rows=Math.min(16,Math.max(3,Math.ceil(row[j].length/48)+2));
        field.oninput=()=>{
          field.setCustomValidity(field.value.trim()?'':'Enter text.');
          row[j]=field.value;$('textNotice').textContent='';updateButtons();
        };
        wrapper.append(field);fields.append(wrapper);
      });
      card.append(top,fields);return card;
    }));
    updateButtons();
    if(index!==undefined)jump($('textRows').children[index].querySelector('input,textarea'));
  }
  function edit(message=''){
    $('review').hidden=true;$('textForm').hidden=false;
    $('differences').replaceChildren();
    $('sectionTitle').textContent=section.title;
    $('restoreText').hidden=!section.previous;
    $('textHelp').textContent=section.id==='calendar'?'To change monthly and regular pooja dates, choose Calendar at the top.':section.help||'';
    redraw();
    $('textNotice').textContent=message;
  }
  $('addRow').onclick=()=>{
    rows.push(section.fields.map(()=>''));
    redraw(rows.length-1);
  };
  $('discardText').onclick=()=>{
    if(!mayLeave())return;
    rows=clone(section.rows);edit('Changes discarded.');jump($('sectionTitle'));
  };
  $('restoreText').onclick=()=>{
    if(!mayLeave())return;
    rows=clone(section.previous);
    edit('Previous version loaded for review. Preview and publish to restore it on the website.');
    jump($('sectionTitle'));
  };
  $('returnText').onclick=()=>{edit();jump($('sectionTitle'))};
  $('textForm').onsubmit=event=>{
    event.preventDefault();
    rows=rows.map(row=>row.map(value=>value.trim()));
    if(!dirty()){edit('No changes to publish.');jump($('sectionTitle'));return}
    const diff=$('differences');
    diff.replaceChildren();
    for(let i=0;i<Math.max(rows.length,section.rows.length);i++){
      const before=section.rows[i],after=rows[i];
      if(same(before,after))continue;
      const card=element('div');card.className='textCard';
      card.append(element('strong',label(i)+(!before?' · Added':!after?' · Removed':'')));
      section.fields.forEach(([name,lang],j)=>{
        if(before?.[j]===after?.[j])return;
        const pair=element('div');pair.className='fieldGrid';
        for(const [caption,values] of [['Current',before],['After publishing',after]]){
          const block=element('div'),p=element('p',values?.[j]||'—');
          p.lang=lang;block.append(element('small',caption),p);pair.append(block);
        }
        card.append(element('b',name),pair);
      });
      diff.append(card);
    }
    $('sectionTitle').textContent='Preview · '+section.title;
    $('textHelp').textContent='Only changed fields are shown. Publishing updates this section for all visitors.';
    $('textNotice').textContent=$('publishStatus').textContent='';
    $('restoreText').hidden=$('textForm').hidden=true;$('review').hidden=false;
    jump($('sectionTitle'));
  };
  $('publishText').onclick=async()=>{
    if(saving||!dirty()||$('review').hidden)return;
    const current=generation;
    const controls=['sectionChoice','offerings','history','publishText','returnText','logout','showGallery'];
    saving=true;controls.forEach(id=>$(id).disabled=true);
    $('publishStatus').textContent='Publishing…';
    try{
      const result=await api('admin/content/'+section.id,JSON.stringify({revision:section.revision,rows}));
      if(current!==generation)return;
      Object.assign(section,result);
      rows=clone(section.rows);
      edit('Published. Open “View page” to check the live website.');jump($('sectionTitle'));
    }catch(err){
      if(current===generation){$('publishStatus').textContent=err.message;$('publishStatus').scrollIntoView({block:'center'})}
    }finally{
      saving=false;controls.forEach(id=>$(id).disabled=false);
    }
  };
  return {load,clear,mayLeave};
}
