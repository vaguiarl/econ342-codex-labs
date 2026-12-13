(() => {
  'use strict'
  const data = window.lumberResults
  const el = id => document.getElementById(id)
  const colour = {ink:'#12383a', jade:'#00776c', red:'#b3243e', grey:'#adbdb5', amber:'#cd8b23'}
  const comma = v => Math.round(v).toLocaleString('en-CA')
  const sign = (n,digits=1) => (Math.abs(n)<0.5*10**(-digits) ? '' : n>0 ? '+' : '−') + Math.abs(n).toFixed(digits)
  const pct = n => sign(n)+'%'
  const millions = x => sign(x/1e6,2)
  const volume = n => (Math.abs(n)<.5 ? '' : n>0 ? '+' : '−')+comma(Math.abs(n))
  const market = year => data.markets.find(r=>r.year===year)
  const provinceNames = {BC:'B.C.',NB:'New Brunswick',SK:'Saskatchewan',QC:'Québec',ON:'Ontario',MB:'Manitoba',AB:'Alberta'}
  // All row graphics share a zero within their own figure. Signed values remain visible as text.
  function bar(v,low,high,ink) {
    const unit = 100/(high-low)
    return '<i style="--start:'+((Math.min(v,0)-low)*unit)+'%;--size:'+Math.abs(v)*unit+'%;--colour:'+ink+'"></i>'
  }
  function spark(v,low,high,ink,dot=false) {
    return '<span aria-hidden="true" class="spark '+(dot?'circle':'')+'" style="--base:'+(-100*low/(high-low))+'%;--end:'+(100*(v-low)/(high-low))+'%;--colour:'+ink+'">'+bar(v,low,high,ink)+'</span>'
  }
  function picker(where,rows,selected,render,note) {
    const buttons=rows.map((r,i)=>{
      const b=document.createElement('button')
      b.type='button'
      b.className='pick'
      b.innerHTML=render(r)
      b.addEventListener('click',()=>choose(i))
      el(where).append(b)
      return b
    })
    function choose(i) {
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed', String(i===j)))
      el(where+'-note').innerHTML='<p class="summary">'+note(rows[i])+'</p>'
    }
    choose(selected)
  }
  const declines=data.backtest
  picker('record',declines,declines.length-1,
    r=>'<span>'+r.year+'</span>'+spark(r.observed/1e6,-2,3.2,r.observed<0?colour.red:colour.jade)+'<b>'+millions(r.observed)+'</b>',
    r=>r.year+' vs '+(r.year-1)+' · U.S. '+volume(-r.lost)+' m³<br>All other markets '+volume(r.observed)+' m³')
  function bridge(year) {
    document.querySelectorAll('[data-year]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.year===year)))
    const m=market(year), loss=m.us/10
    const options=[['Japan',m.japan],['Mainland China',m.china],['Japan and South Korea',m.japan+m.korea]]
    const cap=1300000
    el('bridge').innerHTML='<p class="summary">A 10% loss amounts to '+comma(loss)+' m³. The red line marks that volume.</p>'+
      options.map(([k,q])=>'<div class="labrow"><span>'+k+' <small>· '+comma(q)+'</small></span><b>+'+(100*loss/q).toFixed(1)+'% needed</b></div><div class="meter" aria-hidden="true"><i style="width:'+100*q/cap+'%"></i><span style="left:'+100*loss/cap+'%"></span></div>').join('')
  }
  document.querySelectorAll('[data-year]').forEach(b=>b.addEventListener('click',()=>bridge(+b.dataset.year)))
  bridge(2024)

  function graph(label,xlo,xhi,ylo,yhi) {
    const x=x=>52+452*(x-xlo)/(xhi-xlo),y=y=>236-207*(y-ylo)/(yhi-ylo)
    const lines=[]
    const line=(a,b,c,d,stroke=colour.grey,dash='')=>lines.push('<path d="M'+a+' '+b+' L'+c+' '+d+'" stroke="'+stroke+'" stroke-dasharray="'+dash+'" fill="none"/>')
    const text=(a,b,str,align='start',fill=colour.ink)=>lines.push('<text x="'+a+'" y="'+b+'" fill="'+fill+'" text-anchor="'+align+'">'+str+'</text>')
    const series=(points,col,dash='')=>lines.push('<polyline fill="none" stroke="'+col+'" stroke-width="3.8" stroke-dasharray="'+dash+'" points="'+points.map(([a,b])=>x(a)+','+y(b)).join(' ')+'"/>')
    const dot=(a,b,c,r=5)=>lines.push('<circle cx="'+x(a)+'" cy="'+y(b)+'" r="'+r+'" stroke="white" stroke-width="2" fill="'+c+'"/>')
    const shade=(a,b)=>lines.push('<rect x="'+x(a)+'" y="29" width="'+(x(b)-x(a))+'" height="207" fill="#e6e8df"/>')
    const svg=()=>'<svg viewBox="0 0 535 286" role="img" aria-label="'+label+'" style="font:17px Arial, sans-serif">'+lines.join('')+'</svg>'
    return {x,y,line,text,series,dot,shade,svg}
  }

  const ids=['loss','cut','demand','supply']
  function equilibrium() {
    const [l,c,e,h]=ids.map(k=>el(k).valueAsNumber)
    ids.forEach((k,i)=>{
      const input=el(k),label=input.value+(i<2?'%':'')
      input.previousElementSibling.querySelector('output').value=label
      input.setAttribute('aria-valuetext',label)
    })
    const {world:Q,us:U,japan:J}=market(2024),R=Q-U-J,L=U*l/100
    const supply=p=>Q*p**h
    const demand=p=>U-L+J*(p*(1-c/100))**(-e)+R*p**(-e)
    const before=p=>U+(J+R)*p**(-e)
    let lo=.001,hi=100
    for(let i=0;i<95;i++){
      const p=(lo+hi)/2
      if (supply(p)>demand(p)) hi=p
      else lo=p
    }
    const p=(lo+hi)/2
    const jp=J*((p*(1-c/100))**(-e)-1),other=R*(p**(-e)-1),total=supply(p)-Q
    const cut=100*(1-(1+L/J)**(-1/e))
    const vals=[['United States',-L],['Japan',jp],['Other buyers',other],['Total exports',total]]
    el('balance').innerHTML='<dl>'+vals.map(([title,val])=>'<div><dt>'+title+' · m³</dt><dd>'+volume(val)+'</dd></div>').join('')+'</dl>'+
      '<p>At the new price, mills receive '+(100*p).toFixed(2)+'% of their original unit price. Total export volume changes by '+pct(100*total/Q)+'.</p>'+
      '<p>'+(l===0?'U.S. orders are unchanged.': 'To restore the original volume with Japan alone, its buyers would need a '+cut.toFixed(1)+'% delivered price cut at the original mill price.')+'</p>'
    const minP=Math.floor(100*(Math.min(1,p)-.045))/100,maxP=Math.ceil(100*(Math.max(1,p)+.045))/100
    const minQ=Math.floor(Math.min(supply(minP),before(maxP),demand(maxP))/Q*20)*5
    const maxQ=Math.ceil(Math.max(supply(maxP),before(minP),demand(minP))/Q*20)*5
    const g=graph('Export supply and demand meet at a price index of '+(p*100).toFixed(2)+' and a volume index of '+(100*supply(p)/Q).toFixed(2),minQ,maxQ,minP,maxP)
    g.text(52,16,'Mill price index')
    for(const v of [minP,1,maxP]){
      g.line(52,g.y(v),504,g.y(v),colour.grey,'3 4')
      g.text(42,g.y(v)+5,Math.round(100*v),'end')
    }
    for(const v of [minQ,100,maxQ]){
      g.line(g.x(v),29,g.x(v),236,'#c8d4cc','3 4')
      g.text(g.x(v),258,v,'middle')
    }
    g.text(278,283,'Export volume index','middle')
    for(const [fn,col,dash] of [[before,colour.ink,'5 5'],[demand,colour.red,''],[supply,colour.jade,'']]){
      g.series(Array.from({length:111},(_,i)=>{const px=minP+(maxP-minP)*i/110;return [100*fn(px)/Q,px]}),col,dash)
    }
    g.dot(100,1,colour.ink,5)
    g.dot(100*supply(p)/Q,p,colour.amber,8)
    el('curves').innerHTML='<div class="legend"><span class="obs">Supply</span><span class="red">New demand</span><span class="sim">Equilibrium</span></div>'+g.svg()
  }
  el('model').addEventListener('input',equilibrium)
  el('model').addEventListener('reset',()=>setTimeout(equilibrium,0))
  equilibrium()
  el('replay').innerHTML=declines.map(r=>'<div class="replayrow"><span>'+r.year+'</span><span class="spark pair" style="--base:37.5%" aria-hidden="true">'+bar(r.model/1e6,-1.95,3.25,colour.amber)+bar(r.observed/1e6,-1.95,3.25,colour.jade)+'</span><b>'+millions(r.model)+' / '+millions(r.observed)+'</b></div>').join('')
  el('records').innerHTML='<table><caption>Volume change in m³</caption><thead><tr><th>Year</th><th>U.S.</th><th>Model, rest</th><th>Actual, rest</th></tr></thead><tbody>'+declines.map(r=>'<tr><th>'+r.year+'</th><td>'+volume(-r.lost)+'</td><td>'+volume(r.model)+'</td><td>'+volume(r.observed)+'</td></tr>').join('')+'</tbody></table>'

  function invert() {
    const input=el('price')
    const a=market(2024),b=market(2025)
    const q=b.world/a.world, d=(b.world-b.us)/(a.world-a.us)
    const p=q+(d**(-1/3)-q)*input.valueAsNumber/100
    const priceLabel=pct(100*(p-1))
    input.previousElementSibling.querySelector('output').value=priceLabel
    input.setAttribute('aria-valuetext',priceLabel+' mill price change')
    const shifts=[['Export supply',q/p],['Demand outside the U.S.',d*p**3]]
    el('implied').innerHTML=shifts.map(([name,m])=>'<div class="labrow"><span>'+name+'</span><b>'+pct(100*(m-1))+'</b></div><div aria-hidden="true" class="meter"><i style="margin-left:auto;background:var(--red);width:'+Math.max(0,100*(1-m)/.4)+'%"></i></div>').join('')
  }
  el('price').addEventListener('input',invert)
  invert()

  function did(){
    const code=el('province').value, name=provinceNames[code]
    const {main,placebo,short,earlier,alternateSheet}=data.tests[code]
    const g=graph('Shipments to the U.S. the change was '+pct(main.ns)+' for Nova Scotia and '+pct(main.comparison)+' for '+name,2010,2019,50,145)
    g.shade(2015.5,2017.5)
    for(const y of [50,75,100,125]){
      g.line(52,g.y(y),504,g.y(y),colour.grey,'4 4')
      g.text(41,g.y(y)+5,y,'end')
    }
    for(const year of [2010,2012,2014,2016,2018,2019])g.text(g.x(year),262,year,'middle')
    g.text(g.x(2016.5),19,'Transition','middle')
    for(const [key,col] of [['NS',colour.jade],[code,colour.ink]]){
      const denom=Math.sqrt(data.annual[2014][key]*data.annual[2015][key])
      const points=Object.entries(data.annual).map(([y,r])=>[+y,100*r[key]/denom])
      g.series(points.slice(0,6),col)
      g.series(points.slice(5,9),col,'4 6')
      g.series(points.slice(8),col)
      for(const [x,y] of points)g.dot(x,y,col,4.6)
    }
    el('relative').innerHTML='<div class="legend"><span class="obs">Nova Scotia</span><span>'+name+'</span></div>'+g.svg()
    el('estimate').innerHTML='<p class="summary">From 2014–15 to 2018–19, the change was '+pct(main.ns)+' for Nova Scotia and '+pct(main.comparison)+' for '+name+'. The relative change was '+pct(main.relative)+'.</p><p class="note">Before the change, a similar comparison for 2012–13 to 2014–15 already gave '+pct(placebo.relative)+'.</p>'
    el('did-detail').innerHTML='<p>Take the geometric mean of annual m³ in each window. Divide Nova Scotia’s growth factor by the comparison province’s and subtract one. Here '+(1+main.ns/100).toFixed(4)+' ÷ '+(1+main.comparison/100).toFixed(4)+' − 1 gives '+pct(main.relative)+'. This is the exponential of the difference in log changes, less one.</p><p>Using 2015 and 2018 alone gives '+pct(short.relative)+'. Using 2013–14 as the baseline and 2018–19 as the later period gives '+pct(earlier.relative)+'. '+(alternateSheet?'Substituting the destination sheet’s 2019 B.C. value gives '+pct(alternateSheet.relative)+'.':'')+'</p>'
  }
  el('province').addEventListener('change',did)
  did()
  const s=data.synthetic
  const runs=[['Equal weights',data.equal],['Synthetic',s.main],['Earlier placebo',s.placebo],...Object.entries(s.leaveOne).map(([k,v])=>['Omit '+k,v,k])]
  picker('sensitivity',runs,1,
    ([name,v])=>'<span>'+name+'</span>'+spark(v,-14,30,v<0?colour.red:colour.jade,true)+'<b>'+pct(v)+'</b>',
    ([name,v,k])=>(k?'Without '+provinceNames[k]:name)+' · '+pct(v)+'. '+(k?'Its original direct weight was '+(100*s.weights[k]).toFixed(1)+'%.':name==='Earlier placebo'?'The model finds a gap before the exclusion.':name==='Synthetic'?'The method selects both province and time weights.':'Each comparison province and each earlier quarter counts equally.'))
})()
