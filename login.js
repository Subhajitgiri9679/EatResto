// Keep login independent of the restaurant screens.
async function loginGate(onSuccess){
 const el=id=>document.getElementById(id)
 const form=el('loginForm'),contact=el('contact'),otp=el('otp'),submit=el('loginSubmit'),hint=el('loginHint')
 const error=el('loginError'),resend=el('resend')
 let channel='email',challenge='',timer,mode,waiting=false
 // This static preview only simulates verification with fixed examples.
 let sample,until,tries
 const request=async(action,data)=>{
 if(action==='session')return {mode:'demo',account:sessionStorage.previewAccount}
 if(action==='logout'){sessionStorage.removeItem('previewAccount');return}
 if(action==='send'){
 sample=String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000)
 until=Date.now()+300000
 tries=0
 return {challenge:'preview'}
 }
 if(action==='verify'){
 if(!sample||Date.now()>=until||++tries>5||sample!==data.code)throw Error('Incorrect or expired demo code. Try again or request another.')
 sample=null
 sessionStorage.previewAccount=channel
 return {account:channel}
 }
 }
 function enter(account){
 clearInterval(timer)
 el('login').hidden=true
 document.body.classList.remove('locked')
 onSuccess(account)
 }
 window.signOut=async()=>{
 try{await request('logout',{});location.reload()}catch{alert('Could not log out. Check the connection and retry.')}
 }
 function edit(next){
 if(waiting)return
 if(channel!==next)contact.value=''
 channel=next
 const email=channel==='email'
 challenge=''
 clearInterval(timer)
 el('contactStep').hidden=false
 el('codeStep').hidden=el('otpActions').hidden=otp.disabled=true
 contact.disabled=false
 contact.type=contact.autocomplete=email?'email':'tel'
 contact.readOnly=true
 contact.value=email?'guest@example.com':'+1 202 555 0145'
 contact.placeholder=email?'you@example.com':'+91 98765 43210'
 form.querySelector('label').textContent=email?'Email address':'Phone number'
 el('emailTab').classList.toggle('chosen',email)
 el('smsTab').classList.toggle('chosen',!email)
 el('loginTitle').textContent='Log in'
 el('destination').textContent='Choose where to receive your one-time code.'
 submit.textContent='Get demo OTP'
 error.textContent=otp.value=''
 hint.textContent=mode==='demo'?'Interactive demo • Use the sample details above. No email or SMS will be sent.':'A one-time code will be sent by '+(email?'email.':'SMS. Standard messaging rates may apply.')
 }
 async function run(verify){
 if(waiting||!mode)return
 waiting=true
 error.textContent=''
 submit.disabled=resend.disabled=contact.disabled=true
 try{
 if(verify){
 const result=await request('verify',{challenge,code:otp.value})
 enter(result.account)
 return
 }
 const result=await request('send',{channel,to:contact.value.trim()})
 challenge=result.challenge
 el('contactStep').hidden=true
 el('codeStep').hidden=el('otpActions').hidden=otp.disabled=false
 el('loginTitle').textContent='Enter your code'
 el('destination').textContent=(mode==='demo'?'Demo login for ':'Code sent to ')+contact.value.trim()
 submit.textContent='Verify & log in'
 hint.textContent=mode==='demo'?'Demo code • '+sample+' • Valid for 5 minutes':'Check your '+(channel==='email'?'inbox':'messages')+'. Your code expires in 5 minutes.'
 otp.value=''
 otp.focus()
 let seconds=30
 clearInterval(timer)
 resend.textContent='Resend in 30s'
 timer=setInterval(()=>{
 seconds--
 resend.textContent=seconds?'Resend in '+seconds+'s':'Resend OTP'
 if(!seconds){clearInterval(timer);resend.disabled=false}
 },1000)
 }catch(e){error.textContent=e.message}
 finally{waiting=false;submit.disabled=false;contact.disabled=!!challenge;resend.disabled=resend.textContent!=='Resend OTP'}
 }
 form.onsubmit=e=>{e.preventDefault();run(!!challenge)}
 el('emailTab').onclick=()=>edit('email')
 el('smsTab').onclick=()=>edit('sms')
 el('editContact').onclick=()=>edit(channel)
 resend.onclick=()=>run(false)
 try{
 const status=await request('session')
 if(status.account)return enter(status.account)
 onSuccess(null)
 mode=status.mode
 edit(channel)
 submit.disabled=false
 }catch{hint.textContent='Start the backend with npm start, then open http://127.0.0.1:3000.'}
}
