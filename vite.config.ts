import { rm } from 'node:fs/promises';
import { defineConfig } from 'vite';
import { execFileSync } from 'node:child_process';
import { applySocialMeta, resolveSocialOrigin } from './scripts/social-meta.ts';
let revision='unknown';
try { revision=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(); } catch { /* Source ZIP builds may not have .git. */ }
const builtAt=new Date().toISOString();
export default defineConfig({
  server:{host:true,port:5173},
  preview:{host:true,port:4173},
  define:{'import.meta.env.VITE_BUILD_REVISION':JSON.stringify(revision.slice(0,7))},
  build:{target:'es2022'},
  plugins:[{
    name:'verifiable-build-info',
    transformIndexHtml(){return [{tag:'meta',attrs:{name:'app-revision',content:revision},injectTo:'head'}];},
    generateBundle(_options,bundle){
      this.emitFile({type:'asset',fileName:'build-info.json',source:JSON.stringify({revision,builtAt,audioSettings:true,files:Object.keys(bundle).filter(name=>name.endsWith('.js'))},null,2)+'\n'});
    },
  },{
    name:'social-meta',
    transformIndexHtml(html){return applySocialMeta(html,resolveSocialOrigin());},
  },{
    name:'omit-master-previews',
    apply:'build',
    async closeBundle(){
      await rm('dist/draft',{recursive:true,force:true});
      await rm('dist/showcase',{recursive:true,force:true});
    },
  }],
});
