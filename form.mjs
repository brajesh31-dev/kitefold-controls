import './controls/latch.mjs';import './controls/tearline-range.mjs';import './controls/binder-choice.mjs';import './controls/ticket-punch.mjs';import './controls/fold-count.mjs';
const form=document.getElementById('form'),out=document.getElementById('form-values');form.addEventListener('submit',event=>{event.preventDefault();out.textContent=JSON.stringify(Object.fromEntries(new FormData(form)),null,2);});
form.addEventListener('reset',()=>{out.textContent='Form reset.';});
