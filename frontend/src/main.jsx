import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Activity, ArrowRight, Brain, CheckCircle2, HeartHandshake, ShieldCheck, Sparkles } from 'lucide-react'
import './style.css'

const API = 'http://127.0.0.1:5000/api'
const initial = {
  Gender:'', Age:'', 'Academic Pressure':'', CGPA:'', 'Study Satisfaction':'',
  'Sleep Duration':'', 'Dietary Habits':'', Degree:'',
  'Have you ever had suicidal thoughts ?':'', 'Work/Study Hours':'',
  'Financial Stress':'', 'Family History of Mental Illness':''
}
const fields = [
  {key:'Gender', label:'Gender', type:'select', options:['Male','Female','Other']},
  {key:'Age', label:'Age', type:'number', min:16, max:100, step:1},
  {key:'Academic Pressure', label:'Academic pressure', type:'number', min:0, max:5, step:1, hint:'Use the same 0–5 scale as the dataset.'},
  {key:'CGPA', label:'CGPA', type:'number', min:0, max:10, step:0.01},
  {key:'Study Satisfaction', label:'Study satisfaction', type:'number', min:0, max:5, step:1},
  {key:'Sleep Duration', label:'Sleep duration', type:'select', options:['Less than 5 hours','5-6 hours','7-8 hours','More than 8 hours','Others']},
  {key:'Dietary Habits', label:'Dietary habits', type:'select', options:['Healthy','Moderate','Unhealthy','Others']},
  {key:'Degree', label:'Degree', type:'text', placeholder:'e.g. B.Tech'},
  {key:'Have you ever had suicidal thoughts ?', label:'Have you ever had suicidal thoughts?', type:'select', options:['Yes','No']},
  {key:'Work/Study Hours', label:'Work / study hours per day', type:'number', min:0, max:24, step:0.5},
  {key:'Financial Stress', label:'Financial stress', type:'number', min:0, max:5, step:1},
  {key:'Family History of Mental Illness', label:'Family history of mental illness', type:'select', options:['Yes','No']}
]
function App(){
  const [page,setPage]=useState('home'), [form,setForm]=useState(initial), [consent,setConsent]=useState(false)
  const [result,setResult]=useState(null), [error,setError]=useState(''), [loading,setLoading]=useState(false)
  const [health,setHealth]=useState({status:'checking'})
  useEffect(()=>{fetch(`${API}/health`).then(r=>r.json()).then(setHealth).catch(()=>setHealth({status:'offline'}))},[])
  const update=(k,v)=>setForm(p=>({...p,[k]:v}))
  async function submit(e){
    e.preventDefault(); setError(''); setResult(null)
    if(!consent){setError('Please confirm that you understand the research and privacy notice.');return}
    if(form['Have you ever had suicidal thoughts ?']==='Yes'){
      // Keep this independent of the model output and direct the person to human support.
    }
    setLoading(true)
    try{
      const r=await fetch(`${API}/predict`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(form)})
      const data=await r.json()
      if(!r.ok) throw new Error(data.error || 'Prediction could not be completed.')
      setResult(data); setPage('result')
    }catch(err){setError(err.message)}
    finally{setLoading(false)}
  }
  const reset=()=>{setForm(initial);setResult(null);setConsent(false);setError('');setPage('screen')}
  return <div className="app">
    <header className="nav"><div className="brand" onClick={()=>setPage('home')}><span className="brand-icon"><Brain size={21}/></span><span>mindcare<span className="brand-ai">.ai</span><small>STUDENT WELLBEING</small></span></div><div className="nav-right"><span className={`status ${health.model_loaded?'online':'offline'}`}><i/> {health.model_loaded?'Model connected':'Model not connected'}</span><button className="nav-link" onClick={()=>setPage('about')}>About</button></div></header>
    <main>
      {page==='home' && <><section className="hero"><div className="hero-copy"><div className="eyebrow"><Sparkles size={14}/> RESEARCH-LED STUDENT WELLBEING</div><h1>Make space for<br/><em>your wellbeing.</em></h1><p className="lead">A research prototype exploring how student-reported academic and lifestyle factors relate to a dataset-defined depression label.</p><div className="hero-actions"><button className="primary" onClick={()=>setPage('screen')}>Begin screening <ArrowRight size={17}/></button><button className="secondary" onClick={()=>setPage('about')}>How it works</button></div><div className="hero-note"><ShieldCheck size={16}/> Your answers are not saved by default.</div></div><div className="hero-art"><div className="orb orb1"/><div className="orb orb2"/><div className="art-card"><div className="art-top"><span className="dot"/> WELLBEING CHECK-IN</div><div className="art-icon"><HeartHandshake size={38}/></div><h3>A moment for you.</h3><p>Pause, reflect, and explore supportive next steps.</p><div className="art-line"><span/><span/><span/></div><div className="art-caption">YOUR WELLBEING MATTERS</div></div><div className="floating f1"><Activity size={17}/> Student-first</div><div className="floating f2"><ShieldCheck size={17}/> Privacy-aware</div></div></section><section className="features"><div><span className="feature-icon"><Brain/></span><b>Research prototype</b><p>Uses your exported machine-learning pipeline and its saved threshold.</p></div><div><span className="feature-icon"><ShieldCheck/></span><b>Privacy by default</b><p>Questionnaire responses are processed for this session and not stored by default.</p></div><div><span className="feature-icon"><HeartHandshake/></span><b>Support, not diagnosis</b><p>Encourages reflection and human support rather than clinical conclusions.</p></div></section></>}
      {page==='screen' && <section className="form-wrap"><button className="back" onClick={()=>setPage('home')}>← Back to home</button><div className="section-head"><div className="eyebrow">PRIVATE CHECK-IN · 12 QUESTIONS</div><h2>Tell us a little<br/><em>about your experience.</em></h2><p>Answer based on the options and scales shown. You can leave at any time.</p></div><form className="question-card" onSubmit={submit}><div className="form-grid">{fields.map((f,i)=><label className="field" key={f.key}><span><small>{String(i+1).padStart(2,'0')}</small>{f.label}</span>{f.type==='select'?<select required value={form[f.key]} onChange={e=>update(f.key,e.target.value)}><option value="">Choose an option</option>{f.options.map(o=><option key={o}>{o}</option>)}</select>:<input required type={f.type} min={f.min} max={f.max} step={f.step} placeholder={f.placeholder||'Enter value'} value={form[f.key]} onChange={e=>update(f.key,e.target.value)}/>}{f.hint&&<small className="hint">{f.hint}</small>}</label>)}</div><div className="consent"><input id="consent" type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/><label htmlFor="consent">I understand this is a research screening-support prototype, not a diagnosis. I agree to process these answers to generate a one-time result. My answers are not saved by default.</label></div>{error&&<div className="error">{error}</div>}<button className="primary submit" disabled={loading}>{loading?'Processing…':'View screening result'} <ArrowRight size={17}/></button></form></section>}
      {page==='result' && result && <section className="result-wrap"><div className="eyebrow">YOUR SCREENING SUMMARY</div><h2>A moment to understand<br/><em>your result.</em></h2><div className="result-card"><div className="result-label">MODEL SCREENING ESTIMATE</div><div className="score">{Math.round(result.screening_probability*100)}<small>%</small></div><p className="result-copy">Estimated probability of the dataset-defined positive label. This is not a measure of your worth, a diagnosis, or a prediction of what will happen to you.</p><div className={`flag ${result.screening_flag?'flag-high':'flag-low'}`}>{result.screening_flag?'At or above model threshold':'Below model threshold'}</div><div className="meter"><span style={{width:`${result.screening_probability*100}%`}}/></div><div className="meter-meta"><span>0%</span><span>100%</span></div><p className="model-note">Model: {result.model_name} · Saved threshold: {result.threshold}</p></div>{result.direct_disclosure&&<div className="support-alert"><b>Your response deserves human support.</b><p>You indicated that you have had suicidal thoughts. Please speak with a trusted person or qualified mental health professional, regardless of the model's score. If you may act on these thoughts or are in immediate danger, contact local emergency services or go to the nearest emergency department now.</p></div>}<div className="limitations"><h3>What this result can and cannot tell you</h3><ul>{result.limitations.map((x,i)=><li key={i}>{x}</li>)}</ul></div><div className="result-actions"><button className="primary" onClick={reset}>Start a new check-in</button><button className="secondary" onClick={()=>setPage('home')}>Return home</button></div></section>}
      {page==='about' && <section className="about-wrap"><button className="back" onClick={()=>setPage('home')}>← Back to home</button><div className="eyebrow">ABOUT THE PROJECT</div><h2>Technology with<br/><em>care at its core.</em></h2><p className="lead">MindCare AI is an academic research prototype that applies a machine-learning model to student-reported factors. It is designed to demonstrate a technical workflow, not to replace professional care.</p><div className="about-grid"><div><b>What it uses</b><p>12 student-reported features and the trained pipeline exported from the research notebook.</p></div><div><b>What it returns</b><p>A model score compared with the validation-selected threshold stored in the artifact.</p></div><div><b>What it does not do</b><p>It does not diagnose depression, estimate imminent suicide risk, or provide validated uncertainty or causal explanations.</p></div><div><b>Data handling</b><p>Answers are not persisted by default. This prototype should not be used with real student data without consent, security review, and qualified oversight.</p></div></div></section>}
    </main><footer><div className="brand footer-brand"><span className="brand-icon"><Brain size={18}/></span><span>mindcare<span className="brand-ai">.ai</span></span></div><span>Research prototype · Not a clinical tool</span><span>© 2026 MindCare AI</span></footer>
  </div>
}
createRoot(document.getElementById('root')).render(<App/>)
