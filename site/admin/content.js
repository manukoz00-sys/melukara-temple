import {element} from '../media.js';

const $=id=>document.getElementById(id);
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const clone=rows=>rows.map(row=>row.slice());
const jump=node=>{node.focus({preventScroll:true});node.scrollIntoView({block:'start'})};

export function createEditor(api){
  let groups=[],section=null,rows=[],positions=[],generation=0,saving=false;
  const dirty=()=>section&&!same(rows,section.rows);
  const mayLeave=()=>!saving&&(!dirty()||window.confirm('Discard unpublished changes to '+section.title+'?'));
  window.addEventListener('beforeunload',event=>{
    if(dirty()){event.preventDefault();event.returnValue=true}
  });

  function clear(){
    $('findText').value='';$('textResults').replaceChildren();
    generation++;groups=[];section=null;rows=[];positions=[];
    $('workspace').hidden=$('publicPage').hidden=$('retryText').hidden=true;
    for(const id of ['textRows','differences','sectionChoice','loadStatus','publishStatus','textNotice'])$(id).replaceChildren();
  }
  const shortcuts={offerings:'offerings',history:'history',menu:'menu',toggles:'visibility',identity:'identity'};
  let start='offerings';
  async function load(id='offerings'){
    start=id;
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
      choose(start);
    }catch(err){
      if(current!==generation)return;
      $('loadStatus').textContent=err.message;
      $('retryText').hidden=false;
    }
  }
  $('findText').oninput=()=>{
    const q=$('findText').value.trim().toLowerCase().normalize();
    const results=$('textResults');results.replaceChildren();
    if(!q)return;
    for(const group of groups){
      const data=group===section?rows:group.rows;
      const matches=text=>text?.toLowerCase().normalize().includes(q);
      const index=data.findIndex((row,i)=>matches(group.labels?.[i])||row.some(matches));
      if(index<0&&!matches(group.title))continue;
      const button=rowButton(group.title+(index>=0?' · '+(group.labels?.[index]||'Item '+(index+1)):''),false,()=>{
        if(group!==section)choose(group.id);
        if(group!==section)return;
        $('findText').value='';results.replaceChildren();
        if(!$('review').hidden)edit();
        jump($('textRows').children[index]?.querySelector('input,textarea,select,button:only-child')||$('sectionTitle'));
      });
      button.className='btn reload';results.append(button);
    }
    if(!results.childElementCount)results.textContent='No matching text. Check Calendar, Special poojas or Gallery for individual entries.';
  };
  function choose(id){
    if(saving||!groups.some(s=>s.id===id)||section?.id===id)return;
    if(!mayLeave()){$('sectionChoice').value=section.id;return}
    section=groups.find(s=>s.id===id);
    rows=clone(section.rows);positions=rows.map((_,i)=>i);
    $('sectionChoice').value=id;
    for(const [button,key] of Object.entries(shortcuts))$(button).setAttribute('aria-pressed',String(key===id));
    $('textSearch').hidden=$('textResults').hidden=id==='stotras';
    document.querySelector('.choices').hidden=id==='stotras';
    $('contentTitle').lang=id==='stotras'?'ml':'en';
    $('contentTitle').textContent=id==='stotras'?'ദേവീ സ്തോത്രങ്ങൾ · Devi Stotrangal':'Website content';
    $('showContent').setAttribute('aria-pressed',String(id!=='stotras'));
    $('showStotras').setAttribute('aria-pressed',String(id==='stotras'));
    $('addRow').textContent=id==='stotras'?'＋ Add stotram':'＋ Add item';
    $('publicPage').href=section.page==='home'?(['history','milestones'].includes(id)?'/#about':'/'):'/'+section.page+'/';
    edit();
  }
  $('retryText').onclick=()=>load(start);
  $('sectionChoice').onchange=e=>choose(e.target.value);
  for(const [button,key] of Object.entries(shortcuts))$(button).onclick=()=>choose(key);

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
      const tools=element('div');tools.className='rowTools';
      top.append(tools);
      if(!row.length){
        tools.append(rowButton('Add text',false,()=>{
          rows[i]=section.rows[i].length?section.rows[i].slice():section.fields.map(()=>'');
          redraw(i);
        }));
        card.append(top,element('p',section.rows[i].length?'Marked for deletion. Preview and publish to remove it.':'No text published.'));
        return card;
      }
      if(section.max){
        function move(j){
          [rows[i],rows[j]]=[rows[j],rows[i]];
          [positions[i],positions[j]]=[positions[j],positions[i]];
          redraw(j);
        }
        tools.append(rowButton('↑ Up',i===0,()=>move(i-1)),
          rowButton('↓ Down',i===rows.length-1,()=>move(i+1)));
      }
      const remove=rowButton('Delete',false,()=>{
        if(!window.confirm('Delete '+label(i)+' “'+row[0].slice(0,90)+'”? The website changes only after you publish.'))return;
        if(section.max){rows.splice(i,1);positions.splice(i,1)}
        else rows[i]=[];
        redraw(Math.min(i,rows.length-1));
        $('textNotice').textContent='Deletion pending. Preview and publish to apply, or discard changes to undo.';
      });
      remove.className='danger';
      if(!section.required&&!(section.id==='menu'&&i===15))tools.append(remove);
      section.fields.forEach(([name,lang,max,optional],j)=>{
        const wrapper=element('label',name),field=element(section.choices?'select':max>240?'textarea':'input');
        if(section.choices)field.append(...section.choices.map(v=>new Option(v,v)));
        field.lang=lang;field.maxLength=max;field.required=!optional;
        field.value=row[j]??'';
        if(max>240)field.rows=Math.min(16,Math.max(3,Math.ceil(row[j].length/48)+2));
        field.oninput=()=>{
          field.setCustomValidity(optional||field.value.trim()?'':'Enter text.');
          row[j]=field.value;$('textNotice').textContent='';updateButtons();
        };
        wrapper.append(field);fields.append(wrapper);
      });
      card.append(top,fields);return card;
    }));
    updateButtons();
    if(index!==undefined)jump($('textRows').children[index]?.querySelector('input,textarea,button:only-child')||$('addRow'));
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
    positions.push(-1);
    redraw(rows.length-1);
  };
  $('discardText').onclick=()=>{
    if(!mayLeave())return;
    rows=clone(section.rows);positions=rows.map((_,i)=>i);edit('Changes discarded.');jump($('sectionTitle'));
  };
  $('restoreText').onclick=()=>{
    if(!mayLeave())return;
    rows=clone(section.previous);positions=rows.map((_,i)=>i);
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
    const changes=rows.map((after,i)=>({i,before:section.rows[positions[i]],after}));
    section.rows.forEach((before,i)=>{
      if(!positions.includes(i))changes.push({i,before,after:[]});
    });
    const reordered=positions.some((pos,n)=>pos>=0&&positions.slice(0,n).some(prev=>prev>pos));
    for(const {i,before,after} of changes){
      const moved=reordered&&positions[i]>=0&&positions[i]!==i&&after.length&&before?.length;
      if(same(before,after)&&!moved)continue;
      const card=element('div');card.className='textCard';
      card.append(element('strong',label(i)+(!after.length?' · Deleted':!before?.length?' · Added':moved?' · Moved from '+label(positions[i]):'')));
      if(moved&&same(before,after))card.append(element('p',after[0]));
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
    if(section.id==='payment'&&!window.confirm('Change the PUBLIC donation account to '+rows[0][0]+'? Confirm this exact UPI ID with the temple before continuing.'))return;
    const current=generation;
    const controls=['sectionChoice',...Object.keys(shortcuts),'showStotras','publishText','returnText','logout','showGallery'];
    saving=true;controls.forEach(id=>$(id).disabled=true);
    $('publishStatus').textContent='Publishing…';
    try{
      const result=await api('admin/content/'+section.id,JSON.stringify({revision:section.revision,rows,allowEmpty:!rows.length}));
      if(current!==generation)return;
      Object.assign(section,result);
      $('findText').value='';$('textResults').replaceChildren();
      rows=clone(section.rows);positions=rows.map((_,i)=>i);
      edit('Published. Open “View page” to check the live website.');jump($('sectionTitle'));
    }catch(err){
      if(current===generation){$('publishStatus').textContent=err.message;$('publishStatus').scrollIntoView({block:'center'})}
    }finally{
      saving=false;controls.forEach(id=>$(id).disabled=false);
    }
  };
  return {load,clear,mayLeave,choose};
}
