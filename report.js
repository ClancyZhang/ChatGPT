// Standalone PDF download. Use browser glyph shaping on a reusable A4
// canvas, avoiding any external font or service. Print offers selectable text.
const AtlasPDF=(()=>{
  function assemble(pages,w,h){
    const parts=[],offsets=[0];let size=0;
    const write=x=>{parts.push(x);size+=typeof x==='string'?x.length:x.size};
    function object(id,body,stream){
      offsets[id]=size;write(id+' 0 obj\n'+body);
      if(stream){write('\nstream\n');write(stream);write('\nendstream')}
      write('\nendobj\n');
    }
    write('%PDF-1.4\n');
    object(1,'<< /Type /Catalog /Pages 2 0 R >>');
    object(2,'<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>');
    pages.forEach((image,i)=>{
      const id=3+i*3,draw='q 595 0 0 842 0 0 cm /Im Do Q';
      object(id,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im '+(id+2)+' 0 R >> >> /Contents '+(id+1)+' 0 R >>');
      object(id+1,'<< /Length '+draw.length+' >>',draw);
      object(id+2,'<< /Type /XObject /Subtype /Image /Width '+w+' /Height '+h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+image.size+' >>',image);
    });
    const start=size;
    write('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
    for(const n of offsets.slice(1))write(String(n).padStart(10,'0')+' 00000 n \n');
    write('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n');
    return new Blob(parts,{type:'application/pdf'});
  }
  async function render(el){
    const canvas=document.createElement('canvas'),w=canvas.width=1240,h=canvas.height=1754;
    const c=canvas.getContext('2d'),pages=[],pad=90,width=w-2*pad;
    let y=0;
    const font=(size,strong=false)=>{c.font=(strong?'600 ':'400 ')+size+'px system-ui, sans-serif'};
    function start(){
      c.fillStyle='#fffefa';c.fillRect(0,0,w,h);
      c.fillStyle='#396761';font(23,true);c.fillText('星野    /    STAR ATLAS',pad,78);
      c.fillStyle='#bc985d';c.fillRect(pad,102,width,3);y=145;
    }
    async function finish(){
      c.fillStyle='#56716d';font(21);c.fillText('STAR ATLAS     /     '+String(pages.length+1).padStart(2,'0'),pad,h-62);
      const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.94));
      if(!blob)throw Error('PDF page');
      pages.push(blob);
    }
    async function space(d){if(y+d>h-112){await finish();start()}}
    async function paragraph(str,size=26,bold=false){
      str=str.trim();if(!str)return;
      const lines=[];font(size,bold);
      for(const part of str.split(/\n+/)){
        let line='';
        for(const word of part.match(/[a-zA-Z0-9.,/'-]+|./gu)||[]){
          if(c.measureText(line+word).width<=width){line+=word;continue}
          if(line.trim())lines.push(line.trim());
          line=word.trim();
          if(c.measureText(line).width>width){
            let t='';for(const ch of line){if(c.measureText(t+ch).width>width){lines.push(t);t=''}t+=ch}line=t;
          }
        }
        if(line.trim())lines.push(line.trim());
      }
      await space(bold?115:Math.min(lines.length,2)*40);
      if(bold)y+=13;
      for(const line of lines){
        await space(size+15);font(size,bold);c.fillStyle=bold?'#155750':'#233649';
        c.fillText(line,pad,y+size);y+=size+13;
      }
      y+=10;
    }
    async function image(node){
      const img=node.querySelector('img');
      const k=Math.min(width/img.naturalWidth,990/img.naturalHeight);
      const iw=img.naturalWidth*k,ih=img.naturalHeight*k,left=(w-iw)/2;
      await space(ih+26);c.drawImage(img,left,y,iw,ih);
      for(const pin of node.querySelectorAll('span')){
        const px=left+iw*parseFloat(pin.style.left)/100,py=y+ih*parseFloat(pin.style.top)/100;
        c.fillStyle='#154643';c.beginPath();c.arc(px,py,19,0,2*Math.PI);c.fill();
        font(19,true);c.fillStyle='white';c.textAlign='center';c.fillText(pin.textContent.split(' ')[0],px,py+7);c.textAlign='left';
      }
      y+=ih+22;
    }
    start();
    for(const section of el.children){
      if(section.classList.contains('printHead')){
        c.fillStyle='#12534c';c.fillRect(90,280,12,255);y=580;
        await paragraph(section.querySelector('h1').innerText,54,true);
        for(const p of section.querySelectorAll('p'))await paragraph(p.innerText,31);
        c.fillStyle='#bc985d';c.fillRect(90,1400,width,3);
        await finish();start();continue;
      }
      if(section.tagName==='H1'){await paragraph(section.innerText,47,true);continue}
      if(section.tagName!=='ARTICLE'){await paragraph(section.innerText);continue}
      for(const node of section.children){
        if(node.classList.contains('planGuide')||node.classList.contains('graphics'))await image(node);
        else if(node.classList.contains('palaces')||node.classList.contains('nineStars')){
          const zi=node.classList.contains('palaces'),cols=zi?4:3,step=width/cols,dy=202;
          const items=[...node.children],centre=zi?items.shift():null;
          await space(dy*cols+25);
          if(centre)await paragraph(centre.innerText.replace(/\n/g,' · '));
          await space(dy*cols+25);
          items.forEach((b,i)=>{
            const k=zi?[0,1,2,3,4,7,8,11,12,13,14,15][i]:i;
            const x=pad+k%cols*step,top=y+Math.floor(k/cols)*dy;
            c.fillStyle='#e6f0ec';c.fillRect(x,top,step-4,dy-4);
            c.fillStyle='#16514e';font(23);
            const lines=Array.from(b.children).map(t=>t.innerText).filter(Boolean);
            (lines.length?lines:b.innerText.split('\n')).slice(0,6).forEach((t,j)=>c.fillText(t,x+12,top+34+j*29,step-25));
          });
          y+=dy*cols+15;
        }
        else if(node.tagName==='H2')await paragraph(node.innerText,33,true);
        else if(node.classList.contains('hRow')||node.classList.contains('bar'))
          await paragraph(Array.from(node.children).map(v=>v.innerText).join('   ')+(node.classList.contains('bar')?node.lastChild.textContent:''));
        else await paragraph(node.innerText);
      }
      y+=15;
    }
    await finish();canvas.width=1;
    return assemble(pages,w,h);
  }
  async function download(el){
    const pdf=await render(el),link=document.createElement('a');
    const url=URL.createObjectURL(pdf);
    link.href=url;link.download='StarAtlas-'+new Date().toISOString().slice(0,10)+'.pdf';
    document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
  }
  return {download,assemble};
})();
