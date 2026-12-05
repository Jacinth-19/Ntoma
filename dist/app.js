var Ne=new Set,c={page:"home",history:[],session:null,profile:null,cloudStatus:"signed-out",cloudError:"",catalogue:[],catalogueStatus:"idle",catalogueError:"",catalogueSource:"static",feedFilter:{occasion:"All",garment:"All",q:""},likeBusy:new Set,design:null,designs:[],designsStatus:"idle",saveInProgress:!1,match:null,toast:null,busy:null,sheet:null};function l(e){let t=!1;for(let[a,n]of Object.entries(e))c[a]!==n&&(c[a]=n,t=!0);t&&Me()}function Je(e){return Ne.add(e),()=>Ne.delete(e)}var Le=!1;function Me(){Le||(Le=!0,queueMicrotask(()=>{Le=!1;for(let e of Ne)try{e(c)}catch(t){console.error("render subscriber failed",t)}}))}var ze=null;function v(e,t="info",a=4200){c.toast={message:String(e),tone:t,id:Date.now()},Me(),clearTimeout(ze),ze=setTimeout(()=>{c.toast=null,Me()},a)}var Ua={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};function i(e){return String(e??"").replace(/[&<>"']/g,t=>Ua[t])}function Xe(e){let t=String(e||"");return/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(t)||/^blob:/.test(t)||/^https:\/\//.test(t)?t:""}var et={kaba:"M65 30 L48 38 L38 63 L52 68 L57 54 L57 92 L93 92 L93 54 L98 68 L112 63 L102 38 L85 30 Q75 42 65 30 M60 96 L90 96 L98 165 L52 165 Z",dress:"M65 30 L48 38 L38 63 L52 68 L57 54 L55 165 L95 165 L93 54 L98 68 L112 63 L102 38 L85 30 Q75 42 65 30 Z",flare:"M65 30 L48 38 L38 63 L52 68 L57 54 L58 90 L37 165 L113 165 L92 90 L93 54 L98 68 L112 63 L102 38 L85 30 Q75 42 65 30 Z",shirt:"M65 30 L48 38 L38 63 L52 68 L57 54 L57 112 L93 112 L93 54 L98 68 L112 63 L102 38 L85 30 Q75 42 65 30 Z",pants:"M56 31 L94 31 L100 165 L80 165 L75 76 L70 165 L50 165 Z",set:"M65 25 L48 33 L38 58 L52 63 L57 49 L57 75 L93 75 L93 49 L98 63 L112 58 L102 33 L85 25 Q75 37 65 25 M56 82 L94 82 L100 165 L80 165 L75 110 L70 165 L50 165 Z",kaftan:"M65 28 L46 36 L34 62 L49 68 L56 52 L52 165 L98 165 L94 52 L101 68 L116 62 L104 36 L85 28 Q75 40 65 28 Z"},tt={clay:["#ead7c0","#a66d46","#f4d8a4"],sage:["#e3e9dc","#5f7351","#efe4c8"],sand:["#eadfcb","#9b7b4a","#f6e8c8"],indigo:["#dde4e6","#26415a","#e9c98f"],kenteGold:["#efe3c4","#b8860b","#1f5c3a"],slate:["#deded0","#4b5b52","#e8d7a8"]},Q=[{id:"kaba-slit",name:"Kaba and slit",blurb:"A timeless Ghanaian classic: fitted blouse with a long wrap skirt.",shape:"kaba",accent:"clay",tags:["Traditional","Bridal","Church","Occasion"],search:"kaba slit blouse skirt ankara traditional"},{id:"straight-dress",name:"Straight dress",blurb:"Simple and elegant, easy to dress up or down.",shape:"dress",accent:"sage",tags:["Everyday","Church","Work"],search:"straight shift sheath office"},{id:"flared-dress",name:"Flared dress",blurb:"A little extra movement in the skirt.",shape:"flare",accent:"sand",tags:["Everyday","Church","Occasion"],search:"flare a line swing"},{id:"classic-shirt",name:"Classic shirt",blurb:"A versatile favourite in your own fabric.",shape:"shirt",accent:"slate",tags:["Work","Everyday"],search:"shirt blouse top button up"},{id:"tailored-trousers",name:"Tailored trousers",blurb:"A polished everyday look.",shape:"pants",accent:"indigo",tags:["Work","Everyday"],search:"trousers pants palazzo wide leg"},{id:"two-piece",name:"Two-piece set",blurb:"Coordinated top and bottom, made to stand out.",shape:"set",accent:"kenteGold",tags:["Occasion","Church","Work"],search:"two piece co ord set matching"},{id:"kaftan",name:"Kaftan",blurb:"Flowing and relaxed, beautiful in soft fabric.",shape:"kaftan",accent:"sand",tags:["Everyday","Occasion"],search:"kaftan boubou bubu flowing loose"},{id:"smock-inspired",name:"Smock-inspired look",blurb:"Inspired by northern Ghanaian hand-woven cloth and smock silhouettes.",shape:"shirt",accent:"sage",tags:["Everyday","Work","Occasion"],search:"smock fugu batakari northern weaving"},{id:"evening-gown",name:"Evening gown",blurb:"A dramatic floor-length silhouette for special nights.",shape:"flare",accent:"indigo",tags:["Bridal","Occasion"],search:"gown evening formal red carpet"},{id:"matching-set",name:"Matching set",blurb:"Top and bottom cut from the same cloth, worn as a set.",shape:"set",accent:"clay",tags:["Everyday","Occasion"],search:"matching set two piece"},{id:"agbada-inspired",name:"Agbada-inspired outfit",blurb:"A flowing, layered formal look.",shape:"kaftan",accent:"kenteGold",tags:["Bridal","Occasion"],search:"agbada boubou layered grand"},{id:"wrap-skirt-set",name:"Wrap skirt set",blurb:"A coordinated blouse and wrap skirt.",shape:"set",accent:"slate",tags:["Church","Occasion","Everyday"],search:"wrap skirt blouse ankara"},{id:"a-line-gown",name:"A-line gown",blurb:"A gently flared silhouette for celebrations.",shape:"flare",accent:"sage",tags:["Bridal","Occasion","Church"],search:"a line gown celebration"},{id:"long-shirt",name:"Traditional long shirt",blurb:"A long relaxed shirt inspired by local tailoring.",shape:"shirt",accent:"clay",tags:["Work","Everyday"],search:"long shirt tunic dashiki"}];var at=["Short sleeves","Long sleeves","Sleeveless","Puff sleeves","Bell sleeves","Cap sleeves","Off-shoulder"],nt=["Round neck","V-neck","Collared","Sweetheart","Square","High neck","One-shoulder"],ot=["Mini","Knee-length","Midi","Floor-length"],me=["Fitted","Loose","A-line","Mermaid","Flared"],st=["Classic top","Kaba","Blouse","Peplum top","Shirt"],it=["Straight skirt","Flared skirt","Slit skirt","Trousers","Wide-leg trousers"],rt=["Pockets","Buttons","Zip","Belt","Pleats","Slit","Embroidery","Frills"];var be=["Front","Side","Back","Detail","Mannequin"];function I(e){return Q.find(t=>t.id===e)||Q[0]}var ge=new Map,Ga=256;function B(e,{accent:t,fabricColors:a}={}){let n=typeof e=="string"?I(e):e,o=tt[n.accent]||tt.clay,s=a?.[0]||o[0],r=a?.[1]||o[1],u=a?.[2]||o[2],d=`${n.id}|${s}|${r}|${u}`,f=ge.get(d);if(f)return f;let g=`pat-${n.id}`,m=et[n.shape]||et.dress,$=`<svg viewBox="0 0 150 190" role="img" aria-label="Illustration of a ${n.name}"><defs>
    <pattern id="${g}" width="12" height="12" patternUnits="userSpaceOnUse">
      <rect width="12" height="12" fill="${r}"/>
      <path d="M0 6L6 0L12 6L6 12Z" fill="none" stroke="${u}" stroke-width="1"/>
      <circle cx="6" cy="6" r="1.4" fill="${u}"/>
    </pattern></defs>
    <rect width="150" height="190" fill="${s}"/>
    <path d="${m}" fill="url(#${g})" stroke="${r}" stroke-width="1.5"/>
  </svg>`;return ge.size>=Ga&&ge.clear(),ge.set(d,$),$}var te=[{key:"fabric2",useKey:"fabricUse",label:"Second fabric",help:"Add lace, plain fabric, or a contrasting print."},{key:"fabric3",useKey:"fabricUse3",label:"Third fabric",help:"Choose another fabric and where it goes."},{key:"fabric4",useKey:"fabricUse4",label:"Fourth fabric",help:"Add a final contrasting fabric or trim."}],ae=["fabric","fabric2","fabric3","fabric4","inspiration","garment","photo","generated"];function F(e={}){return{id:null,createdAt:null,styleId:"kaba-slit",sleeve:"Short sleeves",neck:"Round neck",length:"Midi",silhouette:me[0],top:"Classic top",bottom:"Straight skirt",details:[],description:"",view:be[0],fit:"Regular",fabric:null,fabric2:null,fabric3:null,fabric4:null,fabricUse:"Top",fabricUse3:"Skirt or trousers",fabricUse4:"Sleeves",fabricAnalysis:"",inspiration:null,garment:null,generated:null,generatedAt:null,characterMode:"character",characterId:null,characterConsent:!1,photo:null,photoConsent:!1,photoConsentVersion:null,photoConsentAt:null,tryOnMode:"Fabric to design",garmentCategory:"Dress / one-piece",generationStatus:"idle",generationError:"",measurements:{},notes:"",favourite:!1,assetPaths:null,...e}}function ct(e){return JSON.parse(JSON.stringify(e))}var Oe=["styleId","sleeve","neck","length","silhouette","top","bottom","details","description","view","fit","fabricUse","fabricUse3","fabricUse4","fabricAnalysis","characterMode","characterId","tryOnMode","garmentCategory","measurements","notes","favourite","generatedAt","createdAt"];function _e(e,t=I){let a=t(e.styleId),n=te.filter(o=>e[o.key]).map(o=>`${o.label}: ${e[o.useKey]}`);return[`Style: ${a.name}`,`Sleeves: ${e.sleeve}; Neckline: ${e.neck}; Length: ${e.length}`,`Silhouette: ${e.silhouette}; Top: ${e.top}; Bottom: ${e.bottom}`,`Details: ${(e.details||[]).join(", ")||"None"}`,`Additional fabrics: ${n.join("; ")||"None"}`,`Idea: ${e.description||"None"}`,`Fit preference: ${e.fit||"Regular"}`,`Measurements (cm): ${Object.entries(e.measurements||{}).map(([o,s])=>`${o}: ${s}`).join(", ")||"Not supplied"}`,`Notes: ${e.notes||"None"}`,"AI preview is design inspiration. A tailor must verify fit and construction before cutting."]}var O="AI-generated fashion inspiration \u2014 not a guarantee of actual fit, tailoring accuracy, fabric behavior, or final garment appearance.";var lt="AI can describe visible colours, pattern and photo quality. It cannot reliably determine fibre, stretch, drape, fabric quantity or fit from a photo. Check these with a tailor.",dt="Print matching compares photographed fabric. Only looks marked \u201CVerified exact print match\u201D have confirmed cloth identity. Everything else is a visual lead.",ut="I have permission to use this photo. I agree to send it to Cloudflare Workers AI to generate this preview. I understand the result is inspiration, not a fit guarantee.",pt="Use a fictional Ntoma character for this preview (no personal photo is sent).";var ht={home:"Ntoma",discover:"Discover \xB7 Ntoma",style:"Choose a style \xB7 Ntoma",fabric:"Your fabric \xB7 Ntoma",character:"Your model \xB7 Ntoma",create:"Your look \xB7 Ntoma",saved:"Saved \xB7 Ntoma",account:"Account \xB7 Ntoma"};async function Ya(e){let t=new Uint8Array(await e.slice(0,12).arrayBuffer());return t.length>=3&&t[0]===255&&t[1]===216&&t[2]===255?"image/jpeg":t.length>=8&&t[0]===137&&t[1]===80&&t[2]===78&&t[3]===71?"image/png":t.length>=12&&String.fromCharCode(t[0],t[1],t[2],t[3])==="RIFF"&&String.fromCharCode(t[8],t[9],t[10],t[11])==="WEBP"?"image/webp":null}async function ft(e){if(!e)return{ok:!1,reason:"No file was chosen."};if(e.size>12582912)return{ok:!1,reason:"That photo is larger than 12 MB. Choose a smaller one."};let t=await Ya(e);return t?{ok:!0,type:t}:{ok:!1,reason:"That does not look like a JPG, PNG or WebP photo."}}function Pe(e){return new Promise((t,a)=>{let n=new Image;n.crossOrigin="anonymous",n.onload=()=>t(n),n.onerror=()=>a(new Error("Could not read that photo. Try another file.")),n.src=e})}async function gt(e){return new Promise((t,a)=>{let n=new FileReader;n.onload=()=>t(String(n.result)),n.onerror=()=>a(new Error("Could not read that file.")),n.readAsDataURL(e)})}async function Z(e,{maxSide:t=1200,quality:a=.82,background:n="#ffffff"}={}){let o=await Pe(e),s=Math.min(1,t/Math.max(o.width||1,o.height||1)),r=Math.max(1,Math.round((o.width||1)*s)),u=Math.max(1,Math.round((o.height||1)*s)),d=document.createElement("canvas");d.width=r,d.height=u;let f=d.getContext("2d");return f.fillStyle=n,f.fillRect(0,0,r,u),f.drawImage(o,0,0,r,u),d.toDataURL("image/jpeg",a)}async function mt(e,t=4){let a=await Pe(e),n=48,o=document.createElement("canvas");o.width=n,o.height=n;let s=o.getContext("2d",{willReadFrequently:!0});s.drawImage(a,0,0,n,n);let{data:r}=s.getImageData(0,0,n,n),u=new Map;for(let d=0;d<r.length;d+=4){let f=r[d],g=r[d+1],m=r[d+2];if(r[d+3]<128)continue;let S=`${f>>5}-${g>>5}-${m>>5}`,w=u.get(S)||{r:0,g:0,b:0,n:0};w.r+=f,w.g+=g,w.b+=m,w.n+=1,u.set(S,w)}return[...u.values()].sort((d,f)=>f.n-d.n).slice(0,t).map(d=>{let f=Math.round(d.r/d.n),g=Math.round(d.g/d.n),m=Math.round(d.b/d.n);return{r:f,g,b:m,hex:Wa(f,g,m),share:d.n/(n*n)}})}function Wa(e,t,a){return"#"+[e,t,a].map(n=>Math.max(0,Math.min(255,Math.round(n))).toString(16).padStart(2,"0")).join("")}async function bt(e,t=768){let a=[["fabric2",e.fabricUse],["fabric3",e.fabricUse3],["fabric4",e.fabricUse4]].filter(([u])=>e[u]);if(!a.length)return null;let n=t/2,o=Math.round(n*.14),s=document.createElement("canvas");s.width=t,s.height=t;let r=s.getContext("2d");r.fillStyle="#ffffff",r.fillRect(0,0,t,t);for(let u=0;u<a.length;u+=1){let[d,f]=a[u],g=await Pe(e[d]),m=u%2*n,$=Math.floor(u/2)*n,S=n-o,w=Math.min(n/(g.width||1),S/(g.height||1)),C=(g.width||1)*w,E=(g.height||1)*w;r.drawImage(g,m+(n-C)/2,$+(S-E)/2,C,E),r.fillStyle="#111111",r.fillRect(m,$+S,n,o),r.fillStyle="#ffffff",r.font=`bold ${Math.round(o*.55)}px system-ui, sans-serif`,r.textBaseline="middle",r.fillText(String(f||"Fabric").slice(0,24),m+8,$+S+o/2,n-16)}return s.toDataURL("image/jpeg",.85)}var Qa="ntoma-sim-a2";function De({data:e,width:t,height:a}){let n=new Float32Array(512),o=new Float32Array(36),s=new Float32Array(36),r=0,u=t*a>25e4?2:1;for(let d=0;d<a;d+=u)for(let f=0;f<t;f+=u){let g=(d*t+f)*4;if(e[g+3]<128)continue;let $=e[g],S=e[g+1],w=e[g+2],C=Math.min(7,$*8>>8),E=Math.min(7,S*8>>8),L=Math.min(7,w*8>>8);n[(C*8+E)*8+L]+=1;let Y=Math.min(5,Math.floor(d/a*6))*6+Math.min(5,Math.floor(f/t*6));o[Y]+=.2126*$+.7152*S+.0722*w,s[Y]+=1,r+=1}if(r===0)return null;for(let d=0;d<n.length;d+=1)n[d]/=r;for(let d=0;d<o.length;d+=1)o[d]=s[d]?o[d]/s[d]/255:0;return{v:Qa,colour:Array.from(n,d=>Math.round(d*1e4)/1e4),lum:Array.from(o,d=>Math.round(d*1e3)/1e3)}}function Ha(e,t){let a=e?.colour,n=t?.colour;if(!Array.isArray(a)||!Array.isArray(n)||!a.length||a.length!==n.length)return 0;let o=0;for(let s=0;s<a.length;s+=1)o+=Math.min(a[s],n[s]);return Math.max(0,Math.min(1,o))}function Va(e,t){let a=e?.lum,n=t?.lum;if(!Array.isArray(a)||!Array.isArray(n)||!a.length||a.length!==n.length)return 0;let o=0;for(let s=0;s<a.length;s+=1)o+=Math.abs(a[s]-n[s]);return o/=a.length,Math.max(0,1-o*2.2)}function qa(e,t){return!e||!t||e.v!==t.v?0:.78*Ha(e,t)+.22*Va(e,t)}var yt={verified:.999,exactCandidate:.86,similar:.62};function vt(e,t){return t?"verified-exact":e>=yt.exactCandidate?"likely-same-print-unverified":e>=yt.similar?"visually-similar":"no-close-match"}var ye={"verified-exact":"Verified exact print match","likely-same-print-unverified":"Likely same print \u2014 unverified","visually-similar":"Visually similar \u2014 different print or palette","no-close-match":"No close match found"},wt={"verified-exact":"This look uses the same printed fabric as a catalogue edition whose cloth identity was confirmed with the maker or distributor.","likely-same-print-unverified":"The colours and pattern are close to your photo, but the cloth identity was not confirmed. Treat it as a lead, not proof.","visually-similar":"The colours or motif feel are similar. This is almost certainly NOT the same cloth \u2014 useful only as inspiration.","no-close-match":"Nothing in the current catalogue is close to this photo. You can still use the style ideas or generate your own design."};function $t(e,t,{limit:a=12}={}){return e?t.map(n=>{let o=qa(e,n.descriptor),s=n.match==="verified-exact";return{look:n,score:o,band:vt(o,s)}}).sort((n,o)=>o.score-n.score).slice(0,a):[]}var Ka="catalogue/ntoma-catalogue.json";function kt(e){return!!(e?.id&&e?.image?.src&&e?.rights?.verified===!0)}function St(e){return{id:e.id,title:e.title,designer:e.designer||"Independent maker",place:e.place||"Ghana",occasions:e.occasions||[],garmentTypes:e.garmentTypes||[],styles:e.styles||[],fabricFamilies:e.fabricFamilies||[],image:{src:e.image.src,alt:e.image.alt||e.title,credit:e.image.credit||""},rights:{verified:!0,licence:e.rights.licence,credit:e.rights.credit,source:e.rights.source,verifiedAt:e.rights.verifiedAt,printLevel:!!e.rights.printLevel},match:e.match||"generated-inspiration",editionKey:e.editionKey||null,colourHint:e.colourHint||null,descriptor:e.descriptor||null}}async function xt({cloud:e,staticUrl:t=Ka,fetchImpl:a=globalThis.fetch}={}){let n=async()=>{let o=await a(t,{cache:"no-cache"});if(!o.ok)throw new Error(`Snapshot unavailable (${o.status}).`);let s=await o.json();return{looks:(s.looks||[]).filter(kt).map(St),source:"static",blocked:s.blocked||null}};if(e?.enabled&&typeof e.listCatalogue=="function")try{let o=await e.listCatalogue();if(Array.isArray(o)&&o.length)return{looks:o.filter(kt).map(St),source:"live",blocked:null}}catch{}try{return await n()}catch(o){return{looks:[],source:"none",blocked:o.message}}}async function At(e,t,a){let n=await a(e);if(!n)return{status:"error",reason:"The fabric photo could not be read for matching.",results:[]};let o=De(n),s=[];for(let f of t){let g=f.descriptor||null;if(!g&&f.image?.src)try{let m=await a(f.image.src);m&&(g=De(m))}catch{g=null}g&&s.push({...f,descriptor:g})}let u=$t(o,s).map(({look:f,score:g,band:m})=>({look:f,score:Math.round(g*1e3)/1e3,band:m,bandLabel:ye[m],bandExplanation:wt[m]})),d=u[0]||null;return{status:u.length?"ok":"empty",source:"visual-similarity",algorithm:"ntoma-sim-a1",descriptor:o,results:u,best:d,summary:d?Za(d):"No catalogue looks are available to compare yet.",compared:s.length,skipped:t.length-s.length}}function Za(e){return e.band==="verified-exact"?"A catalogue look matches this cloth with verified print identity.":e.band==="likely-same-print-unverified"?"The closest look has similar colours and pattern, but the cloth identity is unverified. Treat it as a lead.":e.band==="visually-similar"?"Nothing is a verified print match. The closest looks are visually similar only.":"No close match in the current catalogue. You can still use a style idea or generate your own design."}var It=["Everyday","Work","Church","Wedding","Engagement","Party"],Tt=["Not sure","Wax print / cotton","Kente / woven","Lace","Stretch fabric","Lightweight flowing fabric"],Ct=["Not sure","No stretch","Some stretch"],Re=["Regular","Loose","Fitted"],Et=["Any","Dress","Two-piece","Shirt or trousers","Flowing outfit"],Lt=["Short sleeves","Long sleeves","Sleeveless","Puff sleeves","Bell sleeves","Cap sleeves","Off-shoulder"],za=[{when:e=>e.garment==="Dress",add:[[1,5],[2,5],[8,5],[12,5]],reason:"Matches your dress preference"},{when:e=>e.garment==="Two-piece",add:[[0,5],[5,5],[9,5],[11,5]],reason:"Matches your two-piece preference"},{when:e=>e.garment==="Shirt or trousers",add:[[3,5],[4,5],[13,5]],reason:"Matches your shirt or trousers preference"},{when:e=>e.garment==="Flowing outfit",add:[[6,5],[7,5],[10,5]],reason:"Matches your preference for a flowing outfit"},{when:e=>["Wedding","Engagement","Party"].includes(e.occasion),add:[[0,2],[8,2],[10,2],[12,2]],reason:"A celebration style"},{when:e=>["Work","Everyday"].includes(e.occasion),add:[[1,2],[3,2],[4,2],[6,2],[9,2],[13,2]],reason:"A versatile style for {occasion}"},{when:e=>e.occasion==="Church",add:[[0,2],[1,2],[2,2],[11,2]],reason:"An option for church"},{when:e=>e.fit==="Loose",add:[[6,3],[7,3],[10,3],[13,3]],reason:"Has a relaxed silhouette"},{when:e=>e.fit==="Fitted",add:[[0,2],[1,2],[8,2],[11,2]],reason:"Can be tailored with a fitted silhouette"},{when:e=>e.fit==="Regular",add:[[1,1],[3,1],[5,1],[9,1]],reason:"Can be tailored to a regular fit"},{when:e=>e.fabric==="Wax print / cotton",add:[[0,2],[1,2],[3,2],[5,2],[9,2],[11,2]],reason:"Often considered for wax-print or cotton-inspired designs"},{when:e=>e.fabric==="Lightweight flowing fabric",add:[[2,2],[6,2],[8,2],[12,2]],reason:"A flowing design idea to discuss with your tailor"},{when:e=>e.fabric==="Kente / woven",add:[[0,1],[3,1],[9,1],[10,1]],reason:"A woven-fabric style idea"},{when:e=>e.fabric==="Lace",add:[[0,1],[8,1],[12,1]],reason:"A lace occasion-wear idea"},{when:e=>e.fabric==="Stretch fabric",add:[[1,1],[5,1]],reason:"A style idea for stretch fabric"}],Ja={noStretchFitted:"Ask your tailor about ease for non-stretch fabric"};function Nt(e,t=14){let a={occasion:"Everyday",fabric:"Not sure",stretch:"Not sure",fit:"Regular",garment:"Any",...e},n=new Array(t).fill(0),o=Array.from({length:t},()=>[]);for(let s of za)if(s.when(a))for(let[r,u]of s.add)r>=t||(n[r]+=u,o[r].push(s.reason.replace("{occasion}",String(a.occasion).toLowerCase())));if(a.stretch==="No stretch"&&a.fit==="Fitted")for(let s of[0,1,8,11])s<t&&o[s].push(Ja.noStretchFitted);return n.map((s,r)=>({i:r,score:s,reasons:o[r]})).sort((s,r)=>r.score-s.score||s.i-r.i).slice(0,3).filter(s=>s.score>0)}var Mt=595.28,Fe=841.89,ve=48,we=15.5,Xa=new Map([["\u2014","\\226"],["\u2013","\\226"],["\u2018","\\221"],["\u2019","\\222"],["\u201C","\\223"],["\u201D","\\224"],["\u2026","\\205"],["\u2022","\\225"],["\xB7","\\267"]]);function en(e){return String(e??"").normalize("NFKD").replace(/[\u2014\u2013\u2018\u2019\u201C\u201D\u2026\u2022\u00b7]/g,t=>Xa.get(t)).replace(/[^\x20-\x7E\n]/g,"")}function $e(e){return e.replace(/\(/g,"\\(").replace(/\)/g,"\\)")}function tn(e,t){let a=en(e).split(/\s+/).filter(Boolean),n=[],o="";for(let s of a)o?(o+" "+s).length<=t?o+=" "+s:(n.push(o),o=s):o=s;return o&&n.push(o),n.length?n:[""]}function an(e){let t=e?new Date(e):new Date,a=n=>String(n).padStart(2,"0");return`${t.getUTCFullYear()}${a(t.getUTCMonth()+1)}${a(t.getUTCDate())}${a(t.getUTCHours())}${a(t.getUTCMinutes())}${a(t.getUTCSeconds())}Z`}function Ot(e){let t=Math.floor((Fe-2*ve)/we),a=[],n=[],o=(y,_=11)=>{let W=Math.max(20,Math.floor((Mt-2*ve)/(_*.514))),R=tn(y,W),q=`${_}:${R.join(" ")}`;for(let ee of R)n.length>=t&&(a.push(n),n=[]),n.push({text:ee,size:_,para:q})},s=()=>{n.length>=t&&(a.push(n),n=[]),n.push({text:"",size:11})};o("NTOMA TAILOR DESIGN SHEET",17),s();for(let y of e.lines)o(y);s(),o("Visual references",12);let r=(e.images||[]).filter(y=>y&&y.label);o(r.length?`Images in this design: ${r.map(y=>y.label).join(", ")}. Images stay in the Ntoma app; show them to your tailor on your phone.`:"No images were attached to this design."),s(),o(O,9),o("Measurements must be taken by your tailor before cutting.",9),n.length&&a.push(n);let u=[],d=y=>(u.push(y),u.length),f=d("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>"),g=d("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>"),m=[],$=[];for(let y of a){let _="",W=Fe-ve,R=0;for(;R<y.length;){let q=y[R];if(!q.text){R+=1,W-=we;continue}let ee=W,p=0,h=R;for(;h<y.length&&y[h].para===q.para&&y[h].text;){let b=y[h],A=b.size>=12?"F2":"F1";p===0?_+=`BT /${A} ${b.size} Tf ${ve} ${ee.toFixed(2)} Td (${$e(b.text)}) Tj`:_+=` 0 ${(-we).toFixed(2)} Td (${$e(b.text)}) Tj`,p+=1,h+=1}_+=` ET
`,W-=we*p,R=h}$.push(d(`<< /Length ${_.length} >>
stream
${_}endstream`))}let S=u.length+a.length+1;for(let y=0;y<a.length;y+=1)m.push(d(`<< /Type /Page /Parent ${S} 0 R /MediaBox [0 0 ${Mt.toFixed(2)} ${Fe.toFixed(2)}] /Resources << /Font << /F1 ${f} 0 R /F2 ${g} 0 R >> >> /Contents ${$[y]} 0 R >>`));let w=d(`<< /Type /Pages /Count ${m.length} /Kids [${m.map(y=>`${y} 0 R`).join(" ")}] >>`);if(w!==S)for(let y of m)u[y-1]=u[y-1].replace(`/Parent ${S} 0 R`,`/Parent ${w} 0 R`);let C=d(`<< /Type /Catalog /Pages ${w} 0 R >>`),E=d(`<< /Title (${$e("Ntoma tailor design sheet")}) /Producer (${$e("Ntoma")}) /CreationDate (D:${an(e.createdAt)}) >>`),L=`%PDF-1.4
%\xE2\xE3\xCF\xD3
`,Y=[];for(let y=0;y<u.length;y+=1)Y.push(L.length),L+=`${y+1} 0 obj
${u[y]}
endobj
`;let Ce=L.length;L+=`xref
0 ${u.length+1}
0000000000 65535 f 
`;for(let y of Y)L+=`${String(y).padStart(10,"0")} 00000 n 
`;L+=`trailer
<< /Size ${u.length+1} /Root ${C} 0 R /Info ${E} 0 R >>
startxref
${Ce}
%%EOF`;let he=new Uint8Array(L.length);for(let y=0;y<L.length;y+=1)he[y]=L.charCodeAt(y)&255;return he}function Be(e){let[t,a]=String(e).split(","),n=/data:([^;]+)/.exec(t)?.[1]||"application/octet-stream",o=atob(a||""),s=new Uint8Array(o.length);for(let r=0;r<o.length;r+=1)s[r]=o.charCodeAt(r);return new Blob([s],{type:n})}async function _t(e,{maxSide:t=1400}={}){if(!e.generated)throw new Error("Generate a preview first.");let a=await new Promise((w,C)=>{let E=new Image;E.onload=()=>w(E),E.onerror=()=>C(new Error("Could not read the preview image.")),E.src=e.generated}),n=Math.min(1,t/Math.max(a.width,a.height)),o=Math.round(a.width*n),s=Math.max(64,Math.round(o*.11)),r=document.createElement("canvas");r.width=o,r.height=a.height*n+s;let u=r.getContext("2d");u.fillStyle="#ffffff",u.fillRect(0,0,r.width,r.height),u.drawImage(a,0,0,o,a.height*n),u.fillStyle="#2b2118",u.fillRect(0,r.height-s,o,s),u.fillStyle="#f6efe4";let d=Math.max(11,Math.round(o*.021));u.font=`600 ${d}px system-ui, sans-serif`;let f=(O+" ntomafashion.app").split(" "),g="",m=[];for(let w of f){let C=g?`${g} ${w}`:w;u.measureText(C).width>o-28?(m.push(g),g=w):g=C}g&&m.push(g);let $=d*1.25,S=r.height-s+(s-m.length*$)/2+d;for(let w of m)u.fillText(w,14,S,o-28),S+=$;return r.toDataURL("image/png")}function Pt(e,t){let a=URL.createObjectURL(e),n=document.createElement("a");n.href=a,n.download=t,n.rel="noopener",document.body.appendChild(n),n.click(),n.remove(),setTimeout(()=>URL.revokeObjectURL(a),6e4)}async function Dt(e){let t=await _t(e);Pt(Be(t),`ntoma-preview-${je()}.png`)}async function Rt(e){Pt(new Blob([e],{type:"application/pdf"}),`ntoma-tailor-sheet-${je()}.pdf`)}async function nn(e,{title:t,text:a}={}){if(!navigator.canShare||!navigator.share)return{shared:!1,reason:"This browser cannot open a share sheet."};if(!navigator.canShare({files:e}))return{shared:!1,reason:"This browser cannot share files directly."};try{return await navigator.share({title:t||"Ntoma design",text:a||O,files:e}),{shared:!0}}catch(n){return n.name==="AbortError"?{shared:!1,cancelled:!0}:{shared:!1,reason:"Sharing failed on this device."}}}async function Ft(e){let t=[];if(e.generated){let a=await _t(e);t.push(new File([Be(a)],`ntoma-preview-${je()}.png`,{type:"image/png"}))}return e.fabric&&t.push(new File([Be(e.fabric)],"ntoma-fabric.jpg",{type:"image/jpeg"})),t.length?nn(t,{title:"My Ntoma look"}):{shared:!1,reason:"Nothing to share yet."}}function je(e=new Date){let t=a=>String(a).padStart(2,"0");return`${e.getFullYear()}${t(e.getMonth()+1)}${t(e.getDate())}-${t(e.getHours())}${t(e.getMinutes())}`}var ne=[{id:"adjoa",name:"Adjoa",skin:"#6b4226",hair:"#1d1410",hairstyle:"wrap",outfit:"#7c4a2d",height:"average",build:"curvy"},{id:"esi",name:"Esi",skin:"#8d5a3b",hair:"#241a12",hairstyle:"braids",outfit:"#3f5d4a",height:"tall",build:"slim"},{id:"abena",name:"Abena",skin:"#4a2c1a",hair:"#171008",hairstyle:"afro",outfit:"#8a5a3c",height:"average",build:"full"},{id:"akua",name:"Akua",skin:"#a5714c",hair:"#2a1b12",hairstyle:"locs",outfit:"#4a4a6a",height:"average",build:"athletic"},{id:"ama",name:"Ama",skin:"#5c3823",hair:"#20150e",hairstyle:"wrap",outfit:"#6a4b6e",height:"petite",build:"slim"},{id:"yara",name:"Yara",skin:"#3c2415",hair:"#0f0a06",hairstyle:"braids",outfit:"#7a3b3b",height:"tall",build:"curvy"},{id:"serwaa",name:"Serwaa",skin:"#9a6644",hair:"#26180f",hairstyle:"bun",outfit:"#556b4f",height:"average",build:"average"},{id:"kofi",name:"Kofi",skin:"#6f4529",hair:"#191009",hairstyle:"short",outfit:"#3b4e63",height:"tall",build:"athletic"}];function oe(e){return ne.find(t=>t.id===e)||null}function H(e){return`assets/characters/${e}.svg`}var Ue="ntoma.session.v2",jt="ntoma.local-designs.v2";function Ut(e=window.NTOMA_CONFIG||{}){let{supabaseUrl:t,supabasePublishableKey:a,gatewayUrl:n}=e,o=!!(t&&a),s=null,r=null,u=new Set;function d(){for(let p of u)p(c.session)}function f(p){s=p,l({session:p?{user:p.user,expires_at:p.expires_at}:null});try{p?localStorage.setItem(Ue,JSON.stringify(p)):localStorage.removeItem(Ue)}catch{}g(),d()}function g(){if(clearTimeout(r),!s?.refresh_token)return;let p=Math.max(15e3,(s.expires_at||0)*1e3-Date.now()-6e4);r=setTimeout(()=>w().catch(()=>{}),Math.min(p,55*6e4))}async function m(p,{method:h="GET",body:b,headers:A={},token:P,prefer:j}={}){if(!o)throw new Error("Cloud is not configured.");let M={apikey:a,...A},K=P||s?.access_token;K&&(M.Authorization=`Bearer ${K}`),b!==void 0&&(M["Content-Type"]="application/json"),j&&(M.Prefer=j);let U=await fetch(`${t}${p}`,{method:h,headers:M,body:b===void 0?void 0:JSON.stringify(b)}),fe=await U.text(),N=null;try{N=fe?JSON.parse(fe):null}catch{N=null}if(!U.ok){let ja=N?.msg||N?.message||N?.error_description||N?.error||`Request failed (${U.status}).`,Ee=new Error(ja);throw Ee.status=U.status,Ee.code=N?.error_code||N?.code,Ee}return N}async function $(p,h){let b=await m("/auth/v1/token?grant_type=password",{method:"POST",body:{email:p,password:h},prefer:void 0});return f({access_token:b.access_token,refresh_token:b.refresh_token,expires_at:Math.floor(Date.now()/1e3)+(b.expires_in||3600),user:b.user}),b.user}async function S(p,h){let b=await m("/auth/v1/signup",{method:"POST",body:{email:p,password:h}});return b?.access_token?(f({access_token:b.access_token,refresh_token:b.refresh_token,expires_at:Math.floor(Date.now()/1e3)+(b.expires_in||3600),user:b.user}),{user:b.user,needsConfirmation:!1}):{user:null,needsConfirmation:!0}}async function w(){if(!s?.refresh_token)return null;try{let p=await m("/auth/v1/token?grant_type=refresh_token",{method:"POST",body:{refresh_token:s.refresh_token}});return f({access_token:p.access_token,refresh_token:p.refresh_token,expires_at:Math.floor(Date.now()/1e3)+(p.expires_in||3600),user:p.user}),s}catch(p){throw f(null),p}}async function C(){let p=s?.access_token;if(f(null),p)try{await m("/auth/v1/logout",{method:"POST",token:p})}catch{}}async function E(){if(!s)throw new Error("Sign in first.");let p=await m("/rest/v1/rpc/ntoma_request_account_deletion",{method:"POST",token:s.access_token,body:{}});return f(null),p||{ok:!0}}async function L(){if(!s)return null;if(s.expires_at*1e3-Date.now()<3e4)try{await w()}catch{return null}return s?.access_token||null}async function Y(){if(!o)return null;let p=null;try{p=JSON.parse(localStorage.getItem(Ue)||"null")}catch{p=null}if(!p?.refresh_token)return null;s=p;try{return await w(),c.session}catch{return f(null),null}}async function Ce(){return(await m("/rest/v1/ntoma_catalogue?select=id,title,designer,place,description,occasion,garment_type,style_id,look,created_at&order=created_at.desc&limit=60")||[]).map(h=>({...h.look||{},id:h.id,title:h.title||h.look?.title,designer:h.designer||h.look?.designer,place:h.place||h.look?.place,description:h.description||h.look?.description,occasions:h.occasion?[h.occasion]:h.look?.occasions,garmentTypes:h.garment_type?[h.garment_type]:h.look?.garmentTypes,styles:h.style_id?[h.style_id]:h.look?.styles,createdAt:h.created_at})).filter(h=>h&&h.id)}async function he(){let p=await m("/rest/v1/ntoma_designs?select=id,design,assets,created_at&order=created_at.desc");return Promise.all((p||[]).map(async h=>{let b={};return await Promise.all(ae.map(async A=>{let P=h.assets?.[A];b[A]=P?await y(P):null})),{...h.design,id:h.id,createdAt:h.created_at,assetPaths:h.assets||{},...b}}))}async function y(p,h=3600){try{let b=await m(`/storage/v1/object/sign/ntoma-private/${Bt(p)}`,{method:"POST",body:{expiresIn:h}}),A=b?.signedURL||b?.signedUrl;return A?`${t}/storage/v1${A}`:null}catch{return null}}async function _(p,h){let b=await fetch(`${t}/storage/v1/object/ntoma-private/${Bt(p)}`,{method:"POST",headers:{apikey:a,Authorization:`Bearer ${s.access_token}`,"Content-Type":h.type||"image/jpeg","x-upsert":"false"},body:h});if(!b.ok){let A=`Upload failed (${b.status}).`;try{let P=await b.json();A=P.message||P.error||A}catch{}throw new Error(A)}}async function W(p){return(await fetch(p)).blob()}async function R(p){let h=s?.user;if(!h)throw new Error("Sign in to save to your account.");let b=p.id||crypto.randomUUID(),A=[],P={...p.assetPaths||{}};try{for(let M of ae){let K=p[M];if(!K||!String(K).startsWith("data:"))continue;let U=await W(K),fe=U.type==="image/png"?"png":U.type==="image/webp"?"webp":"jpg",N=`${h.id}/${b}/${M}.${fe}`;await _(N,U),P[M]=N,A.push(N)}let j={};for(let M of Oe)p[M]!==void 0&&(j[M]=p[M]);return p.id?await m(`/rest/v1/ntoma_designs?id=eq.${encodeURIComponent(p.id)}`,{method:"PATCH",body:{design:j,assets:P},prefer:"return=minimal"}):await m("/rest/v1/ntoma_designs",{method:"POST",body:{id:b,user_id:h.id,design:j,assets:P},prefer:"return=minimal"}),b}catch(j){throw A.length&&await fetch(`${t}/storage/v1/object/ntoma-private`,{method:"DELETE",headers:{apikey:a,Authorization:`Bearer ${s.access_token}`,"Content-Type":"application/json"},body:JSON.stringify({prefixes:A})}).catch(()=>{}),j}}async function q(p){let h=Object.values(p.assetPaths||{});if(h.length){let b=await fetch(`${t}/storage/v1/object/ntoma-private`,{method:"DELETE",headers:{apikey:a,Authorization:`Bearer ${s?.access_token}`,"Content-Type":"application/json"},body:JSON.stringify({prefixes:h})});if(!b.ok)throw new Error(`Could not delete the photos (${b.status}).`)}await m(`/rest/v1/ntoma_designs?id=eq.${encodeURIComponent(p.id)}`,{method:"DELETE"})}async function ee(p){let h={};for(let b of Oe)p[b]!==void 0&&(h[b]=p[b]);h.favourite=!!p.favourite,await m(`/rest/v1/ntoma_designs?id=eq.${encodeURIComponent(p.id)}`,{method:"PATCH",body:{design:h},prefer:"return=minimal"})}return{enabled:o,supabaseUrl:t,gatewayUrl:n,get session(){return s},get user(){return s?.user||null},onAuthChange(p){return u.add(p),()=>u.delete(p)},signIn:$,signUp:S,signOut:C,deleteAccount:E,refresh:w,restore:Y,accessToken:L,listDesigns:he,listCatalogue:Ce,saveDesign:R,deleteDesign:q,setFavourite:ee,signedUrl:y}}function Bt(e){return String(e).split("/").map(encodeURIComponent).join("/")}function D(){try{let e=JSON.parse(localStorage.getItem(jt)||"[]");return Array.isArray(e)?e:[]}catch{return[]}}function Ge(e){try{return localStorage.setItem(jt,JSON.stringify(e)),{ok:!0}}catch{return{ok:!1,reason:"Your browser storage is full. Delete an old design or sign in to keep designs in the cloud."}}}function Gt(e){let t=D(),a={...e,id:e.id||`local-${crypto.randomUUID()}`,createdAt:e.createdAt||new Date().toISOString()},n=t.findIndex(s=>s.id===a.id);n>=0?t[n]=a:t.unshift(a);let o=Ge(t);return o.ok||v(o.reason,"error"),o}function Yt(e){let t=D().filter(a=>a.id!==e);return Ge(t),t}function Wt(e,t){let a=D(),n=a.find(o=>o.id===e);return n&&(n.favourite=t),Ge(a),a}function Ht({baseUrl:e,getToken:t}){async function a(n,o,{signal:s}={}){let r=await t();if(!r){let m=new Error("Please sign in to create AI previews.");throw m.code="auth_required",m}let u=new AbortController,d=setTimeout(()=>u.abort(),9e4);s&&s.addEventListener("abort",()=>u.abort(),{once:!0});let f;try{f=await fetch(`${e}${n}`,{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${r}`},body:JSON.stringify(o),signal:u.signal})}catch(m){throw clearTimeout(d),m.name==="AbortError"?se("timeout"):se("network")}clearTimeout(d);let g=null;try{g=await f.json()}catch{g=null}if(!f.ok){let m=g?.code,$=se(m,f.status,g?.error);throw $.status=f.status,$.retryAfter=Number(f.headers.get("retry-after")||0)||null,$}return g}return{call:a,analyseFabric({fabricDataUrl:n,consent:o}){return a("/api/analyze-fabric",{consent:!!o,fabric:n})},generate({payload:n}){return a("/api/try-on",n)}}}var Qt={auth_required:"Please sign in to create AI previews.",session_expired:"Your session expired. Sign in again to continue.",account_locked:"This account is locked for deletion, so new previews are paused.",quota_user:"You have used today\u2019s previews for this account. Try again after midnight UTC.",quota_global:"Ntoma has hit its daily AI allowance. Please try again later.",concurrency:"A preview is already being created. Wait for it to finish, then try again.",busy:"A preview is already being created. Give it a moment.",image_rejected:"One of your photos could not be read safely. Try a JPG, PNG or WebP under 8 MB.",consent_required:"Please confirm consent before sending photos for a preview.",invalid_request:"Some design choices were not recognised. Adjust them and try again.",provider_error:"The image service could not finish this preview. Your fabric was not changed. Try again.",model_unavailable:"The image service is unavailable right now. Please try again later.",misconfigured:"AI previews are not configured on the server. This is a setup issue, not your photos.",cors:"This site is not allowed to call the AI service from here.",network:"Could not reach Ntoma. Check your connection and try again.",timeout:"The preview took too long. Try again \u2014 it may be busy.",unknown:"Something went wrong creating the preview. Nothing was saved."};function se(e,t,a){let n=Qt[e]?e:t===401?"session_expired":t===429?"quota_user":"unknown",o=new Error(Qt[n]);return o.code=e||n,n==="unknown"&&a&&(o.detail=String(a).slice(0,200)),o}function k(e,t,{cls:a="",loading:n="lazy",sizes:o}={}){let s=Xe(e);return s?`<img src="${s}" alt="${i(t)}" class="${i(a)}" loading="${i(n)}" decoding="async" ${o?`sizes="${i(o)}"`:""}>`:`<div class="img-fallback" role="img" aria-label="${i(t)} \u2014 image unavailable">Image unavailable</div>`}function Vt(e){let t=new Date(e).getTime();if(!Number.isFinite(t))return"";let a=Date.now()-t,n=Math.round(a/6e4);if(n<1)return"just now";if(n<60)return`${n} min ago`;let o=Math.round(n/60);if(o<24)return`${o} h ago`;let s=Math.round(o/24);return s<30?`${s} d ago`:new Date(e).toLocaleDateString(void 0,{day:"numeric",month:"short",year:"numeric"})}function qt(e,t){let a=n=>{let o=n.target.closest("[data-action]");if(!o||!e.contains(o)||n.target.closest("[data-stop]")&&!n.target.closest("[data-stop]").contains(o))return;let{dataset:s}=o;o.disabled||(o.tagName==="A"&&o.getAttribute("href")==="#"&&n.preventDefault(),t(s.action,s,n,o))};return e.addEventListener("click",a),()=>e.removeEventListener("click",a)}function Kt(e,t){let a=n=>{let o=n.target.closest("[data-input]");!o||!e.contains(o)||t(o.dataset.input,o.dataset,n,o)};return e.addEventListener("input",a),e.addEventListener("change",a),()=>{e.removeEventListener("input",a),e.removeEventListener("change",a)}}function Zt(e){let t=!!e.session?.user,a=Number(e.unreadCount||0);return`
  <a class="skip-link" href="#main">Skip to content</a>
  <header class="topbar">
    <button class="brand" data-action="nav" data-page="home" aria-label="Ntoma home">ntoma<span>.</span></button>
    <nav class="topnav" aria-label="Main">
      <button class="nav-link ${e.page==="discover"?"active":""}" data-action="nav" data-page="discover">Discover</button>
      <button class="nav-link ${e.page==="saved"?"active":""}" data-action="nav" data-page="saved">My designs</button>
      <button class="nav-link ${e.page==="account"?"active":""}" data-action="nav" data-page="account">
        ${t?"Account":"Sign in"}
      </button>
      <button class="btn btn-primary nav-cta" data-action="start-design">Start a design</button>
    </nav>
    <button class="icon-btn bell-btn" data-action="notif-open-panel" aria-label="${a?`${a} unread notification${a===1?"":"s"}`:"Notifications"}">
      <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7"
        stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
        <path d="M6.5 10a5.5 5.5 0 0 1 11 0c0 4 1.4 5.4 1.9 6H4.6c.5-.6 1.9-2 1.9-6Z"/>
        <path d="M10 19.2a2.2 2.2 0 0 0 4 0"/>
      </svg>
      ${a?'<span class="unread-dot" aria-hidden="true"></span>':""}
    </button>
  </header>`}function zt({compact:e=!1}={}){return`<p class="ai-notice" role="note"><span class="ai-dot" aria-hidden="true">\u2726</span> ${i(O)}${e?"":'<span class="ai-notice-extra">AI can change faces, proportions and print placement. Always check the original photo beside the result.</span>'}</p>`}function Jt(e){return e.toast?`<div class="toast-region" role="status" aria-live="polite">
    <div class="toast toast-${i(e.toast.tone)}">${i(e.toast.message)}
      <button class="toast-close" data-action="dismiss-toast" aria-label="Dismiss message">\xD7</button>
    </div>
  </div>`:'<div class="toast-region" role="status" aria-live="polite"></div>'}function Xt(e){return e.busy?`<div class="busy" role="status" aria-live="assertive" aria-busy="true">
    <div class="busy-card">
      <div class="spinner" aria-hidden="true"></div>
      <p>${i(e.busy)}</p>
      <p class="small">Keep this screen open. Your photo is only sent to Cloudflare Workers AI with your consent.</p>
    </div>
  </div>`:""}function ea(e){return`<div class="character-strip" role="radiogroup" aria-label="Choose a Ntoma character">
    ${ne.map(t=>`
      <button class="character-chip ${e===t.id?"selected":""}" role="radio" aria-checked="${e===t.id}"
        data-action="pick-character" data-id="${i(t.id)}">
        ${k(H(t.id),`${t.name}, a fictional Ntoma model`,{cls:"character-img"})}
        <span>${i(t.name)}</span>
      </button>`).join("")}
  </div>`}function Ye(e,t="sm"){let a=e.generated||e.fabric;return a?k(a,`${I(e.styleId).name} preview`,{cls:`thumb ${t}`}):`<div class="thumb-art ${t}" aria-hidden="true">${B(e.styleId)}</div>`}function We(e,{active:t,action:a,dataKey:n="value"}={}){return`<div class="chips" role="group">
    ${e.map(o=>`<button class="chip ${t===o?"active":""}" data-action="${i(a)}" data-${n}="${i(o)}" aria-pressed="${t===o}">${i(o)}</button>`).join("")}
  </div>`}function ta(e=6){return`<div class="feed" aria-hidden="true">${Array.from({length:e}).map(()=>'<div class="skeleton-card"><div class="skeleton"></div></div>').join("")}</div>`}function z({icon:e="\u2661",title:t,body:a,action:n}){return`<div class="empty">
    <div class="empty-icon" aria-hidden="true">${e}</div>
    <h2>${i(t)}</h2>
    <p>${i(a)}</p>
    ${n||""}
  </div>`}function aa(){return`<footer class="site-footer">
    <div>
      <strong>ntoma.</strong>
      <p>Ghana-inspired fashion inspiration, made on your phone.</p>
    </div>
    <nav aria-label="Footer">
      <button class="link" data-action="nav" data-page="discover">Discover</button>
      <button class="link" data-action="nav" data-page="saved">My designs</button>
      <button class="link" data-action="nav" data-page="privacy">Privacy</button>
      <button class="link" data-action="nav" data-page="support">Support</button>
    </nav>
    <p class="small">AI-generated fashion inspiration \u2014 not a guarantee of actual fit, tailoring accuracy, fabric behavior, or final garment appearance.</p>
  </footer>`}function ie(e,t,{title:a,help:n,useKey:o}={}){let s=e[t];return`<div class="card fabric-slot">
    <div class="fabric-slot-head">
      <h3>${i(a)}</h3>
      ${s?'<span class="pill pill-ok">Added</span>':'<span class="pill">Optional</span>'}
    </div>
    <p class="small">${i(n)}</p>
    ${s?`<div class="fabric-preview">
            ${k(s,a,{cls:"fabric-img"})}
            <div class="fabric-actions">
              <label class="btn btn-secondary btn-sm">
                Change photo
                <input type="file" accept="image/jpeg,image/png,image/webp" data-input="pick-image" data-key="${i(t)}" hidden>
              </label>
              <button class="btn btn-ghost btn-sm" data-action="remove-asset" data-key="${i(t)}">Remove</button>
            </div>
          </div>`:`<label class="uploader">
            <span class="uploader-icon" aria-hidden="true">\uFF0B</span>
            <span><strong>Add fabric photo</strong><small>JPG, PNG or WebP \xB7 up to 12 MB</small></span>
            <input type="file" accept="image/jpeg,image/png,image/webp" data-input="pick-image" data-key="${i(t)}" hidden>
          </label>`}
    ${o?`<label class="field"><span>Use this fabric for</span>
            <select data-input="set-field" data-field="${i(o)}">
              ${["Top","Skirt or trousers","Sleeves","Border or trim","Whole outfit"].map(r=>`<option ${e[o]===r?"selected":""}>${i(r)}</option>`).join("")}
            </select></label>`:""}
  </div>`}var ke=[{page:"home",icon:"home",label:"Home"},{page:"discover",icon:"grid",label:"Discover"},{page:"create",icon:"plus",label:"Create a look",primary:!0},{page:"saved",icon:"heart",label:"Saved"},{page:"account",icon:"person",label:"You"}],on=["style","fabric","character","create","compare","match"],sn={home:'<path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4.5v-6.2h-5V21H5a1 1 0 0 1-1-1z"/>',grid:'<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>',plus:'<path d="M12 5.5v13M5.5 12h13"/>',heart:'<path d="M12 20.3 4.9 13.4A4.6 4.6 0 0 1 11.4 6.8L12 7.4l.6-.6a4.6 4.6 0 0 1 6.5 6.6z"/>',person:'<circle cx="12" cy="8" r="3.7"/><path d="M4.8 20.5c0-3.8 3.3-6.2 7.2-6.2s7.2 2.4 7.2 6.2"/>'};function rn(e,t=""){return`<svg class="${t}" viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor"
    stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${sn[e]}</svg>`}function cn(e){let t=ke.findIndex(a=>a.page===e);return t>=0?t:on.includes(e)?ke.findIndex(a=>a.page==="create"):-1}function na(e){let t=cn(e.page),n=100/ke.length,o=t<0?0:t*n+n/2;return`<nav class="curved-nav" aria-label="Primary" data-active="${t}">
    <svg class="curved-nav-bg" viewBox="0 0 100 64" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="navSheen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#ffffff" stop-opacity="0.85"/>
          <stop offset="1" stop-color="#ffffff" stop-opacity="1"/>
        </linearGradient>
      </defs>
      <path d="M0,14 C18,14 20,44 50,44 C80,44 82,14 100,14 L100,64 L0,64 Z" fill="url(#navSheen)" stroke="rgba(36,26,18,0.09)" stroke-width="0.4" vector-effect="non-scaling-stroke"/>
    </svg>

    ${t>=0?`<span class="curved-nav-indicator" style="--x:${o}%" aria-hidden="true"></span>`:""}

    <div class="curved-nav-slots">
      ${ke.map((r,u)=>`<button
          class="curved-nav-btn ${r.primary?"is-primary":""} ${u===t?"is-active":""}"
          data-action="nav" data-page="${r.page}"
          aria-label="${i(r.label)}"
          aria-current="${u===t?"page":"false"}">
          <span class="curved-nav-icon">${rn(r.icon)}</span>
        </button>`).join("")}
    </div>
  </nav>`}var He="ntoma.onboarded.v1",Qe={id:"kente-portrait",src:"photos/kente-portrait-840.webp",srcset:"photos/kente-portrait-420.webp 420w, photos/kente-portrait-840.webp 840w",placeholder:"photos/kente-portrait-lqip.webp",alt:"Portrait of a Ghanaian woman in vibrant kente cloth with an afro hairstyle",credit:{photographer:"Pexels contributor"}},Se=[{photo:"kente-portrait",kicker:"Welcome to Ntoma",title:"Your cloth. Your story.",body:"Ntoma means cloth. Take a photo of your fabric and see it on a look before you cut."},{photo:"yellow-print-dress",kicker:"How it works",title:"Three taps to a look.",body:"Pick a style, add your fabric, choose a model. You get a preview and a tailor sheet you can share."},{photo:"blue-headwrap",kicker:"Made for you",title:"No photo of yourself needed.",body:"Start with a fictional model. Add your own photo only if you want to, and only with your consent."}];function oa({step:e=0,photos:t=[]}={}){let a=new Map(t.map(n=>[n.id,n]));return a.has(Qe.id)||a.set(Qe.id,Qe),`<div class="onboard" role="dialog" aria-modal="true" aria-label="Welcome to Ntoma">
    <div class="onboard-track" style="--step:${e}">
      ${Se.map((n,o)=>{let s=a.get(n.photo);return`<section class="onboard-slide ${o===e?"current":""}" aria-hidden="${o===e?"false":"true"}" ${o===e?"":"inert"}>
          <div class="onboard-art" style="${s?`background-image:url(${i(s.placeholder)})`:""}">
            ${s?`<img src="${i(s.src)}" srcset="${i(s.srcset)}" sizes="100vw" alt="${i(s.alt)}" fetchpriority="${o===0?"high":"low"}" decoding="async" width="840" height="1120">`:""}
            <span class="onboard-credit">Licensed photo \xB7 ${s?i(s.credit.photographer):"Ntoma"}</span>
          </div>
          <div class="onboard-copy">
            <p class="onboard-kicker">${i(n.kicker)}</p>
            <h1 class="onboard-title">${i(n.title)}</h1>
            <p class="onboard-body">${i(n.body)}</p>
          </div>
        </section>`}).join("")}
    </div>

    <div class="onboard-foot">
      <div class="onboard-dots" role="tablist" aria-label="Onboarding steps">
        ${Se.map((n,o)=>`<button class="onboard-dot ${o===e?"on":""}" role="tab" aria-selected="${o===e}" aria-label="Step ${o+1}" data-action="onboard-go" data-step="${o}"></button>`).join("")}
      </div>
      <div class="onboard-actions">
        <button class="btn btn-ghost" data-action="onboard-skip">Skip</button>
        ${e<Se.length-1?`<button class="btn btn-primary" data-action="onboard-next" data-step="${e+1}">Next</button>`:'<button class="btn btn-primary" data-action="onboard-done">Start designing</button>'}
      </div>
      <p class="onboard-legal">Photos are licensed stock, not Ntoma customers. Ntoma never implies they endorse it.</p>
    </div>
  </div>`}var Ve=Se.length;var sa="ntoma.notifications.v1";function ia(e,t){try{let a=localStorage.getItem(e);return a?JSON.parse(a):t}catch{return t}}function ra(e,t){try{return localStorage.setItem(e,JSON.stringify(t)),!0}catch{return!1}}var xe={"design-saved":{title:"Design saved",body:"Your design is in Saved. You can open it and make a tailor sheet any time."},"design-saved-local":{title:"Saved on this device",body:"Saved here only until you sign in. Sign in to keep it on all your devices."},"account-deleted":{title:"Account deleted",body:"Your designs, photos and account are gone. This device no longer holds a session."},"preview-ready":{title:"Your preview is ready",body:"The generated look is on screen. Read the notice below it before you take it to a tailor."},"sheet-ready":{title:"Tailor sheet ready",body:"Your sheet is ready to share. A tailor should still check fit and measure you before cutting."},"fabric-analysed":{title:"Fabric read",body:"Colours and pattern type are filled in. You can correct anything that looks wrong."},"sync-complete":{title:"Synced",body:"Your saved designs from this device are now on your account."},"sign-in":{title:"Signed in",body:"Your designs now follow you to any device you sign in on."},offline:{title:"You are offline",body:"Saved designs still open. Anything that needs the internet is paused until you reconnect."},"quota-paused":{title:"Daily previews used up",body:"The free previews reset tomorrow. Everything else still works."}};function J(){let e=ia(sa,null);return Array.isArray(e)?e.filter(t=>t&&typeof t.id=="string"&&xe[t.kind]):[]}function re(e){return ra(sa,e.slice(0,40)),e.slice(0,40)}function ca(e,{dedupeKey:t=null,detail:a=""}={}){if(!xe[e])return J();let n=J();if(t){let o=n.find(s=>s.dedupeKey===t&&!s.read);if(o)return o.at=Date.now(),a&&(o.detail=String(a).slice(0,200)),re(n)}return n.unshift({id:`${Date.now().toString(36)}-${Math.random().toString(36).slice(2,7)}`,kind:e,at:Date.now(),read:!1,dedupeKey:t,detail:a?String(a).slice(0,200):""}),re(n)}function Ae(){return J()}function ce(e=J()){return e.filter(t=>!t.read).length}function la(e){let t=J(),a=t.find(n=>n.id===e);return a&&!a.read&&(a.read=!0,re(t)),t}function da(){return re(J().map(e=>({...e,read:!0})))}function ua(){return re([])}var pa="ntoma.notifprefs.v1",ln=Object.freeze({"preview-ready":!0,"sheet-ready":!0,"design-saved":!1,"design-saved-local":!1,"fabric-analysed":!1,"sync-complete":!1,"sign-in":!1,offline:!0,"quota-paused":!0});function le(){let e=ia(pa,null);return{...ln,...e&&typeof e=="object"?e:{}}}function ha(e,t){let a={...le(),[e]:!!t};return ra(pa,a),a}function fa(e,t=le()){return t[e]!==!1}function ga(e,t=Date.now()){let a=Math.max(0,t-Number(e||0)),n=Math.floor(a/6e4);if(n<1)return"just now";if(n<60)return`${n} min ago`;let o=Math.floor(n/60);if(o<24)return o===1?"1 hour ago":`${o} hours ago`;let s=Math.floor(o/24);return s===1?"yesterday":s<7?`${s} days ago`:new Date(Number(e)).toLocaleDateString(void 0,{day:"numeric",month:"short"})}function ma(e){let t=e.catalogue.slice(0,4);return`<main id="main" class="wrap page page-home">
    <section class="hero">
      <div class="hero-copy">
        <p class="eyebrow">Ghana-inspired \xB7 made for your phone</p>
        <h1>Your fabric.<br><em>Your story.</em></h1>
        <p class="lead">Upload the cloth you already love. Ntoma puts it on a style you choose \u2014 on your own photo or on a fictional Ntoma model \u2014 so you can see the idea before you cut.</p>
        <div class="hero-actions">
          <button class="btn btn-primary btn-lg" data-action="start-design">Start with my fabric</button>
          <button class="btn btn-secondary btn-lg" data-action="nav" data-page="discover">Browse real looks</button>
        </div>
        <ul class="hero-points">
          <li><span aria-hidden="true">\u2713</span> No personal photo needed</li>
          <li><span aria-hidden="true">\u2713</span> Free to try</li>
          <li><span aria-hidden="true">\u2713</span> Tailor sheet you can share</li>
        </ul>
      </div>
      <div class="hero-art" aria-hidden="true">
        ${B("kaba-slit",{fabricColors:["#f1e2cc","#9b5f38","#f6d9a4"]})}
        <div class="hero-badge">AI-generated inspiration</div>
      </div>
    </section>

    <section class="how">
      <p class="eyebrow">How it works</p>
      <ol class="steps">
        <li><span class="step-n">1</span><div><strong>Photo your fabric</strong><p>Lay it flat in good light. We read its colours and pattern as a visual hint, never as a fibre or print test.</p></div></li>
        <li><span class="step-n">2</span><div><strong>Choose a look</strong><p>Kaba and slit, straight dress, kaftan and more \u2014 then set sleeves, neckline, length and details.</p></div></li>
        <li><span class="step-n">3</span><div><strong>Pick a model</strong><p>Use a fictional Ntoma character (no personal photo leaves your phone) or your own photo with consent.</p></div></li>
        <li><span class="step-n">4</span><div><strong>See &amp; share</strong><p>Download a labelled preview, save it to your private gallery, and give your tailor the PDF sheet.</p></div></li>
      </ol>
    </section>

    <section class="teaser">
      <div class="section-head row">
        <div>
          <p class="eyebrow">Discover</p>
          <h2>Inspiration from real makers</h2>
          <p class="sub">Self-listed looks and verified public-domain cloth photography. Every card states its source.</p>
        </div>
        <button class="btn btn-ghost" data-action="nav" data-page="discover">See all \u2192</button>
      </div>
      ${t.length?`<div class="feed feed-home">${t.map(qe).join("")}</div>`:`<div class="card notice-card"><p><strong>The catalogue is still being verified.</strong> Ntoma only shows outfit photographs whose reuse rights and source we can evidence. A designer-uploaded catalogue is built and ready; it fills as makers publish their own looks.</p><button class="btn btn-secondary btn-sm" data-action="nav" data-page="discover">See what's available</button></div>`}
    </section>

    <section class="characters-teaser">
      <div class="section-head">
        <p class="eyebrow">Nobody has to see your photo</p>
        <h2>Choose a Ntoma character</h2>
        <p class="sub">Eight fictional models in a range of skin tones and body shapes, drawn for Ntoma. No real person's face is used or scraped.</p>
      </div>
      <div class="character-row">
        ${ne.slice(0,6).map(a=>`<figure class="character-fig">${k(H(a.id),`${a.name}, a fictional Ntoma model`)}<figcaption>${i(a.name)}</figcaption></figure>`).join("")}
      </div>
      <button class="btn btn-primary" data-action="start-design">Design with a character</button>
    </section>

    <section class="styles-teaser">
      <div class="section-head">
        <p class="eyebrow">Ghana-inspired collection</p>
        <h2>14 styles to make your own</h2>
      </div>
      <div class="styles-mini">
        ${["kaba-slit","kaftan","evening-gown","smock-inspired","two-piece","a-line-gown"].map(a=>{let n=I(a);return`<button class="style-mini" data-action="start-style" data-style="${i(a)}">
              <span class="style-mini-art">${B(n)}</span>
              <strong>${i(n.name)}</strong>
            </button>`}).join("")}
      </div>
    </section>
  </main>`}function qe(e){let t=e.match==="verified-exact"?'<span class="badge badge-verified">Verified exact</span>':e.match==="designer-submitted"?'<span class="badge badge-maker">Maker</span>':e.match==="verified-open"?'<span class="badge badge-open">Open licence</span>':'<span class="badge">Inspiration</span>';return`<article class="look-card">
    <button class="look-image" data-action="open-look" data-id="${i(e.id)}" aria-label="Open ${i(e.title)}">
      ${k(e.image.src,e.image.alt,{cls:"look-img",sizes:"(max-width:640px) 50vw, 260px"})}
      ${t}
    </button>
    <div class="look-meta">
      <strong>${i(e.title)}</strong>
      <span>${i(e.designer)}${e.place?` \xB7 ${i(e.place)}`:""}</span>
      <button class="icon-btn" data-action="like-look" data-id="${i(e.id)}" aria-label="Like ${i(e.title)}" aria-pressed="false">\u2661</button>
    </div>
  </article>`}var dn=["All","Traditional","Bridal","Church","Work","Occasion","Everyday"],un=["All","Dress","Two-piece","Top","Bottom","Outerwear"];function va(e){let{looks:t,source:a,blocked:n}={looks:mn(e),source:e.catalogueSource,blocked:e.catalogueError};return`<main id="main" class="wrap page">
    ${G("Discover","Real looks, with their sources","Outfits from makers who listed them, and openly licensed cloth photography. Tap any look for its source and licence. Ntoma never hotlinks or hides where an image came from.")}

    <div class="filterbar" role="group" aria-label="Filter looks">
      <div class="filter-scroll">
        ${We(dn,{active:e.feedFilter.occasion,action:"filter-occasion"})}
      </div>
      <div class="row-between">
        <label class="field inline">
          <span class="sr-only">Search looks</span>
          <input type="search" placeholder="Search kaba, kente, gown\u2026" value="${i(e.feedFilter.q)}" data-input="filter-q">
        </label>
        <span class="small muted">${t.length} look${t.length===1?"":"s"}</span>
      </div>
      <div class="filter-scroll">${We(un,{active:e.feedFilter.garment,action:"filter-garment"})}</div>
    </div>

    <div class="match-cta card card-tint">
      <div>
        <h2>Have fabric already?</h2>
        <p>Photograph the cloth and we will compare it with catalogue looks. Only looks with confirmed cloth identity are ever labelled a verified exact match.</p>
      </div>
      <button class="btn btn-primary" data-action="nav" data-page="match">Match my fabric</button>
    </div>

    ${e.catalogueStatus==="loading"?ta(6):""}
    ${e.catalogueStatus==="ready"&&t.length?`<div class="feed">${t.map(qe).join("")}</div>`:""}
    ${e.catalogueStatus==="ready"&&!t.length?z({icon:"\u25C7",title:"No looks match those filters",body:"Try \u201CAll\u201D or clear the search. The catalogue grows as makers publish their own outfits.",action:'<button class="btn btn-secondary" data-action="clear-filters">Clear filters</button>'}):""}
    ${e.catalogueStatus==="error"?z({icon:"!",title:"The catalogue could not load",body:n||"Check your connection and try again.",action:'<button class="btn btn-secondary" data-action="reload-catalogue">Try again</button>'}):""}

    <p class="source-note">
      ${a==="live"?"Listings are published by their makers to Ntoma. Rights are declared at upload and can be withdrawn at any time.":a==="static"?"Showing the bundled, reviewed snapshot. Publisher-submitted listings appear once the catalogue table is live.":"Catalogue unavailable."}
      ${n?` <strong>${i(n)}</strong>`:""}
    </p>
  </main>`}function wa(e){let t=e.design,a=e.match;return`<main id="main" class="wrap page">
    ${G("Fabric match","Find looks in the same cloth","We compare the photo with catalogue looks using a simple, explainable colour-and-pattern signature. It can be wrong about folds, lighting and scale \u2014 so a match is only \u201Cverified exact\u201D when the cloth identity itself was confirmed.")}
    <div class="two-col">
      <div>
        ${ie(t,"fabric",{title:"Your fabric photo",help:"Lay the cloth flat or hold it evenly lit. Include enough of the repeat pattern to see the motif."})}
        <div class="card">
          <h3>Permission</h3>
          <label class="check">
            <input type="checkbox" data-input="toggle-match-consent" ${t.matchConsent?"checked":""}>
            <span>I agree to compare this fabric photo with Ntoma's catalogue. The photo is processed in my browser; only a numeric signature is stored with the result.</span>
          </label>
          <button class="btn btn-primary btn-block" data-action="run-match" ${t.fabric?"":"disabled"} ${t.matchConsent?"":"disabled"}>
            ${a?.status==="ok"?"Match again":"Compare with catalogue"}
          </button>
          <p class="small muted">${i(dt)}</p>
        </div>
      </div>
      <div>
        ${pn(e)}
      </div>
    </div>
    <div class="sticky-actions">
      <button class="btn btn-secondary" data-action="nav" data-page="discover">Back to discover</button>
      <button class="btn btn-primary" data-action="design-from-fabric">Design my own version</button>
    </div>
  </main>`}function pn(e){let t=e.match;if(!t)return`<div class="card placeholder-card">
      <h3>No comparison yet</h3>
      <p class="small">Add a fabric photo and agree to the comparison. Results show three honest states:</p>
      <ul class="legend">
        <li><span class="dot dot-verified"></span><strong>Verified exact match</strong> \u2014 cloth identity confirmed with the maker/distributor.</li>
        <li><span class="dot dot-unverified"></span><strong>Visually similar \u2014 unverified</strong> \u2014 looks alike; not proven to be the same cloth.</li>
        <li><span class="dot dot-none"></span><strong>No exact match found</strong> \u2014 nothing close in the catalogue.</li>
      </ul>
    </div>`;if(t.status==="error")return`<div class="card notice-card"><h3>Could not compare</h3><p>${i(t.reason)}</p></div>`;let a=t.results.some(o=>o.band==="verified-exact"),n=t.results.filter(o=>o.band!=="verified-exact");return`<div class="card">
      <div class="match-summary band-${i(t.best?.band||"no-close-match")}">
        <strong>${i(t.best?ye[t.best.band]:"No exact match found")}</strong>
        <p>${i(t.summary)}</p>
      </div>
      ${a?`<h3 class="mt">Verified exact matches</h3>
             <div class="result-list">${t.results.filter(o=>o.band==="verified-exact").map(ba).join("")}</div>`:'<p class="small note-none">No verified exact match was found. The looks below are leads only.</p>'}
      ${n.length&&!a?`<h3 class="mt">Visually similar \u2014 unverified</h3><div class="result-list">${n.map(ba).join("")}</div>`:""}
      <p class="small muted">Compared ${t.compared} look${t.compared===1?"":"s"}${t.skipped?`; ${t.skipped} had no comparable image`:""}. Signature version ${i(t.algorithm)}. Similarity is a visual ranking, not a probability that the cloth is identical.</p>
    </div>`}function ba(e){return`<div class="result-row">
    ${k(e.look.image.src,e.look.image.alt,{cls:"result-img"})}
    <div class="result-body">
      <strong>${i(e.look.title)}</strong>
      <span class="small">${i(e.look.designer)} \xB7 ${i(e.look.rights.licence)}</span>
      <span class="band-tag band-${i(e.band)}">${i(e.bandLabel)}</span>
      <details class="why"><summary>Why this result?</summary><p class="small">${i(e.bandExplanation)}</p><p class="small">Colour-and-pattern similarity ${(e.score*100).toFixed(0)}%.</p></details>
      <div class="row-actions">
        <button class="btn btn-secondary btn-sm" data-action="open-look" data-id="${i(e.look.id)}">See details</button>
        <button class="btn btn-primary btn-sm" data-action="use-look-style" data-id="${i(e.look.id)}">Design like this</button>
      </div>
    </div>
  </div>`}function $a(e,t){if(!t)return"";let a=(t.styles||[]).map(n=>I(n).name).join(", ");return`<div class="sheet-backdrop" data-action="close-sheet">
    <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="look-title" data-stop>
      <button class="sheet-close" data-action="close-sheet" aria-label="Close">\xD7</button>
      <div class="sheet-media">${k(t.image.src,t.image.alt,{cls:"sheet-img",loading:"eager"})}</div>
      <div class="sheet-body">
        <span class="band-tag band-${i(t.match)}">${i(fn(t.match))}</span>
        <h2 id="look-title">${i(t.title)}</h2>
        <p class="sub">${i(t.designer)}${t.place?` \xB7 ${i(t.place)}`:""}</p>
        ${t.occasions?.length?`<p class="small">Occasions: ${i(t.occasions.join(", "))}</p>`:""}
        ${t.garmentTypes?.length?`<p class="small">Garment: ${i(t.garmentTypes.join(", "))}</p>`:""}
        ${hn(t)?'<p class="small muted">Illustrated house look \u2014 drawn by Ntoma, not a photograph of a real garment or a real person.</p>':""}
        ${a?`<p class="small">Ntoma styles: ${i(a)}</p>`:""}
        <div class="rights-box">
          <h3>Image rights &amp; source</h3>
          <p class="small"><strong>Licence:</strong> ${i(t.rights.licence)}</p>
          <p class="small"><strong>Credit:</strong> ${i(t.rights.credit)}</p>
          <p class="small"><strong>Source:</strong> <a href="${i(t.rights.source)}" target="_blank" rel="noopener noreferrer">${i(gn(t.rights.source))}</a></p>
          ${t.rights.verifiedAt?`<p class="small"><strong>Rights verified:</strong> ${i(t.rights.verifiedAt)}</p>`:""}
          ${t.match==="verified-exact"?`<p class="small"><strong>Print identity:</strong> confirmed against the maker's cloth record.</p>`:'<p class="small"><strong>Print identity:</strong> not confirmed. This is inspiration, not proof of the same cloth.</p>'}
        </div>
        <div class="sheet-actions">
          <button class="btn btn-primary" data-action="try-this-look" data-id="${i(t.id)}">Try this style on</button>
          <button class="btn btn-secondary" data-action="use-look-style" data-id="${i(t.id)}">Design a look like this</button>
          <button class="btn btn-secondary" data-action="like-look" data-id="${i(t.id)}" aria-pressed="${ya(e,t.id)}">${ya(e,t.id)?"\u2665 Saved":"\u2661 Save to favourites"}</button>
        </div>
        <p class="small muted">Ntoma does not host or copy unlicensed photography. If you own an image here and want it removed, use Support and it will be unpublished.</p>
      </div>
    </div>
  </div>`}function hn(e){return!!(e&&/Ntoma original illustration/i.test(String(e.rights?.licence||"")))}function fn(e){return{"verified-exact":"Verified exact print match","verified-open":"Openly licensed photograph","designer-submitted":"Submitted by the maker","generated-inspiration":"Inspiration"}[e]||"Inspiration"}function gn(e){try{let t=new URL(e);return`${t.host}${t.pathname==="/"?"":t.pathname}`.slice(0,60)}catch{return e}}function ya(e,t){return e.designs.some(a=>a.likedLookIds?.includes(t))}function G(e,t,a){return`<div class="page-head">
    <p class="eyebrow">${i(e)}</p>
    <h1>${i(t)}</h1>
    ${a?`<p class="sub">${i(a)}</p>`:""}
  </div>`}function mn(e){let{occasion:t,garment:a,q:n}=e.feedFilter,o=n.trim().toLowerCase();return e.catalogue.filter(s=>!(t!=="All"&&!(s.occasions||[]).includes(t)||a!=="All"&&!(s.garmentTypes||[]).includes(a)||o&&![s.title,s.designer,...s.styles||[],...s.fabricFamilies||[],...s.occasions||[]].join(" ").toLowerCase().includes(o)))}var ka=[["style","Style"],["fabric","Fabric"],["character","Model"],["create","Preview"]];function Ie(e){let t=ka.findIndex(([a])=>a===e);return`<nav class="step-rail" aria-label="Design steps">
    ${ka.map(([a,n],o)=>`
      <button class="step ${a===e?"active":""} ${o<t?"done":""}"
        data-action="nav" data-page="${a}" ${o>t+0?'aria-disabled="true" tabindex="-1"':""}>
        <span class="step-num">${o<t?"\u2713":o+1}</span><span>${n}</span>
      </button>`).join('<span class="step-line" aria-hidden="true"></span>')}
  </nav>`}function Sa(e){let t=e.design,a=e.recommendAnswers||{},n=e.suggestions||[];return`<main id="main" class="wrap page">
    ${Ie("style")}
    <div class="page-head">
      <p class="eyebrow">Step 1 \xB7 Style</p>
      <h1>Choose your look</h1>
      <p class="sub">Fourteen Ghana-inspired silhouettes. Pick one, then make it yours.</p>
    </div>

    <section class="card help-panel">
      <details ${e.helpOpen?"open":""} data-input="toggle-help">
        <summary><span class="help-icon" aria-hidden="true">?</span> Not sure where to start? Help me choose</summary>
        <p class="small">These are starting ideas based on your answers \u2014 not an analysis of your fabric photo, and never a promise that you have enough fabric. Confirm with your tailor before cutting.</p>
        <div class="grid-2">
          <label class="field"><span>Occasion</span>
            <select data-input="set-recommend" data-key="occasion">${It.map(o=>`<option ${a.occasion===o?"selected":""}>${i(o)}</option>`).join("")}</select>
          </label>
          <label class="field"><span>Fabric type</span>
            <select data-input="set-recommend" data-key="fabric">${Tt.map(o=>`<option ${a.fabric===o?"selected":""}>${i(o)}</option>`).join("")}</select>
          </label>
          <label class="field"><span>Does it stretch?</span>
            <select data-input="set-recommend" data-key="stretch">${Ct.map(o=>`<option ${a.stretch===o?"selected":""}>${i(o)}</option>`).join("")}</select>
          </label>
          <label class="field"><span>Preferred fit</span>
            <select data-input="set-recommend" data-key="fit">${Re.map(o=>`<option ${a.fit===o?"selected":""}>${i(o)}</option>`).join("")}</select>
          </label>
          <label class="field"><span>Outfit preference</span>
            <select data-input="set-recommend" data-key="garment">${Et.map(o=>`<option ${a.garment===o?"selected":""}>${i(o)}</option>`).join("")}</select>
          </label>
          <label class="field"><span>Preferred sleeves</span>
            <select data-input="set-recommend" data-key="sleeve">${Lt.map(o=>`<option ${a.sleeve===o?"selected":""}>${i(o)}</option>`).join("")}</select>
          </label>
        </div>
        <button class="btn btn-secondary" data-action="suggest-styles">Suggest styles</button>
        ${n.length?`<div class="suggestions">${n.map(({i:o,reasons:s})=>{let r=Q[o];return`<button class="suggestion" data-action="pick-style" data-style="${i(r.id)}" data-apply-sleeve="${i(a.sleeve||"")}">
                    <span class="suggestion-art">${B(r)}</span>
                    <span><strong>${i(r.name)}</strong><small>${i(s.slice(0,2).join(" \xB7 ")||"An idea from our collection")}</small></span>
                  </button>`}).join("")}</div>`:""}
      </details>
    </section>

    <div class="chips" role="group" aria-label="Filter by occasion">
      ${bn.map(o=>`<button class="chip ${e.styleFilter===o?"active":""}" data-action="filter-styles" data-value="${i(o)}">${i(o)}</button>`).join("")}
    </div>

    <div class="style-grid">
      ${Q.filter(o=>e.styleFilter==="All"||o.tags.includes(e.styleFilter)).map(o=>yn(o,t.styleId===o.id)).join("")}
    </div>

    <div class="sticky-actions">
      <button class="btn btn-ghost" data-action="nav" data-page="home">Cancel</button>
      <button class="btn btn-primary" data-action="nav" data-page="fabric">Next: fabric \u2192</button>
    </div>
  </main>`}var bn=["All","Traditional","Bridal","Church","Work","Occasion","Everyday"];function yn(e,t){return`<button class="style-card ${t?"selected":""}" data-action="pick-style" data-style="${i(e.id)}" aria-pressed="${t}">
    <span class="style-card-art">${B(e)}</span>
    <span class="style-card-body">
      <strong>${i(e.name)}</strong>
      <span class="small">${i(e.blurb)}</span>
      <span class="tag-row">${e.tags.slice(0,2).map(a=>`<span class="tag">${i(a)}</span>`).join("")}</span>
    </span>
    ${t?'<span class="style-check" aria-hidden="true">\u2713</span>':""}
  </button>`}function xa(e){let t=e.design;return`<main id="main" class="wrap page">
    ${Ie("fabric")}
    <div class="page-head">
      <p class="eyebrow">Step 2 \xB7 Fabric</p>
      <h1>Add your fabric</h1>
      <p class="sub">One photo of your main cloth is enough. Lace, lining or trim can be added as extra fabrics and placed on a specific part of the outfit.</p>
    </div>
    <div class="two-col">
      <div>
        ${ie(t,"fabric",{title:"Main fabric",help:"Lay it flat and smooth, in daylight if possible. Show enough repeats of the pattern to see the motif."})}
        ${e.fabricColours?.length?`<div class="card">
              <h3>Colours we can see</h3>
              <p class="small">A visual aid from your photo \u2014 not fabric identification.</p>
              <div class="swatches">${e.fabricColours.map(a=>`<span class="swatch" style="background:${i(a.hex)}" title="${i(a.hex)}"><span class="sr-only">${i(a.hex)}</span></span>`).join("")}</div>
            </div>`:""}
        ${vn(t)}
      </div>
      <aside>
        ${wn(t)}
        <div class="card">
          <h3>Tips for a useful photo</h3>
          <ul class="tips">
            <li>Natural light, no strong filter or shadow.</li>
            <li>Fill the frame with cloth, not the background.</li>
            <li>Include two or three pattern repeats.</li>
            <li>If the cloth is folded, add a second flatter photo later.</li>
          </ul>
        </div>
      </aside>
    </div>
    <div class="sticky-actions">
      <button class="btn btn-secondary" data-action="nav" data-page="style">\u2190 Style</button>
      <button class="btn btn-primary" data-action="nav" data-page="character" ${t.fabric?"":"disabled"}>
        ${t.fabric?"Next: model \u2192":"Add a fabric photo to continue"}
      </button>
    </div>
  </main>`}function vn(e){return`<details class="card extras" ${te.some(t=>e[t.key])?"open":""}>
    <summary><h3>Add more fabrics <span class="pill">Optional</span></h3>
      <p class="small">Up to three more: lace, plain fabric, or a contrasting print. Say where each one goes.</p>
    </summary>
    ${te.map(t=>ie(e,t.key,{title:t.label,help:t.help,useKey:t.useKey})).join("")}
  </details>`}function wn(e){return`<div class="card">
    <p class="eyebrow">Optional AI fabric analysis</p>
    <h3>Explore your fabric</h3>
    <p class="small">${i(lt)}</p>
    <label class="check">
      <input type="checkbox" data-input="toggle-fabric-analysis-consent" ${e.fabricAnalysisConsent?"checked":""}>
      <span>I agree to send this fabric photo to Cloudflare Workers AI for analysis.</span>
    </label>
    <button class="btn btn-secondary btn-block" data-action="analyse-fabric"
      ${e.fabric?"":"disabled"} ${e.fabricAnalysisConsent?"":"disabled"}>
      ${e.fabricAnalysisStatus==="working"?"Analysing\u2026":"Analyse fabric photo"}
    </button>
    ${e.fabricAnalysisStatus==="error"?`<p class="inline-error" role="alert">${i(e.fabricAnalysisError||"Analysis failed.")}</p>`:""}
    ${e.fabricAnalysis?`<div class="notice"><strong>AI visual observations \u2014 please check them</strong><p class="prewrap">${i(e.fabricAnalysis)}</p>
           <button class="btn btn-ghost btn-sm" data-action="clear-fabric-analysis">Clear</button></div>`:""}
  </div>`}function Aa(e){let t=e.design,a=oe(t.characterId);return`<main id="main" class="wrap page">
    ${Ie("character")}
    <div class="page-head">
      <p class="eyebrow">Step 3 \xB7 Model</p>
      <h1>Who wears it?</h1>
      <p class="sub">The simplest and most private option is a fictional Ntoma character. Using your own photo is optional and needs your consent every time.</p>
    </div>

    <div class="mode-toggle" role="tablist" aria-label="Model type">
      <button role="tab" class="mode-tab ${t.characterMode==="character"?"active":""}" aria-selected="${t.characterMode==="character"}" data-action="set-mode" data-mode="character">
        Fictional character <span class="pill pill-ok">No photo needed</span>
      </button>
      <button role="tab" class="mode-tab ${t.characterMode==="photo"?"active":""}" aria-selected="${t.characterMode==="photo"}" data-action="set-mode" data-mode="photo">
        My own photo
      </button>
    </div>

    ${t.characterMode==="character"?`<section class="card">
            <h2>Choose a character</h2>
            <p class="small">Eight fictional models with different skin tones and body shapes, drawn for Ntoma. No real face is used, scraped, or trained on.</p>
            ${ea(t.characterId)}
            ${a?`<div class="character-detail">
                    ${k(H(a.id),`${a.name}, a fictional Ntoma model`,{cls:"character-hero"})}
                    <div>
                      <h3>${i(a.name)}</h3>
                      <p class="small">Height: ${i(a.height)} \xB7 Build: ${i(a.build)}. These proportions are fixed and shown honestly; the preview will not reshape them.</p>
                      <label class="check"><input type="checkbox" data-input="toggle-character-consent" ${t.characterConsent?"checked":""}><span>${i(pt)}</span></label>
                    </div>
                  </div>`:'<p class="small muted">Pick a character to continue.</p>'}
          </section>`:$n(t)}

    <div class="sticky-actions">
      <button class="btn btn-secondary" data-action="nav" data-page="fabric">\u2190 Fabric</button>
      <button class="btn btn-primary" data-action="nav" data-page="create"
        ${t.characterMode==="character"?!t.characterId||!t.characterConsent?"disabled":"":!t.photo||!t.photoConsent?"disabled":""}>
        Next: preview \u2192
      </button>
    </div>
  </main>`}function $n(e){return`<section class="card">
    <h2>Use your own photo</h2>
    <p class="small">A full-body, front-facing photo in good light works best. You keep control: the preview is generated with your consent and is saved only if you ask.</p>
    <label class="uploader">
      <span class="uploader-icon" aria-hidden="true">\u2667</span>
      <span><strong>${e.photo?"Change photo":"Add your photo"}</strong><small>JPG, PNG or WebP \xB7 up to 12 MB</small></span>
      <input type="file" accept="image/jpeg,image/png,image/webp" data-input="pick-image" data-key="photo" hidden>
    </label>
    ${e.photo?`<div class="photo-preview">${k(e.photo,"Your photo",{cls:"photo-img"})}<button class="btn btn-ghost btn-sm" data-action="remove-asset" data-key="photo">Remove</button></div>`:""}
    <div class="consent-box">
      <h3>Before you generate</h3>
      <label class="check">
        <input type="checkbox" data-input="toggle-photo-consent" ${e.photoConsent?"checked":""}>
        <span>${i(ut)}</span>
      </label>
      ${e.photoConsent?`<p class="small muted">Consent recorded ${e.photoConsentAt?new Date(e.photoConsentAt).toLocaleString():"now"}. You can withdraw it by removing your photo.</p>`:""}
    </div>
    <details class="privacy-details">
      <summary>What happens to my photo?</summary>
      <ul class="tips">
        <li>It is resized in your browser, then sent over HTTPS to Ntoma's gateway only when you tap Generate.</li>
        <li>The gateway checks it, strips metadata and passes it to Cloudflare Workers AI to edit.</li>
        <li>Ntoma does not keep the AI provider's copy. Your generated result is stored only if you save it to your account.</li>
        <li>You can delete a saved design, and its photos, from My designs at any time.</li>
      </ul>
    </details>
  </section>`}function Ia(e){let t=e.design,a=I(t.styleId),n=oe(t.characterId),o=kn(t);return`<main id="main" class="wrap page">
    ${Ie("create")}
    <div class="page-head">
      <p class="eyebrow">Step 4 \xB7 Preview</p>
      <h1>Your look, imagined</h1>
      <p class="sub">Check the choices below, then generate. Nothing is sent until you tap the button.</p>
    </div>
    <div class="create-grid">
      <div class="preview-column">
        <div class="result-box" id="result-box">
          ${Sn(e,t,a)}
        </div>
        ${xn(e,t,o)}
      </div>
      <aside class="summary-column">
        ${In(t,a,n)}
        ${Tn(t)}
        ${Cn(t)}
      </aside>
    </div>
    <div class="sticky-actions">
      <button class="btn btn-secondary" data-action="nav" data-page="character">\u2190 Model</button>
      <button class="btn btn-primary" data-action="generate" ${o.length||t.generationStatus==="working"?"disabled":""}>
        ${t.generationStatus==="working"?"Creating your preview\u2026":t.generated?"Generate again \u2728":"Generate preview \u2728"}
      </button>
    </div>
  </main>`}function kn(e){let t=[];return e.fabric||t.push("Add a fabric photo."),e.characterMode==="character"&&(!e.characterId||!e.characterConsent)&&t.push("Choose and confirm a character."),e.characterMode==="photo"&&(!e.photo||!e.photoConsent)&&t.push("Add your photo and confirm consent."),t}function Sn(e,t,a){return t.generationStatus==="working"?`<div class="generating" role="status" aria-live="polite">
      <div class="spinner" aria-hidden="true"></div>
      <h3>Creating your preview\u2026</h3>
      <p class="small">This usually takes 5\u201320 seconds. You are limited to a few previews per day.</p>
      <div class="progress-med"><span></span></div>
    </div>`:t.generated?`<figure class="result-figure">
      <div class="result-badge">AI-generated</div>
      ${k(t.generated,"AI-generated preview of your outfit",{cls:"result-img-lg",loading:"eager"})}
      <figcaption>${i(O)}</figcaption>
    </figure>`:`<div class="sample">
    <div class="sample-art" aria-hidden="true">${B(a)}</div>
    <p class="eyebrow">Style illustration, not a try-on</p>
    <h3>${i(a.name)}</h3>
    <p class="small">${i(a.blurb)}</p>
    <p class="small muted">Your AI preview will appear here.</p>
  </div>`}function xn(e,t,a){return`<div class="card gen-controls">
    ${t.generationStatus==="error"?`<div class="inline-error" role="alert"><strong>Preview failed.</strong> ${i(t.generationError)}
      <button class="btn btn-ghost btn-sm" data-action="generate">Try again</button></div>`:""}
    ${a.length?`<p class="small muted">Before generating: ${i(a.join(" "))}</p>`:""}
    <div class="row-between">
      <label class="field inline"><span>View</span>
        <select data-input="set-field" data-field="view">${be.map(n=>`<option ${t.view===n?"selected":""}>${i(n)}</option>`).join("")}</select>
      </label>
      <span class="small muted">Side and back views are AI interpretations and can invent details.</span>
    </div>
    ${t.generated?An(t):""}
    ${t.generated?`<div class="result-actions">
      <button class="btn btn-secondary btn-sm" data-action="download-preview">Download labelled PNG</button>
      <button class="btn btn-secondary btn-sm" data-action="share-design">Share</button>
      <button class="btn btn-secondary btn-sm" data-action="tailor-pdf">Tailor sheet PDF</button>
      <button class="btn btn-primary btn-sm" data-action="save-design">Save to my designs</button>
    </div>`:""}
    <p class="small muted">${i("Previews are limited per account each day to keep the service fair and affordable. Existing designs are never changed by a failed preview.")}</p>
  </div>`}function An(e){let t=e.characterMode==="photo"?e.photo:H(e.characterId);return`<div class="compare">
    <h3>Check against the original</h3>
    <p class="small">Compare identity, body shape, pose and the print. AI changes clothes, but it can also change faces and proportions.</p>
    <div class="compare-grid">
      <figure><figcaption>Original</figcaption>${k(t,"Original source image",{cls:"compare-img"})}</figure>
      <figure><figcaption>AI preview</figcaption>${k(e.generated,"AI preview",{cls:"compare-img"})}</figure>
    </div>
  </div>`}function In(e,t,a){let n=e.characterMode==="character"?a?.name||"Not chosen":"Your photo";return`<div class="card">
    <h3>Your design</h3>
    <dl class="summary">
      <div><dt>Style</dt><dd>${i(t.name)}</dd></div>
      <div><dt>Sleeves</dt><dd>${i(e.sleeve)}</dd></div>
      <div><dt>Neckline</dt><dd>${i(e.neck)}</dd></div>
      <div><dt>Length</dt><dd>${i(e.length)}</dd></div>
      <div><dt>Silhouette</dt><dd>${i(e.silhouette)}</dd></div>
      <div><dt>Top / bottom</dt><dd>${i(e.top)} / ${i(e.bottom)}</dd></div>
      <div><dt>Details</dt><dd>${i((e.details||[]).join(", ")||"None")}</dd></div>
      <div><dt>Model</dt><dd>${i(n)}</dd></div>
    </dl>
    <div class="thumb-row">
      ${e.fabric?`<figure class="thumb-fig">${k(e.fabric,"Your fabric",{cls:"thumb"})}<figcaption>Fabric</figcaption></figure>`:""}
      ${e.characterMode==="photo"&&e.photo?`<figure class="thumb-fig">${k(e.photo,"Your photo",{cls:"thumb"})}<figcaption>You</figcaption></figure>`:""}
      ${te.filter(o=>e[o.key]).map(o=>`<figure class="thumb-fig">${k(e[o.key],o.label,{cls:"thumb"})}<figcaption>${i(o.useKey?e[o.useKey]:o.label)}</figcaption></figure>`).join("")}
    </div>
    ${zt({compact:!0})}
  </div>`}function Tn(e){return`<details class="card">
    <summary><h3>Make it yours</h3><span class="small">Sleeves, neckline, details\u2026</span></summary>
    <div class="grid-2">
      ${V("sleeve","Sleeves",at,e)}
      ${V("neck","Neckline",nt,e)}
      ${V("length","Length",ot,e)}
      ${V("silhouette","Silhouette",me,e)}
      ${V("top","Top style",st,e)}
      ${V("bottom","Bottom style",it,e)}
    </div>
    <p class="small">Top and bottom choices matter most for two-piece outfits.</p>
    <fieldset class="detail-checks"><legend>Details</legend>
      ${rt.map(t=>`<label class="check-inline"><input type="checkbox" data-input="toggle-detail" data-value="${i(t)}" ${(e.details||[]).includes(t)?"checked":""}> ${i(t)}</label>`).join("")}
    </fieldset>
    <label class="field"><span>Describe your idea</span>
      <textarea maxlength="400" data-input="set-field" data-field="description" placeholder="For example: a fitted midi dress with puff sleeves and a square neckline">${i(e.description)}</textarea>
    </label>
  </details>`}function Cn(e){return`<details class="card">
    <summary><h3>Measurements for your tailor</h3><span class="small">Optional</span></summary>
    <p class="small">In centimetres. These go on the tailor sheet and do not make the AI preview a fit simulation.</p>
    <div class="grid-2">
      ${["Bust / chest","Waist","Hips","Shoulders","Garment length"].map(a=>`<label class="field"><span>${i(a)}</span>
            <input type="number" min="1" max="300" step="0.1" inputmode="decimal" value="${i(e.measurements?.[a]||"")}"
              data-input="set-measurement" data-key="${i(a)}"></label>`).join("")}
      ${V("fit","Fit preference",Re,e)}
    </div>
    <label class="field"><span>Notes for your tailor</span>
      <textarea maxlength="400" data-input="set-field" data-field="notes">${i(e.notes)}</textarea>
    </label>
  </details>`}function V(e,t,a,n){return`<label class="field"><span>${i(t)}</span>
    <select data-input="set-field" data-field="${i(e)}">
      ${a.map(o=>`<option ${n[e]===o?"selected":""}>${i(o)}</option>`).join("")}
    </select></label>`}function Ta(e){let{designs:t,designsStatus:a,savedTab:n}=e,o=n==="favourites"?t.filter(r=>r.favourite):t,s=!!e.session?.user;return`<main id="main" class="wrap page">
    ${G("Your collection","My designs",s?"Saved privately to your account. Only you can see these.":"Saved on this browser only. Sign in to keep designs across devices.")}

    <div class="segmented" role="tablist" aria-label="Saved designs">
      <button role="tab" aria-selected="${n==="all"}" class="${n==="all"?"active":""}" data-action="saved-tab" data-tab="all">All <span class="count">${t.length}</span></button>
      <button role="tab" aria-selected="${n==="favourites"}" class="${n==="favourites"?"active":""}" data-action="saved-tab" data-tab="favourites">\u2665 Favourites <span class="count">${t.filter(r=>r.favourite).length}</span></button>
      ${e.compare.length?`<button class="btn btn-secondary btn-sm" data-action="compare-open">Compare (${e.compare.length})</button>`:""}
    </div>

    ${a==="loading"?'<div class="feed"><div class="skeleton-card"><div class="skeleton tall"></div></div></div>':""}
    ${a!=="loading"&&o.length?`<div class="saved-grid">${o.map(r=>En(r,e)).join("")}</div>`:""}
    ${a!=="loading"&&!o.length?n==="favourites"?z({icon:"\u2661",title:"No favourites yet",body:"Tap the \u2665 on a saved design to keep your best ideas together.",action:'<button class="btn btn-secondary" data-action="saved-tab" data-tab="all">See all designs</button>'}):z({icon:"\u2726",title:"Nothing saved just yet",body:"Your outfit ideas will live here. Start with a fabric photo and create your first look.",action:'<button class="btn btn-primary" data-action="start-design">Create your first look</button>'}):""}
    ${e.compare.length===2?Ln(e):""}
    ${t.length>=2?'<p class="small muted">Select up to two designs with the compare button on each card.</p>':""}
  </main>`}function En(e,t){let a=I(e.styleId),n=t.compare.includes(e.id),o=e.characterMode==="character"?oe(e.characterId)?.name:"Your photo";return`<article class="saved-card ${n?"compare-selected":""}">
    <button class="saved-media" data-action="open-saved" data-id="${i(e.id)}" aria-label="Open ${i(a.name)}">
      ${Ye(e,"lg")}
      ${e.generated?'<span class="result-badge small">AI</span>':""}
    </button>
    <div class="saved-body">
      <h3>${i(a.name)}</h3>
      <p class="small">${i(e.sleeve)} \xB7 ${i(e.neck)} \xB7 ${i(e.length)}</p>
      <p class="small muted">${i(o||"")}${e.createdAt?` \xB7 ${i(Vt(e.createdAt))}`:""}</p>
      <div class="saved-actions">
        <button class="icon-btn ${e.favourite?"active":""}" data-action="toggle-favourite" data-id="${i(e.id)}"
          aria-pressed="${!!e.favourite}" aria-label="${e.favourite?"Remove from favourites":"Add to favourites"}">${e.favourite?"\u2665":"\u2661"}</button>
        <button class="btn btn-ghost btn-sm" data-action="toggle-compare" data-id="${i(e.id)}" aria-pressed="${n}">Compare</button>
        <button class="btn btn-ghost btn-sm danger" data-action="delete-saved" data-id="${i(e.id)}">Delete</button>
      </div>
    </div>
  </article>`}function Ln(e){let[t,a]=e.compare,n=e.designs.find(r=>r.id===t),o=e.designs.find(r=>r.id===a);if(!n||!o)return"";let s=r=>{let u=I(r.styleId);return`<div class="card compare-card">
      <div class="compare-img-wrap">${r.generated?k(r.generated,"Generated preview",{cls:"compare-img"}):Ye(r,"lg")}</div>
      <h3>${i(u.name)}</h3>
      <p class="small">${i(r.sleeve)} \xB7 ${i(r.neck)} \xB7 ${i(r.length)}</p>
      <p class="small">${i(r.silhouette)} \xB7 ${i(r.top)} / ${i(r.bottom)}</p>
      <p class="small">${i((r.details||[]).join(", ")||"No extra details")}</p>
    </div>`};return`<section class="card compare-section" id="compare">
    <div class="row-between">
      <h2>Comparing two designs</h2>
      <button class="btn btn-ghost btn-sm" data-action="compare-clear">Clear</button>
    </div>
    <p class="small">${i(O)}</p>
    <div class="compare-grid">${s(n)}${s(o)}</div>
  </section>`}function Ca(e){let t=e.session?.user;return`<main id="main" class="wrap page">
    ${G("Your account",t?"Account":"Sign in to Ntoma",t?"Your designs, favourites and tailor sheets, on every device.":"Sign in to save designs privately and create AI previews. Signed out, designs stay on this browser only.")}
    <div class="two-col">
      <div>
        ${t?Mn(t):On(e)}
        ${_n()}
      </div>
      <aside>
        ${t?Pn():Dn()}
        ${Nn(e)}
      </aside>
    </div>
  </main>`}function Nn(e){let t=e.notifPrefs||{},a=(n,o,s)=>`<div class="setting-row">
      <div>
        <div class="setting-label">${i(o)}</div>
        <div class="setting-hint">${i(s)}</div>
      </div>
      <label class="switch">
        <input type="checkbox" data-input="notif-pref" data-kind="${i(n)}" ${t[n]!==!1?"checked":""}
          aria-label="${i(o)}">
        <span class="track" aria-hidden="true"></span><span class="thumb" aria-hidden="true"></span>
      </label>
    </div>`;return`<section class="card" style="margin-top:14px">
    <h2>Settings</h2>
    <p class="sub">Notifications are in-app only. Nothing is pushed to your phone and nothing leaves this device.</p>
    <div class="settings-group">
      <div class="settings-head">When you finish something</div>
      ${a("preview-ready","A preview is ready","Only when you asked for one and it finished.")}
      ${a("sheet-ready","A tailor sheet is made","When a sheet has been built and is ready to share.")}
    </div>
    <div class="settings-group">
      <div class="settings-head">Quiet by default</div>
      ${a("design-saved","Design saved","A record each time you save to your account.")}
      ${a("design-saved-local","Saved on this device","When a design is kept only in this browser.")}
      ${a("fabric-analysed","Fabric read","When colours and pattern type have been filled in.")}
      ${a("sync-complete","Synced","When local designs finish moving to your account.")}
      ${a("sign-in","Signed in","A record when a session starts on this device.")}
    </div>
    <div class="settings-group">
      <div class="settings-head">Things you should know</div>
      ${a("offline","Offline","When the connection drops, so you know why AI buttons pause.")}
      ${a("quota-paused","Daily previews used up","When the free previews reset tomorrow.")}
    </div>
    <p class="small muted">Ntoma never sends marketing or "we miss you" messages. There is no newsletter here.</p>
  </section>`}function Mn(e){return`<section class="card">
    <h2>Signed in</h2>
    <p class="sub">${i(e.email||"")}</p>
    <p class="small">Your designs are stored in your private account space. Ntoma staff cannot browse your photos through the app.</p>
    <div class="actions">
      <button class="btn btn-secondary" data-action="sign-out">Sign out</button>
      <button class="btn btn-ghost danger" data-action="nav" data-page="delete-account">Delete my account\u2026</button>
    </div>
  </section>`}function On(e){return`<section class="card">
    <h2>${e.authMode==="signup"?"Create an account":"Sign in"}</h2>
    <form data-input="auth-submit" novalidate>
      <label class="field"><span>Email</span>
        <input id="auth-email" type="email" autocomplete="email" inputmode="email" required data-input="auth-email" value="${i(e.authEmail||"")}">
      </label>
      <label class="field"><span>Password</span>
        <input id="auth-password" type="password" autocomplete="${e.authMode==="signup"?"new-password":"current-password"}" minlength="6" required data-input="auth-password">
      </label>
      ${e.authError?`<p class="inline-error" role="alert">${i(e.authError)}</p>`:""}
      ${e.authNotice?`<p class="notice-ok" role="status">${i(e.authNotice)}</p>`:""}
      <button class="btn btn-primary btn-block" type="submit" data-action="auth-submit">
        ${e.authBusy?"Please wait\u2026":e.authMode==="signup"?"Create account":"Sign in"}
      </button>
    </form>
    <p class="small">
      ${e.authMode==="signup"?"Already have an account?":"New to Ntoma?"}
      <button class="link" data-action="toggle-auth-mode">${e.authMode==="signup"?"Sign in":"Create an account"}</button>
    </p>
    <p class="small muted">If sign-up is closed during private testing, ask the Ntoma team for an invite.</p>
  </section>`}function _n(){return`<section class="card">
    <h2>Your photos &amp; privacy</h2>
    <ul class="tips">
      <li>Fabric and personal photos are processed in your browser before anything is sent.</li>
      <li>Photos go to Cloudflare Workers AI only when you tap Generate or Analyse, with your consent.</li>
      <li>Saved designs live in your private account storage. Signed out, they stay on this device.</li>
      <li>You can delete any saved design and its photos. Account deletion requests are handled through Support.</li>
    </ul>
    <button class="btn btn-ghost" data-action="nav" data-page="privacy">Read the privacy notice</button>
  </section>`}function Pn(){return`<div class="card">
    <h3>Your data</h3>
    <p class="small">Export a PDF tailor sheet for any design from its page. Delete individual designs from My designs.</p>
    <button class="btn btn-secondary btn-block" data-action="nav" data-page="saved">Go to my designs</button>
    <button class="btn btn-ghost btn-block" data-action="nav" data-page="support">Contact support</button>
    <button class="btn btn-ghost btn-block danger" data-action="nav" data-page="delete-account">Request account deletion</button>
  </div>`}function Dn(){return`<div class="card">
    <h3>Why sign in?</h3>
    <ul class="tips">
      <li>Keep designs across phone and laptop.</li>
      <li>Create AI previews (previews require a signed-in account).</li>
      <li>Favourites that survive clearing your browser.</li>
    </ul>
    <p class="small muted">Signed-out designs stay in this browser and may disappear if you clear site data.</p>
  </div>`}var Ke="support@ntoma.example",Rn=!Ke.endsWith(".example")&&!Ke.endsWith(".invalid");function Ea(e){return`<main id="main" class="wrap page narrow">
    ${G("Help","Support","Tell us what went wrong and we will reply. Never send your password or another person\u2019s photo.")}
    <section class="card">
      <h2>What do you need help with?</h2>
      <ul class="tips">
        <li><strong>A preview failed.</strong> Wait a minute and try again; daily limits reset at midnight UTC.</li>
        <li><strong>Something looks wrong.</strong> Tell us the design name and what changed (face, body, print).</li>
        <li><strong>Delete my data.</strong> Use \u201CRequest account deletion\u201D on the Account screen.</li>
        <li><strong>An image is mine and shouldn't be here.</strong> Send the link and we will unpublish it.</li>
      </ul>
      <!--
        IMPORTANT: ntoma.example is a reserved documentation domain. Mail sent
        to it is discarded. It is NOT a working support address, and shipping
        with it visible would be a dead end for users and a review risk
        (Guideline 1.5 requires a working contact route). It is kept only as a
        constant that a release build must replace; the test suite asserts the
        address is published before release.
      -->
      <p class="small" id="support-status">
        ${Rn?"A real person reads this inbox. We aim to reply within two working days.":"<strong>No support inbox is published yet.</strong> This build is not release-ready: the address below is a placeholder and mail sent to it will not arrive."}
      </p>
      <a class="btn btn-secondary" href="mailto:${i(Ke)}?subject=Ntoma%20support">Email support</a>
      <p class="small muted">Account problems are fastest through the app: <strong>Account \u2192 Delete my account</strong> is immediate and needs no reply.</p>
    </section>
  </main>`}function La(){return`<main id="main" class="wrap page narrow">
    ${G("Legal","Privacy & AI notice","A plain-language summary of what Ntoma does with your photos.")}
    <section class="card">
      <h2>Photos you upload</h2>
      <p class="small">Fabric and personal photos are used to build your design. They are resized in your browser. When you tap Generate or Analyse, they are sent over HTTPS to Ntoma's gateway (Cloudflare Worker) and then to Cloudflare Workers AI to produce the result or description. They are not sent anywhere else.</p>
      <h2>What is stored</h2>
      <p class="small">Signed-in designs are stored in your private Supabase account space, protected by per-user rules. Signed-out designs stay in your browser. Ntoma does not sell your photos or use them to train models.</p>
      <h2>AI notice</h2>
      <p class="small">${i(O)}</p>
      <h2>Deleting your data</h2>
      <p class="small">Delete a saved design and its photos from My designs. For account deletion, use the Account screen. Deletion is not instant while the process is being finished for launch; a request is acknowledged and carried out after the operator confirms your identity.</p>
      <h2>Contact</h2>
      <p class="small">Operator contact and the audited legal version of this notice will be published here before public launch.</p>
    </section>
  </main>`}function Na(e){let t=!!e.session?.user,a=e.deleteAck&&(e.deleteTyped||"").trim()==="DELETE";return`<main id="main" class="wrap page narrow">
    ${G("Account","Delete your account","This is permanent. It happens immediately, not after a review.")}
    <section class="card">
      ${t?`
        <h2>What is removed</h2>
        <ul class="tips">
          <li>Every design and tailor sheet you saved.</li>
          <li>Every photo you uploaded: fabric, inspiration and personal photos.</li>
          <li>Your likes on shared looks.</li>
          <li>Your account and sign-in. You will be signed out everywhere.</li>
        </ul>
        <h2 style="margin-top:18px">What is kept</h2>
        <p class="small">A one-way record that a deletion happened, so the same email cannot resurrect deleted content by signing up again. It holds no name, no photos and no designs. Nothing else is retained.</p>
        <p class="small muted">Copies that are already in your own downloads, or that you shared with a tailor, are outside Ntoma's control.</p>

        <hr class="rule">
        <label class="check"><input type="checkbox" data-input="toggle-delete-ack" ${e.deleteAck?"checked":""}><span>I understand my designs and photos will be permanently removed.</span></label>
        <label class="field" style="margin-top:6px"><span>Type DELETE to confirm</span>
          <input type="text" data-input="set-field" data-field="deleteTyped" value="${i(e.deleteTyped||"")}"
            autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="DELETE">
        </label>
        <button class="btn btn-danger btn-block" data-action="delete-account-now" ${a?"":"disabled"}>
          ${e.deleteInProgress?"Deleting\u2026":"Delete my account permanently"}
        </button>
        ${e.deleteError?`<p class="notice-warn">${i(e.deleteError)}</p>`:""}
        <p class="small muted">Changed your mind? <button class="link" data-action="nav" data-page="account">Go back to your account</button></p>
      `:`<p class="small">You are signed out. Sign in first so we delete the right account.</p>
             <button class="btn btn-primary" data-action="nav" data-page="account">Go to sign in</button>`}
    </section>
  </main>`}var Pa=window.NTOMA_CONFIG||{},x=Ut(Pa),Da=Ht({baseUrl:Pa.gatewayUrl||"",getToken:()=>x.accessToken()});Object.assign(c,{design:F(),compare:[],savedTab:"all",styleFilter:"All",recommendAnswers:{occasion:"Everyday",fabric:"Not sure",stretch:"Not sure",fit:"Regular",garment:"Any",sleeve:"Short sleeves"},suggestions:[],helpOpen:!1,authMode:"signin",onboarding:null,notifOpen:!1,notifications:[],notifPrefs:le(),authError:"",authNotice:"",authBusy:!1,authEmail:"",fabricColours:[],deleteAck:!1,deleteAck:!1,deleteTyped:"",deleteInProgress:!1,deleteError:"",openLookId:null});var Ma=document.getElementById("app"),ue=new Map,Ra=new Set(["home","discover","match","style","fabric","character","create","saved","account","support","privacy","delete-account"]);function T(e){Ra.has(e)||(e="home"),l({page:e,openLookId:e==="discover"?c.openLookId:null,notifOpen:!1,toast:e===c.page?c.toast:null}),document.title=ht[e]||"Ntoma",window.scrollTo({top:0,behavior:"instant"in window?"instant":"auto"})}function Te(){let e=c.page,t="";switch(e){case"discover":t=va(c);break;case"match":t=wa(c);break;case"style":t=Sa(c);break;case"fabric":t=xa(c);break;case"character":t=Aa(c);break;case"create":t=Ia(c);break;case"saved":t=Ta(c);break;case"account":t=Ca(c);break;case"support":t=Ea(c);break;case"privacy":t=La();break;case"delete-account":t=Na(c);break;default:t=ma(c)}let a=c.openLookId?$a(c,ue.get(c.openLookId)):"",n=c.notifOpen?Fn(c):"";if(c.onboarding!=="done"&&c.onboarding!==null){Ma.innerHTML=oa({step:c.onboarding||0,photos:c.onboardingPhotos||[]});return}Ma.innerHTML=`<div class="page-enter">${Zt(c)}${t}${aa()}${a}${n}</div>${Jt(c)}${Xt(c)}${na(c)}`}function Fn(e){let t=e.notifications||[],a=e.notifPrefs||{},n=Object.values(a).some(Boolean);return`<div class="notif-panel" role="dialog" aria-modal="true" aria-labelledby="notif-h">
    <div class="notif-head">
      <h2 id="notif-h">Notifications</h2>
      <div class="row-actions">
        ${t.some(o=>!o.read)?'<button class="btn btn-secondary btn-sm" data-action="notif-read-all">Mark all read</button>':""}
        <button class="btn btn-ghost btn-sm" data-action="notif-close">Close</button>
      </div>
    </div>
    <div class="notif-list">
      ${t.length?t.map(o=>{let s=xe[o.kind];return s?`<button class="notif-item ${o.read?"":"unread"}" data-action="notif-open" data-id="${i(o.id)}">
                  <span class="notif-dot" aria-hidden="true"></span>
                  <span>
                    <p class="notif-title">${i(s.title)}</p>
                    <p class="notif-body">${i(o.detail||s.body)}</p>
                    <p class="notif-when">${i(ga(o.at))}</p>
                  </span>
                </button>`:""}).join(""):`<div class="notif-empty">
               <h3>Nothing yet</h3>
               <p class="small">When a preview is ready or a sheet is made, it shows up here. Ntoma does not send messages to win you back.</p>
             </div>`}
      ${n?"":'<p class="small muted" style="padding:14px 18px">Every notification type is turned off in settings.</p>'}
      ${t.length?'<div style="padding:18px"><button class="btn btn-ghost btn-sm" data-action="notif-clear">Clear all</button></div>':""}
    </div>
  </div>`}function Oa(){try{localStorage.setItem(He,JSON.stringify({done:!0,at:Date.now()}))}catch{}l({onboarding:"done"})}function Bn(e){if(!(typeof Image>"u"))for(let t of e.slice(0,2))try{let a=new Image;a.decoding="async",a.src=t.src}catch{}}function X(e,t){if(!fa(e,c.notifPrefs))return;let a=ca(e,t);l({notifications:a,unreadCount:ce(a)})}var jn={nav(e){T(e.page)},"start-design"(){l({design:F({fabric:c.design.fabric||null})}),T("style")},"start-style"(e){l({design:{...F({fabric:c.design.fabric||null}),styleId:e.style}}),T("fabric")},"pick-style"(e){let t={...c.design,styleId:e.style};e.applySleeve&&(t.sleeve=e.applySleeve),l({design:t})},"filter-styles"(e){l({styleFilter:e.value})},"pick-character"(e){l({design:{...c.design,characterId:e.id,characterMode:"character"}})},"set-mode"(e){l({design:{...c.design,characterMode:e.mode}})},"remove-asset"(e){let t={...c.design,[e.key]:null};e.key==="fabric"&&Object.assign(t,{fabricAnalysis:"",fabricAnalysisStatus:"idle",fabricColours:[]}),e.key==="photo"&&Object.assign(t,{photoConsent:!1,photoConsentAt:null,photoConsentVersion:null}),l({design:t,fabricColours:e.key==="fabric"?[]:c.fabricColours})},"suggest-styles"(){l({suggestions:Nt(c.recommendAnswers,Q.length)})},"open-look"(e){l({openLookId:e.id})},"close-sheet"(){l({openLookId:null})},"filter-occasion"(e){l({feedFilter:{...c.feedFilter,occasion:e.value}})},"filter-garment"(e){l({feedFilter:{...c.feedFilter,garment:e.value}})},"clear-filters"(){l({feedFilter:{occasion:"All",garment:"All",q:""}})},"reload-catalogue"(){Ba()},"like-look"(e){Zn(e.id)},"try-this-look"(e){let t=ue.get(e.id),a=t?.styles?.[0]||"kaba-slit",n={...F({fabric:c.design.fabric||null}),styleId:a,inspiration:t?.image?.src||null};l({design:n,openLookId:null}),v(n.fabric?"Style selected. Choose how to model it.":"Style selected. Add your fabric photo next."),T(n.fabric?"character":"fabric")},"use-look-style"(e){let t=ue.get(e.id),a=t?.styles?.[0]||"kaba-slit";l({design:{...F({fabric:c.design.fabric||null}),styleId:a,inspiration:t?.image?.src||null},openLookId:null}),T("fabric")},"design-from-fabric"(){T("style")},"run-match"(){Yn()},"dismiss-toast"(){l({toast:null})},"onboard-next"(e){let t=Math.min(Number(e.step)||0,Ve-1);l({onboarding:t}),document.documentElement.style.setProperty("--onboard-step",String(t))},"onboard-go"(e){l({onboarding:Math.max(0,Math.min(Number(e.step)||0,Ve-1))})},"onboard-skip"(){Oa()},"onboard-done"(){Oa()},"notif-open-panel"(){let e=Ae();l({notifOpen:!0,notifications:e,unreadCount:ce(e)})},"notif-close"(){l({notifOpen:!1})},"notif-read-all"(){let e=da();l({notifications:e,unreadCount:0})},"notif-open"(e){let t=la(e.id);l({notifications:t,unreadCount:ce(t)})},"notif-clear"(){let e=ua();l({notifications:e,unreadCount:0})},"saved-tab"(e){l({savedTab:e.tab})},"toggle-favourite"(e){Kn(e.id)},"toggle-compare"(e){let t=e.id,a=[...c.compare];a.includes(t)?a=a.filter(n=>n!==t):(a.push(t),a.length>2&&(a=a.slice(-2))),l({compare:a})},"compare-open"(){document.getElementById("compare")?.scrollIntoView({behavior:"smooth",block:"start"})},"compare-clear"(){l({compare:[]})},"delete-saved"(e){qn(e.id)},"open-saved"(e){let t=c.designs.find(a=>a.id===e.id);t&&(l({design:{...F(),...t}}),T("create"))},generate(){Qn()},"analyse-fabric"(){Wn()},"clear-fabric-analysis"(){l({design:{...c.design,fabricAnalysis:""}})},"download-preview"(){de("Preparing your download\u2026",async()=>{await Dt(c.design),v("Labelled PNG downloaded.","ok")})},"share-design"(){de(null,async()=>{let e=await Ft(c.design);e.cancelled||v(e.shared?"Shared.":e.reason||"Sharing is not available here.",e.shared?"ok":"error")})},"tailor-pdf"(){de("Building your tailor sheet\u2026",async()=>{let e=c.design,t=Ot({lines:_e(e,I(e.styleId)),images:ae.filter(a=>e[a]).map(a=>({label:Un(a)})),createdAt:new Date().toISOString()});await Rt(t),v("Tailor sheet downloaded.","ok")})},"save-design"(){Vn()},"toggle-auth-mode"(){l({authMode:c.authMode==="signup"?"signin":"signup",authError:"",authNotice:""})},"auth-submit"(){Fa()},"sign-out"(){zn()},async"delete-account-now"(){if(!c.deleteInProgress){l({deleteInProgress:!0,deleteError:""});try{let e=await x.deleteAccount(),t=Number(e?.designsRemoved||0);X("account-deleted",{dedupeKey:"deleted"}),v(t>0?`Account and ${t} design${t===1?"":"s"} deleted.`:"Account deleted.","ok"),l({session:null,user:null,designs:[],design:F(),deleteAck:!1,deleteTyped:"",deleteInProgress:!1,page:"home"}),T("home")}catch(e){l({deleteInProgress:!1,deleteError:e?.message||"Could not delete the account. Nothing was changed \u2014 please try again."})}}}};function Un(e){return{fabric:"Main fabric",fabric2:"Second fabric",fabric3:"Third fabric",fabric4:"Fourth fabric",inspiration:"Style inspiration",garment:"Finished garment",photo:"Original photo",generated:"AI preview"}[e]||e}async function de(e,t){e&&l({busy:e});try{await t()}catch(a){v(a.message||"Something went wrong.","error")}finally{l({busy:null})}}async function Gn(e,t){let a=t.files?.[0];if(t.value="",!a)return;let n=await ft(a);if(!n.ok){v(n.reason,"error");return}try{await de("Preparing your photo\u2026",async()=>{let o=await gt(a),s=await Z(o,{maxSide:1400,quality:.85}),r={...c.design,[e]:s};if(e==="fabric"){Object.assign(r,{fabricAnalysis:"",fabricAnalysisStatus:"idle",fabricAnalysisError:""});let u=await mt(s,5);l({design:r,fabricColours:u})}else e==="photo"?(Object.assign(r,{photoConsent:!1,photoConsentAt:null}),l({design:r})):l({design:r});e==="fabric"&&l({match:null}),v("Photo added.","ok",1800)})}catch(o){v(o.message,"error")}}async function Yn(){let e=c.design;e.fabric&&await de("Comparing your fabric\u2026",async()=>{let t=async n=>{let o=await new Promise((d,f)=>{let g=new Image;g.crossOrigin="anonymous",g.onload=()=>d(g),g.onerror=()=>f(new Error("image")),g.src=n}),s=document.createElement("canvas"),r=Math.min(1,160/Math.max(o.width,o.height));s.width=Math.max(1,Math.round(o.width*r)),s.height=Math.max(1,Math.round(o.height*r));let u=s.getContext("2d",{willReadFrequently:!0});return u.drawImage(o,0,0,s.width,s.height),u.getImageData(0,0,s.width,s.height)},a=await At(e.fabric,c.catalogue,t);l({match:a})})}async function Wn(){let e=c.design;if(!e.fabric||!e.fabricAnalysisConsent)return;l({design:{...e,fabricAnalysisStatus:"working",fabricAnalysisError:""}});let t=e.fabric;try{let a=await Da.analyseFabric({fabricDataUrl:t,consent:!0});if(c.design.fabric!==t){v("The fabric photo changed, so the old analysis was discarded.","info"),l({design:{...c.design,fabricAnalysisStatus:"idle"}});return}l({design:{...c.design,fabricAnalysis:a.analysis,fabricAnalysisStatus:"done"}})}catch(a){l({design:{...c.design,fabricAnalysisStatus:"error",fabricAnalysisError:a.message||se(a.code).message}})}}async function Qn(){let e=c.design;if(!x.user){v("Sign in to create AI previews.","error"),T("account");return}if(e.characterMode==="character"&&(!e.characterId||!e.characterConsent)){v("Choose a character and confirm the checkbox first.","error");return}if(e.characterMode==="photo"&&(!e.photo||!e.photoConsent)){v("Add your photo and tick the consent box first.","error");return}if(!e.fabric){v("Add your fabric photo first.","error");return}l({design:{...e,generationStatus:"working",generationError:""}});try{let[t,a,n,o,s]=await Promise.all([Z(e.fabric,{maxSide:840}),e.fabric2?bt(e,840):null,e.inspiration?Z(e.inspiration,{maxSide:720}):null,e.garment?Z(e.garment,{maxSide:840}):null,e.characterMode==="photo"&&e.photo?Z(e.photo,{maxSide:840}):e.characterId?await Hn(e.characterId):null]),r={consent:!0,photo:s,fabric:t,fabric2:a,inspiration:n,garment:o,style:I(e.styleId).name,styleId:e.styleId,sleeve:e.sleeve,neck:e.neck,length:e.length,silhouette:e.silhouette,top:e.top,bottom:e.bottom,details:e.details,description:e.description,view:e.view,fit:e.fit,tryOnMode:e.tryOnMode,garmentCategory:e.garmentCategory,characterId:e.characterMode==="character"?e.characterId:null,characterMode:e.characterMode,photoConsent:e.characterMode==="photo"?{version:"ntoma-photo-consent-v1",at:e.photoConsentAt}:null},u=await Da.generate({payload:r});l({design:{...c.design,generated:u.image,generatedAt:new Date().toISOString(),generationStatus:"done"}}),v("Preview ready. Check it against the original.","ok"),X("preview-ready",{dedupeKey:"preview"})}catch(t){l({design:{...c.design,generationStatus:"error",generationError:t.message||"Preview failed."}})}}var Ze=new Map;async function Hn(e){if(Ze.has(e))return Ze.get(e);let t=`assets/characters/${e}.svg`,a=await new Promise((f,g)=>{let m=new Image;m.onload=()=>f(m),m.onerror=()=>g(new Error("Character image unavailable.")),m.src=t}),n=document.createElement("canvas");n.width=768,n.height=1280;let o=n.getContext("2d");o.fillStyle="#f6efe4",o.fillRect(0,0,n.width,n.height);let s=Math.min(n.width/a.width,n.height/a.height),r=a.width*s,u=a.height*s;o.drawImage(a,(n.width-r)/2,(n.height-u)/2,r,u);let d=n.toDataURL("image/jpeg",.9);return Ze.set(e,d),d}async function Vn(){if(c.saveInProgress)return;l({saveInProgress:!0});let e=ct(c.design);try{if(x.user){let t=await x.saveDesign(e);v("Saved to your account.","ok"),X("design-saved",{dedupeKey:"save"}),await pe(),l({design:{...c.design,id:t}})}else Gt(e).ok&&(v("Saved on this browser. Sign in to keep it across devices.","ok"),X("design-saved-local",{dedupeKey:"save-local"}),l({designs:D()}))}catch(t){v(t.message||"Could not save this design.","error")}finally{l({saveInProgress:!1})}}async function pe(){if(x.user){l({designsStatus:"loading"});try{let e=await x.listDesigns();l({designs:e,designsStatus:"ready"})}catch(e){l({designsStatus:"error"}),v(e.message,"error")}}else l({designs:D(),designsStatus:"ready"})}async function qn(e){let t=c.designs.find(a=>a.id===e);if(t&&confirm("Delete this design and its photos? This cannot be undone."))try{x.user&&t.assetPaths?(await x.deleteDesign(t),await pe()):(Yt(e),l({designs:D()})),l({compare:c.compare.filter(a=>a!==e)}),v("Design deleted.","ok")}catch(a){v(a.message,"error")}}async function Kn(e){let t=c.designs.find(n=>n.id===e);if(!t)return;let a=!t.favourite;try{x.user&&t.assetPaths?await x.setFavourite({...t,favourite:a}):Wt(e,a),l({designs:c.designs.map(n=>n.id===e?{...n,favourite:a}:n)})}catch(n){v(n.message,"error")}}async function Zn(e){let t=ue.get(e);if(!t)return;if(!c.session?.user){v("Sign in to save favourites to your account.","info"),T("account");return}let a=c.designs.find(n=>n.likedLookIds?.includes(e));try{if(a){let n=a.likedLookIds.filter(o=>o!==e);await x.saveDesign({...a,likedLookIds:n}),v("Removed from favourites.","info")}else await x.saveDesign({...F(),styleId:t.styles?.[0]||"kaba-slit",likedLookIds:[e],favourite:!0,notes:`Saved look: ${t.title}`}),v("Saved to your favourites.","ok");await pe()}catch(n){v(n.message,"error")}}async function Fa(){let e=document.getElementById("auth-email")?.value?.trim()||"",t=document.getElementById("auth-password")?.value||"";if(l({authError:"",authNotice:"",authEmail:e}),!e||t.length<6){l({authError:"Enter an email and a password of at least six characters."});return}l({authBusy:!0});try{if(c.authMode==="signup"){let{needsConfirmation:a}=await x.signUp(e,t);a?l({authMode:"signin",authNotice:"Check your email to confirm your account, then sign in."}):(v("Account created.","ok"),T("saved"))}else await x.signIn(e,t),v("Signed in.","ok"),T("saved")}catch(a){l({authError:a.message||"Sign-in failed."})}finally{l({authBusy:!1})}}async function zn(){await x.signOut(),l({design:F(),designs:D(),compare:[]}),T("home")}var Jn={"notif-pref"(e,t,a){let n=ha(e.kind,a.checked);l({notifPrefs:n}),v(a.checked?"On":"Off","ok")},"pick-image"(e,t,a){Gn(e.key,a)},"set-field"(e,t,a){if(e.field==="deleteTyped"){l({deleteTyped:a.value});return}l({design:{...c.design,[e.field]:a.value}})},"set-measurement"(e,t,a){l({design:{...c.design,measurements:{...c.design.measurements,[e.key]:a.value}}})},"toggle-detail"(e,t,a){let n=new Set(c.design.details||[]);a.checked?n.add(e.value):n.delete(e.value),l({design:{...c.design,details:[...n]}})},"set-recommend"(e,t,a){l({recommendAnswers:{...c.recommendAnswers,[e.key]:a.value}})},"filter-q"(e,t,a){l({feedFilter:{...c.feedFilter,q:a.value}})},"toggle-help"(e,t,a){l({helpOpen:a.open})},"toggle-photo-consent"(e,t,a){l({design:{...c.design,photoConsent:a.checked,photoConsentAt:a.checked?new Date().toISOString():null,photoConsentVersion:a.checked?"ntoma-photo-consent-v1":null}})},"toggle-character-consent"(e,t,a){l({design:{...c.design,characterConsent:a.checked}})},"toggle-fabric-analysis-consent"(e,t,a){l({design:{...c.design,fabricAnalysisConsent:a.checked}})},"toggle-match-consent"(e,t,a){l({design:{...c.design,matchConsent:a.checked}})},"toggle-delete-ack"(e,t,a){l({deleteAck:a.checked})},"auth-email"(e,t,a){c.authEmail=a.value},"auth-password"(){},"auth-submit"(e,t){t.type==="submit"&&(t.preventDefault(),Fa())}};async function Ba(){l({catalogueStatus:"loading",catalogueError:""});let e=await xt({cloud:x,staticUrl:"catalogue/ntoma-catalogue.json"});ue=new Map(e.looks.map(t=>[t.id,t])),l({catalogue:e.looks,catalogueSource:e.source,catalogueStatus:e.looks.length?"ready":"error",catalogueError:e.blocked||(e.looks.length?"":"The catalogue is empty.")})}function Xn(){document.addEventListener("click",e=>{e.target.classList?.contains("sheet-backdrop")&&l({openLookId:null})}),document.addEventListener("keydown",e=>{e.key==="Escape"&&c.openLookId&&l({openLookId:null}),e.key==="Escape"&&c.toast&&l({toast:null})})}function eo(){window.addEventListener("popstate",()=>{let e=location.hash.replace("#","");Ra.has(e)&&T(e)})}async function _a(){let e=performance.now();qt(document.body,(s,r,u,d)=>{let f=jn[s];if(f)try{f(r,u,d)}catch(g){console.error(s,g),v("Something went wrong. Please try again.","error")}}),Kt(document.body,(s,r,u,d)=>{let f=Jn[s];if(f)try{f(r,u,d)}catch(g){console.error(s,g)}});let t=!1;Je(()=>{if(c.page&&location.hash!==`#${c.page}`&&history.replaceState(null,"",`#${c.page}`),t)return;t=!0;let s=()=>{t=!1,Te()};typeof requestAnimationFrame=="function"?requestAnimationFrame(s):setTimeout(s,16)}),Xn(),eo();let a=!0;try{a=!!JSON.parse(localStorage.getItem(He)||"null")?.done}catch{a=!1}let n=D();l({onboarding:a?"done":0,notifications:Ae(),unreadCount:ce(Ae()),notifPrefs:le(),designs:n,designsStatus:n.length?"ready":"loading",catalogueStatus:c.catalogueStatus==="idle"?"loading":c.catalogueStatus}),Te(),ao(e),(s=>{typeof requestIdleCallback=="function"?requestIdleCallback(s,{timeout:400}):setTimeout(s,16)})(async()=>{try{let r=await fetch("photos/credits.json",{cache:"force-cache"});if(r.ok){let u=await r.json(),d=Array.isArray(u?.photos)?u.photos:[];l({onboardingPhotos:d}),c.onboarding!=="done"&&Bn(d),c.onboarding!=="done"&&Te()}}catch{}await x.restore().catch(()=>null)?await pe().catch(()=>l({designsStatus:"ready"})):l({designs:D(),designsStatus:"ready"}),x.onAuthChange(async r=>{r?(await pe(),X("sign-in",{dedupeKey:"sign-in"})):l({designs:D(),designsStatus:"ready"})}),await Ba(),c.onboarding==="done"&&Te()}),window.addEventListener("online",()=>l({online:!0})),window.addEventListener("offline",()=>{l({online:!1}),X("offline",{dedupeKey:"offline"})}),to()}function to(){"serviceWorker"in navigator&&location.protocol!=="file:"&&window.addEventListener("load",()=>{navigator.serviceWorker.register("sw.js").catch(()=>{})})}function ao(e){let t=document.getElementById("splash");if(!t)return;let n=Math.max(0,120-(performance.now()-(e||0))),o=()=>{t.classList.add("is-gone"),setTimeout(()=>t.remove(),340);try{performance.mark("ntoma:first-screen")}catch{}};n>0?setTimeout(o,n):o()}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",_a):_a();export{jn as actions,Jn as inputs,T as navigate,Te as render};
