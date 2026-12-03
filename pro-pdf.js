/* Export A4 hors ligne. Une page par élève, sans dépendance à window.print. */
(() => {
  'use strict';
  const W=595,H=842;
  const ink='#14294e', muted='#465a70', line='#dbe4ef', pale='#eef4fb';
  const clean=s=>String(s??'').replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g,'').trim();
  function chunks(ctx, text, width) {
    const out=[];
    for(const paragraph of (clean(text)||'—').split('\n')) {
      if(!paragraph.trim()){out.push('');continue;}
      let row='';
      for(const token of paragraph.trim().split(/\s+/)) {
        const joined=row?row+' '+token:token;
        if(ctx.measureText(joined).width<=width){row=joined;continue;}
        if(row) out.push(row);
        row='';
        for(const letter of Array.from(token)){
          if(row && ctx.measureText(row+letter).width>width){out.push(row);row='';}
          row+=letter;
        }
      }
      out.push(row);
    }
    return out;
  }
  function page(report, pupil, pageIndex) {
    const canvas=document.createElement('canvas');
    const scale=2;
    canvas.width=W*scale; canvas.height=H*scale;
    const c=canvas.getContext('2d',{alpha:false});
    if(!c)throw new Error('Dessin PDF indisponible');
    c.scale(scale,scale);c.textBaseline='top';
    const font=(size,bold=false)=>{c.font=(bold?'bold ':'')+size+'px Arial, sans-serif';};
    const box=(x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(x,y,w,h);};
    const text=(s,x,y,options={})=>{
      const {size=12,bold=false,color=ink,max,align='left'}=options;
      font(size,bold);c.fillStyle=color;c.textAlign=align;
      if(max)c.fillText(clean(s),x,y,max);else c.fillText(clean(s),x,y);
    };
    box(0,0,W,H,'white');box(32,32,531,108,ink);
    text('EPS  /  2DE PRO',49,47,{size:11,bold:true,color:'#f6cb59'});
    text('Compte rendu de la séance',49,66,{size:24,bold:true,color:'white'});
    text(report.lesson,545,48,{size:17,bold:true,align:'right',color:'white'});
    text(pupil.name,49,102,{size:20,bold:true,color:'white',max:308});
    text('Avec '+report.pupils[1-pageIndex].name,545,107,{size:11,align:'right',color:'white',max:164});
    text('Mobile : '+report.mobile,32,153,{size:12,bold:true,max:531});
    let y=183;
    text('Exercices choisis et séries',32,y,{size:16,bold:true});y+=26;
    box(32,y,531,24,pale);
    text('Atelier / exercice',42,y+6,{size:10,bold:true});
    const cols=[337,400,463,526];
    cols.forEach((x,i)=>text('Série '+(i+1),x,y+6,{size:10,bold:true,align:'center'}));y+=24;
    for(const entry of pupil.entries){
      const h=35;
      box(32,y+h-1,531,1,line);
      text(entry.group,42,y+4,{size:11,bold:true,max:256});
      text(entry.exercise,42,y+18,{size:10,color:muted,max:256});
      entry.rows.forEach((value,i)=>text(value,cols[i],y+12,{size:10,align:'center',max:57}));
      y+=h;
    }
    y+=18;
    const notes=[['Conseil du coach',pupil.coach],['Ce que je garde ou j’ajuste',pupil.bilan]];
    let size=12, lines, step;
    do{
      step=size+4; font(size);
      lines=notes.map(([,v])=>chunks(c,v,511));
      if(y+lines.reduce((n,list)=>n+28+list.length*step,0)<789)break;
      if(size<=8){lines=notes.map(([,v])=>chunks(c,clean(v).replace(/\s+/g,' '),511));break;}
      size-=1;
    }while(true);
    notes.forEach(([label],i)=>{
      text(label,32,y,{size:12,bold:true});y+=17;
      for(const one of lines[i]){text(one,34,y,{size,max:526});y+=step;}
      y+=11;
    });
    box(32,798,531,1,line);
    text('Musculation EPS  ·  '+report.lesson,32,809,{size:10,color:muted});
    text((pageIndex+1)+' / '+report.pupils.length,563,809,{size:10,color:muted,align:'right'});
    const encoded=canvas.toDataURL('image/jpeg',.91).split(',')[1];
    if(!encoded)throw new Error('Image de la page indisponible');
    const decoded=atob(encoded), bytes=new Uint8Array(decoded.length);
    for(let i=0;i<decoded.length;i++)bytes[i]=decoded.charCodeAt(i);
    return {bytes,width:canvas.width,height:canvas.height};
  }
  function pdf(images){
    const encoder=new TextEncoder(), out=[], offsets=[0];let cursor=0;
    const put=s=>{const bytes=typeof s==='string'?encoder.encode(s):s;out.push(bytes);cursor+=bytes.length;};
    const obj=(n,body,bin)=>{offsets[n]=cursor;put(n+' 0 obj\n'+body);if(bin){put('\nstream\n');put(bin);put('\nendstream');}put('\nendobj\n');};
    put('%PDF-1.4\n');put(Uint8Array.from([37,226,227,207,211,10]));
    obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
    const refs=images.map((_,i)=>3+3*i);
    obj(2,'<< /Type /Pages /Count '+images.length+' /Kids ['+refs.map(n=>n+' 0 R').join(' ')+'] >>');
    images.forEach(({bytes,width,height},i)=>{
      const n=refs[i];
      obj(n,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+W+' '+H+'] /Resources << /XObject << /Im '+(n+1)+' 0 R >> >> /Contents '+(n+2)+' 0 R >>');
      obj(n+1,'<< /Type /XObject /Subtype /Image /Width '+width+' /Height '+height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+bytes.length+' >>',bytes);
      const content=encoder.encode('q\n'+W+' 0 0 '+H+' 0 0 cm\n/Im Do\nQ');
      obj(n+2,'<< /Length '+content.length+' >>',content);
    });
    const start=cursor;
    put('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
    for(let i=1;i<offsets.length;i++)put(String(offsets[i]).padStart(10,'0')+' 00000 n \n');
    put('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n');
    return new Blob(out,{type:'application/pdf'});
  }
  window.SLSBProPDF={build:report=>pdf(report.pupils.map((p,i)=>page(report,p,i)))};
})();
