import {reviewDesign,reviewMarkdown,examples,sources} from '../lib/design-review.mjs';
import {withBase} from '../lib/paths.mjs';
const form=document.querySelector<HTMLFormElement>('#review-form');
if(form){
 const get=<T extends HTMLElement=HTMLElement>(selector:string)=>document.querySelector<T>(selector)!;
 const task=get<HTMLTextAreaElement>('#review-task'),screen=get<HTMLTextAreaElement>('#review-screen'),audience=get<HTMLInputElement>('#review-audience'),mode=get<HTMLSelectElement>('#review-mode');
 let current:ReturnType<typeof reviewDesign>|null=null;
 const arrow=()=>{const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');for(const [key,value] of Object.entries({width:'15',height:'15',viewBox:'0 0 16 16',fill:'none',stroke:'currentColor','stroke-width':'1.4','aria-hidden':'true'}))svg.setAttribute(key,value);const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d','M4 12 12 4M4 4h8v8');svg.append(path);return svg;};
 const node=(tag:string,text:string,className='')=>{const el=document.createElement(tag);el.textContent=text;if(className)el.className=className;return el;};
 function tab(id:string,focus=false){document.querySelectorAll<HTMLButtonElement>('[data-review-tab]').forEach(button=>{const yes=button.dataset.reviewTab===id;button.setAttribute('aria-selected',String(yes));button.tabIndex=yes?0:-1;if(yes&&focus)button.focus();});document.querySelectorAll<HTMLElement>('[data-review-panel]').forEach(panel=>panel.hidden=panel.dataset.reviewPanel!==id);}
 const tabs=Array.from(document.querySelectorAll<HTMLButtonElement>('[data-review-tab]'));
 tabs.forEach((button,index)=>{button.addEventListener('click',()=>tab(button.dataset.reviewTab!));button.addEventListener('keydown',event=>{let next=index;if(event.key==='ArrowRight')next=(index+1)%tabs.length;else if(event.key==='ArrowLeft')next=(index+tabs.length-1)%tabs.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=tabs.length-1;else return;event.preventDefault();tab(tabs[next].dataset.reviewTab!,true);});});
 function render(example=false){
  try{current=reviewDesign({task:task.value,screen:screen.value,audience:audience.value,mode:mode.value});}catch(error){task.setAttribute('aria-invalid','true');get('#review-error').textContent=error instanceof Error?error.message:'Describe the task before building a review.';task.focus();return;}
  get('#review-task-help').textContent=example?'Name an action and the outcome. An example is loaded.':'Name an action and the outcome.';task.removeAttribute('aria-invalid');get('#review-error').textContent='';get('[data-review-result]').hidden=false;get('[data-review-empty]').hidden=true;
  get('[data-review-state]').textContent=example?'Example review':'From your description';get('[data-review-state]').removeAttribute('data-stale');get<HTMLButtonElement>('[data-review-copy]').disabled=false;get<HTMLButtonElement>('[data-review-download]').disabled=false;
  get('[data-review-lens]').textContent=current.mode.label;get('[data-review-principle]').textContent=current.mode.principle;get('[data-review-reason]').textContent=current.mode.reason;get('[data-review-count]').textContent=String(current.risks.length);
  const risks=get('[data-review-risks]');risks.replaceChildren();
  if(!current.risks.length)risks.append(node('p','No specific patterns matched this description. Use the task checks; this does not establish that the design is free of problems.','review-no-match'));
  current.risks.forEach((risk,index)=>{
   const detail=document.createElement('details');detail.className='review-risk';detail.open=index===0;
   const summary=document.createElement('summary');summary.append(node('strong',risk.title),node('span',risk.priority,'review-priority'));detail.append(summary);
   const body=node('div','','review-risk-body');body.append(node('h4','Suggested change'),node('p',risk.fix,'review-suggested-change'),node('span','From your description','review-mini-label'),node('blockquote',risk.excerpt));
   const reasoning=document.createElement('details');reasoning.className='review-reasoning';reasoning.append(node('summary','Why this matters & how to check'));
   for(const [label,text] of [['Potential consequence',risk.consequence],['Verify',risk.verify],['Keep when appropriate',risk.exception]])reasoning.append(node('h4',label),node('p',text));
   const source=sources.find(source=>source.id===risk.source)!;const link=node('a',`${source.publisher}: ${source.title}`) as HTMLAnchorElement;link.href=source.url;link.target='_blank';link.rel='noreferrer';reasoning.append(link);body.append(reasoning);
   const copy=node('button','Copy this finding','review-copy-finding') as HTMLButtonElement;copy.type='button';copy.dataset.reviewCopyFinding='';copy.addEventListener('click',()=>{if(current&&!copy.disabled)copyBrief(reviewMarkdown({...current,risks:[risk]}),'Finding copied. Paste it into Codex with the actual screen.');});body.append(copy);detail.append(body);risks.append(detail);
  });
  get('[data-review-keep]').textContent=current.keep;const checks=get('[data-review-checks]');checks.replaceChildren(...current.checks.map(check=>node('li',check)));
  const names:Record<string,string>={'form-field':'Form field',skeleton:'Skeleton',toast:'Toast','data-table':'Data table',combobox:'Combobox',pagination:'Pagination',accordion:'Accordion',tabs:'Tabs',breadcrumbs:'Breadcrumbs',sidebar:'Sidebar',carousel:'Carousel',drawer:'Drawer'};
  const patterns=get('[data-review-patterns]');patterns.replaceChildren(...current.patterns.map(id=>{const link=node('a',names[id]||id) as HTMLAnchorElement;link.href=withBase(`/?entry=${encodeURIComponent(id)}`);link.append(arrow());return link;}));
  get<HTMLTextAreaElement>('[data-review-brief]').value=reviewMarkdown(current);get('[data-review-limits]').textContent=current.limits;
  get('[data-review-status]').textContent=example?'Checkout example. Replace the context to review your screen.':`Review built: ${current.risks.length} reported ${current.risks.length===1?'pattern':'patterns'} to investigate. No screen has been inspected.`;tab('risks');return true;
 }
 form.addEventListener('submit',event=>{event.preventDefault();if(render()&&matchMedia('(max-width:900px)').matches){const heading=get('#review-output-title');heading.focus({preventScroll:true});heading.scrollIntoView({block:'start',behavior:'instant'});}});
 form.addEventListener('input',()=>{get('#review-task-help').textContent='Name an action and the outcome.';if(current){get('[data-review-state]').textContent='Inputs changed';get('[data-review-state]').setAttribute('data-stale','true');get<HTMLButtonElement>('[data-review-copy]').disabled=true;get<HTMLButtonElement>('[data-review-download]').disabled=true;document.querySelectorAll<HTMLButtonElement>('[data-review-copy-finding]').forEach(button=>button.disabled=true);get('[data-review-status]').textContent='Build the review again to use your edited context.';}});
 document.querySelectorAll<HTMLButtonElement>('[data-review-example]').forEach(button=>button.addEventListener('click',()=>{const example=examples[Number(button.dataset.reviewExample)];task.value=example.task;screen.value=example.screen;audience.value=example.audience;mode.value='auto';render(true);get('[data-review-status]').textContent=`${example.name} example loaded. Edit the context to review your own design.`;}));
 get('[data-review-clear]').addEventListener('click',()=>{get('#review-task-help').textContent='Name an action and the outcome.';task.value='';screen.value='';audience.value='';mode.value='auto';current=null;get('[data-review-result]').hidden=true;get('[data-review-empty]').hidden=false;get('[data-review-state]').textContent='Not built yet';get('[data-review-status]').textContent='Inputs cleared.';get('#review-error').textContent='';task.removeAttribute('aria-invalid');task.focus();});
 async function copyBrief(text:string,success:string){
  const brief=get<HTMLTextAreaElement>('[data-review-brief]');brief.value=text;
  try{await navigator.clipboard.writeText(text);get('[data-review-status]').textContent=success;}
  catch{tab('brief');brief.focus();brief.select();get('[data-review-status]').textContent='Clipboard unavailable. Select and copy the brief below.';}
 }
 get('[data-review-copy]').addEventListener('click',()=>{if(current)copyBrief(reviewMarkdown(current),'Review brief copied. Paste it into Codex with your screen or project.');});
 get('[data-review-download]').addEventListener('click',()=>{if(!current)return;const url=URL.createObjectURL(new Blob([reviewMarkdown(current)],{type:'text/markdown;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download='folklore-design-review.md';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);get('[data-review-status]').textContent='Review downloaded as Markdown.';});
 get<HTMLButtonElement>('[data-review-submit]').disabled=false;render(true);
}
