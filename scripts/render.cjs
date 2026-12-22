'use strict';
const fs=require('node:fs'), path=require('node:path'), katex=require('./katex.js');
const [input,out]=process.argv.slice(2);
if(!input||!out) throw Error('node render.cjs body.json output-stem');
const read=f=>fs.readFileSync(f,'utf8');
const asset=name=>read(path.join(__dirname,'../assets',name+'.html'));
const blocks=JSON.parse(read(input));
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const md=[asset('header')],web=[md[0]],refs=[],cited=new Set();
function push(m,h=m){md.push(m);web.push(h)}
function math(tex,displayMode=false){
 return katex.renderToString(tex,{displayMode,throwOnError:true,trust:false,output:'mathml',maxExpand:500,maxSize:10}).replace(/<annotation[^>]*>[\s\S]*?<\/annotation>/g,'')
}
const common='line-height:1.75;letter-spacing:1.5px;text-indent:0;box-sizing:border-box;';
function style(kind){
 const size={p:14,h:16,note:12,ref:12}[kind];
 return common+'font-size:'+size+'px;margin:0 0 '+size+'px;padding:0 10px;'+(kind==='h'?'font-weight:bold;color:#3c36d4;text-align:left;border:none;':
 'color:'+(kind==='p'?'#3e3e3e':'#637685')+';text-align:justify !important;text-align-last:left !important;text-justify:auto;overflow-wrap:anywhere;')
}
function link(url){
 if(new URL(url).protocol!=='https:')throw Error('文献链接需要 HTTPS');
 return '<br><a style="color:#3c36d4;font-size:12px;overflow-wrap:anywhere;" href="'+esc(url)+'">'+esc(url)+'</a>'
}
function addParagraph(kind,text,extra=''){
 if(!text.trim()||/[\r\n]/.test(text))throw Error('每个自然段写在一个块内');
 const tag=kind==='h'?'h2':'p',css=style(kind);
 let m='',h='',inline=false;
 for(const seg of text.split(/(\$[^$]+\$|\[@\d+\])/g)){
  if(seg.startsWith('[@')&&/^\[@\d+\]$/.test(seg)){
   const id=Number(seg.slice(2,-1));cited.add(id);
   const eq='{}^{['+id+']}';m+='$'+eq+'$';h+=math(eq);inline=true;
  }else if(seg.length>2&&seg.startsWith('$')&&seg.endsWith('$')){
   const eq=seg.slice(1,-1).trim();m+='$'+eq+'$';h+=math(eq);inline=true;
  }else{
   if(seg.includes('$'))throw Error('请检查公式定界符 '+seg);
   h+=esc(seg);m+=esc(seg);
  }
 }
 const wrap=(t,content,more='')=>'<'+t+' style="'+more+css+'">'+content+extra+'</'+t+'>';
 push(inline?wrap('span',m,'display:block;'):wrap(tag,m),wrap(tag,h))
}
function addImage(file,alt){
 const buf=fs.readFileSync(path.resolve(path.dirname(input),file));
 const sig=buf.subarray(0,8).toString('hex');
 const type=sig.startsWith('89504e470d0a1a0a')?'png':sig.startsWith('ffd8ff')?'jpeg':/^47494638(37|39)61/.test(sig)?'gif':null;
 if(!type)throw Error('请提供原始 PNG、JPEG 或 GIF 文件 '+file);
 push('<section style="margin:0 0 12px;padding:0 10px;box-sizing:border-box;line-height:0;"><img style="display:block;width:100%;height:auto;margin:0;" src="data:image/'+type+';base64,'+buf.toString('base64')+'" alt="'+esc(alt)+'" /></section>')
}
if(!Array.isArray(blocks)||!blocks.length)throw Error('正文为空');
for(let b of blocks){
 if(typeof b==='string')b={p:b};
 const keys=['p','h','note','image','math','ref'].filter(k=>Object.hasOwn(b,k));
 if(keys.length!==1)throw Error('每块只提供一种内容');
 const kind=keys[0],v=b[kind];
 if(typeof v!=='string'||!v.trim())throw Error('内容缺失');
 if(kind==='image')addImage(v,b.alt||'');
 else if(kind==='math')push('$$\n'+v+'\n$$','<section style="margin:0 10px 14px;text-align:center;font-size:18px;letter-spacing:0;overflow-x:auto;">'+math(v,true)+'</section>');
 else if(kind==='ref')refs.push(b);
 else addParagraph(kind,v)
}
for(const id of cited)if(id<1||id>refs.length)throw Error('缺少参考文献 '+id);
if(refs.length)addParagraph('h','References');
refs.forEach((r,i)=>addParagraph('ref','['+(i+1)+'] '+r.ref,r.url?link(r.url):''));
push(asset('footer'));
const a=md.join('\n\n')+'\n',b='<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(path.basename(out))+'</title><style>body{margin:0 auto;max-width:680px;padding:20px 0 40px;font:14px/1.75 -apple-system,"PingFang SC",sans-serif;letter-spacing:1.5px;color:#3e3e3e}math{letter-spacing:0;font-size:1.08em}math[display="block"]{margin:0 auto}</style><article>'+web.join('')+'</article></html>';
const images=a.match(/<img [^>]+>/g)||[];
if(images.length!==4+blocks.filter(x=>typeof x==='object'&&x.image).length||images.some(x=>!x.includes('src="data:image/')))throw Error('图像数量或内嵌格式异常');
for(const ext of ['.md','.html'])if(fs.existsSync(out+ext))throw Error('已有同名版本，请换输出名 '+out+ext);
fs.mkdirSync(path.dirname(out),{recursive:true});
fs.writeFileSync(out+'.md',a,{flag:'wx'});fs.writeFileSync(out+'.html',b,{flag:'wx'});
console.log(out,images.length+' 张内嵌图，'+refs.length+' 条文献');
