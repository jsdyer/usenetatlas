// Each edge toggles presence, starting with the first included snapshot.
export function present(edges,i) {
 let active=false
 for(const t of edges){if(t>i)break;active=!active}
 return active
}
export function status(edges,a,b){
 const x=present(edges,a),y=present(edges,b)
 return x?(y?'both':'onlyA'):(y?'onlyB':'neither')
}
export function counts(rows,length){
 const values=Array(length).fill(0)
 for(const [,edges] of rows)edges.forEach((at,i)=>values[at]+=i%2?-1:1)
 for(let i=1;i<length;i++)values[i]+=values[i-1]
 return values
}
export const search=(rows,q)=>rows.filter(([name])=>name.toLowerCase().includes(q.toLowerCase().trim()))
export const month=d=>Number(d.slice(0,4))*12+Number(d.slice(4,6))
export const iso=d=>d.slice(0,4)+'-'+d.slice(4,6)+'-'+d.slice(6)
export function runs(edges,dates){
 const result=[]
 for(let i=0;i<dates.length;i++){
  if(!present(edges,i))continue
  const last=result.at(-1)
  if(last&&last[1]===i-1&&month(dates[i])-month(dates[i-1])<=1)last[1]=i
  else result.push([i,i])
 }
 return result
}

// Integer comparison avoids rounding just below the two-thirds threshold.
export function tally(yes,no){
 const needed=Math.max(2*no,no+100)
 return {won:yes>=needed,extra:Math.max(0,needed-yes),margin:yes-no,share:100*yes/(yes+no)}
}
