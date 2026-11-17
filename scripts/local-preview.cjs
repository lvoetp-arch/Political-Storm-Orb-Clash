/* Standalone local HTTP preview. Node built-ins only; no install, deploy or external requests. */
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.json':'application/json','.woff2':'font/woff2','.mp3':'audio/mpeg','.wav':'audio/wav'};
function createLocalServer(root){
 root=path.resolve(root);
 return http.createServer(async(req,res)=>{
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return;}
  try{
   const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
   let file=path.resolve(root,'.'+pathname);
   if(file!==root&&!file.startsWith(root+path.sep)){res.writeHead(403);res.end('Forbidden');return;}
   if((await fs.promises.stat(file)).isDirectory())file=path.join(file,'index.html');
   const stat=await fs.promises.stat(file);if(!stat.isFile())throw Error('not file');
   res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Content-Length':stat.size,'Cache-Control':'no-store'});
   if(req.method==='HEAD')res.end();else fs.createReadStream(file).on('error',()=>res.destroy()).pipe(res);
  }catch{res.writeHead(404);res.end('Not found');}
 });
}
if(require.main===module){
 const root=fs.existsSync(path.join(__dirname,'game'))?path.join(__dirname,'game'):path.resolve(__dirname,'../dist');
 const lan=process.argv.includes('--lan'),port=Number(process.env.PORT||4173);
 const server=createLocalServer(root);server.on('error',e=>{console.error(e.code==='EADDRINUSE'?'Port 4173 is occupied. Close the earlier preview window first.':e.message);process.exitCode=1;});
 server.listen(port,lan?'0.0.0.0':'127.0.0.1',()=>{
  console.log('\nPolitical Storm - LOCAL TEST ONLY\nhttp://127.0.0.1:'+port+'/?stage=shen\nKeep this window open. Ctrl+C stops the server.\nNo Netlify deployment. No npm install required.');
  if(lan)for(const rows of Object.values(os.networkInterfaces()))for(const net of rows||[])if(net.family==='IPv4'&&!net.internal)console.log('Phone on the same Wi-Fi: http://'+net.address+':'+port+'/?stage=shen');
 });
}
module.exports={createLocalServer};
