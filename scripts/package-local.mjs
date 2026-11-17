import {cp,mkdir,readFile,writeFile,rm} from 'node:fs/promises';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const label=process.argv[2]||'shen-two-phase-20261117';
if(!/^[a-z0-9-]+$/.test(label))throw Error('Invalid package label');
const out=path.resolve('../downloads'),folder=path.join(out,`PoliticalStorm-${label}`);await mkdir(out,{recursive:true});await rm(folder,{recursive:true,force:true});await mkdir(folder);
await cp('dist',path.join(folder,'game'),{recursive:true,filter:source=>!source.split(path.sep).includes('showcase')});
await cp('scripts/local-preview.cjs',path.join(folder,'local-preview.cjs'));await cp('scripts/local-package',folder,{recursive:true});
for(const name of ['START_LOCAL.cmd','START_PHONE_WIFI.cmd']){const file=path.join(folder,name);await writeFile(file,(await readFile(file,'utf8')).replace(/\r?\n/g,'\r\n'));}
const revision=spawnSync('git',['rev-parse','--short','HEAD'],{encoding:'utf8'}).stdout.trim();
await writeFile(path.join(folder,'LOCAL_BUILD.json'),JSON.stringify({label,sourceCommit:revision,sourceHasUncommittedChanges:spawnSync('git',['status','--porcelain'],{encoding:'utf8'}).stdout.trim()!=='',delivery:'local-download-only',deployNetlify:false},null,2)+'\n');
const result=spawnSync('python3',['-c',`import sys,zipfile,pathlib\np=pathlib.Path(sys.argv[1]); target=p.with_suffix('.zip')\nwith zipfile.ZipFile(target,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:\n for f in sorted(p.rglob('*')):\n  if f.is_file(): z.write(f,str(f.relative_to(p.parent)))\n`,folder],{encoding:'utf8'});if(result.status!==0)throw Error(result.stderr);
const zip=folder+'.zip',bytes=await readFile(zip),digest=createHash('sha256').update(bytes).digest('hex');await writeFile(zip+'.sha256',digest+'  '+path.basename(zip)+'\n');console.log(JSON.stringify({zip,bytes:bytes.length,sha256:digest,folder},null,2));
