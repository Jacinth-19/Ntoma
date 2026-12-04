var ye=new Set,c={page:"home",history:[],session:null,profile:null,cloudStatus:"signed-out",cloudError:"",catalogue:[],catalogueStatus:"idle",catalogueError:"",catalogueSource:"static",feedFilter:{occasion:"All",garment:"All",q:""},likeBusy:new Set,design:null,designs:[],designsStatus:"idle",saveInProgress:!1,match:null,toast:null,busy:null,sheet:null};function l(e){let t=!1;for(let[a,s]of Object.entries(e))c[a]!==s&&(c[a]=s,t=!0);t&&ve()}function Pe(e){return ye.add(e),()=>ye.delete(e)}var be=!1;function ve(){be||(be=!0,queueMicrotask(()=>{be=!1;for(let e of ye)try{e(c)}catch(t){console.error("render subscriber failed",t)}}))}var _e=null;function v(e,t="info",a=4200){c.toast={message:String(e),tone:t,id:Date.now()},ve(),clearTimeout(_e),_e=setTimeout(()=>{c.toast=null,ve()},a)}var ua={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};function o(e){return String(e??"").replace(/[&<>"']/g,t=>ua[t])}function De(e){let t=String(e||"");return/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(t)||/^blob:/.test(t)||/^https:\/\//.test(t)?t:""}var Fe={kaba:"M65 30 L48 38 L38 63 L52 68 L57 54 L57 92 L93 92 L93 54 L98 68 L112 63 L102 38 L85 30 Q75 42 65 30 M60 96 L90 96 L98 165 L52 165 Z",dress:"M65 30 L48 38 L38 63 L52 68 L57 54 L55 165 L95 165 L93 54 L98 68 L112 63 L102 38 L85 30 Q75 42 65 30 Z",flare:"M65 30 L48 38 L38 63 L52 68 L57 54 L58 90 L37 165 L113 165 L92 90 L93 54 L98 68 L112 63 L102 38 L85 30 Q75 42 65 30 Z",shirt:"M65 30 L48 38 L38 63 L52 68 L57 54 L57 112 L93 112 L93 54 L98 68 L112 63 L102 38 L85 30 Q75 42 65 30 Z",pants:"M56 31 L94 31 L100 165 L80 165 L75 76 L70 165 L50 165 Z",set:"M65 25 L48 33 L38 58 L52 63 L57 49 L57 75 L93 75 L93 49 L98 63 L112 58 L102 33 L85 25 Q75 37 65 25 M56 82 L94 82 L100 165 L80 165 L75 110 L70 165 L50 165 Z",kaftan:"M65 28 L46 36 L34 62 L49 68 L56 52 L52 165 L98 165 L94 52 L101 68 L116 62 L104 36 L85 28 Q75 40 65 28 Z"},Re={clay:["#ead7c0","#a66d46","#f4d8a4"],sage:["#e3e9dc","#5f7351","#efe4c8"],sand:["#eadfcb","#9b7b4a","#f6e8c8"],indigo:["#dde4e6","#26415a","#e9c98f"],kenteGold:["#efe3c4","#b8860b","#1f5c3a"],slate:["#deded0","#4b5b52","#e8d7a8"]},Y=[{id:"kaba-slit",name:"Kaba and slit",blurb:"A timeless Ghanaian classic: fitted blouse with a long wrap skirt.",shape:"kaba",accent:"clay",tags:["Traditional","Bridal","Church","Occasion"],search:"kaba slit blouse skirt ankara traditional"},{id:"straight-dress",name:"Straight dress",blurb:"Simple and elegant, easy to dress up or down.",shape:"dress",accent:"sage",tags:["Everyday","Church","Work"],search:"straight shift sheath office"},{id:"flared-dress",name:"Flared dress",blurb:"A little extra movement in the skirt.",shape:"flare",accent:"sand",tags:["Everyday","Church","Occasion"],search:"flare a line swing"},{id:"classic-shirt",name:"Classic shirt",blurb:"A versatile favourite in your own fabric.",shape:"shirt",accent:"slate",tags:["Work","Everyday"],search:"shirt blouse top button up"},{id:"tailored-trousers",name:"Tailored trousers",blurb:"A polished everyday look.",shape:"pants",accent:"indigo",tags:["Work","Everyday"],search:"trousers pants palazzo wide leg"},{id:"two-piece",name:"Two-piece set",blurb:"Coordinated top and bottom, made to stand out.",shape:"set",accent:"kenteGold",tags:["Occasion","Church","Work"],search:"two piece co ord set matching"},{id:"kaftan",name:"Kaftan",blurb:"Flowing and relaxed, beautiful in soft fabric.",shape:"kaftan",accent:"sand",tags:["Everyday","Occasion"],search:"kaftan boubou bubu flowing loose"},{id:"smock-inspired",name:"Smock-inspired look",blurb:"Inspired by northern Ghanaian hand-woven cloth and smock silhouettes.",shape:"shirt",accent:"sage",tags:["Everyday","Work","Occasion"],search:"smock fugu batakari northern weaving"},{id:"evening-gown",name:"Evening gown",blurb:"A dramatic floor-length silhouette for special nights.",shape:"flare",accent:"indigo",tags:["Bridal","Occasion"],search:"gown evening formal red carpet"},{id:"matching-set",name:"Matching set",blurb:"Top and bottom cut from the same cloth, worn as a set.",shape:"set",accent:"clay",tags:["Everyday","Occasion"],search:"matching set two piece"},{id:"agbada-inspired",name:"Agbada-inspired outfit",blurb:"A flowing, layered formal look.",shape:"kaftan",accent:"kenteGold",tags:["Bridal","Occasion"],search:"agbada boubou layered grand"},{id:"wrap-skirt-set",name:"Wrap skirt set",blurb:"A coordinated blouse and wrap skirt.",shape:"set",accent:"slate",tags:["Church","Occasion","Everyday"],search:"wrap skirt blouse ankara"},{id:"a-line-gown",name:"A-line gown",blurb:"A gently flared silhouette for celebrations.",shape:"flare",accent:"sage",tags:["Bridal","Occasion","Church"],search:"a line gown celebration"},{id:"long-shirt",name:"Traditional long shirt",blurb:"A long relaxed shirt inspired by local tailoring.",shape:"shirt",accent:"clay",tags:["Work","Everyday"],search:"long shirt tunic dashiki"}];var Be=["Short sleeves","Long sleeves","Sleeveless","Puff sleeves","Bell sleeves","Cap sleeves","Off-shoulder"],je=["Round neck","V-neck","Collared","Sweetheart","Square","High neck","One-shoulder"],Ue=["Mini","Knee-length","Midi","Floor-length"],le=["Fitted","Loose","A-line","Mermaid","Flared"],Ge=["Classic top","Kaba","Blouse","Peplum top","Shirt"],Qe=["Straight skirt","Flared skirt","Slit skirt","Trousers","Wide-leg trousers"],He=["Pockets","Buttons","Zip","Belt","Pleats","Slit","Embroidery","Frills"];var de=["Front","Side","Back","Detail","Mannequin"];function I(e){return Y.find(t=>t.id===e)||Y[0]}function B(e,{accent:t,fabricColors:a}={}){let s=typeof e=="string"?I(e):e,n=Re[s.accent]||Re.clay,i=a?.[0]||n[0],r=a?.[1]||n[1],u=a?.[2]||n[2],d=`pat-${s.id}-${Math.random().toString(36).slice(2,7)}`,g=Fe[s.shape]||Fe.dress;return`<svg viewBox="0 0 150 190" role="img" aria-label="Illustration of a ${s.name}"><defs>
    <pattern id="${d}" width="12" height="12" patternUnits="userSpaceOnUse">
      <rect width="12" height="12" fill="${r}"/>
      <path d="M0 6L6 0L12 6L6 12Z" fill="none" stroke="${u}" stroke-width="1"/>
      <circle cx="6" cy="6" r="1.4" fill="${u}"/>
    </pattern></defs>
    <rect width="150" height="190" fill="${i}"/>
    <path d="${g}" fill="url(#${d})" stroke="${r}" stroke-width="1.5"/>
  </svg>`}var z=[{key:"fabric2",useKey:"fabricUse",label:"Second fabric",help:"Add lace, plain fabric, or a contrasting print."},{key:"fabric3",useKey:"fabricUse3",label:"Third fabric",help:"Choose another fabric and where it goes."},{key:"fabric4",useKey:"fabricUse4",label:"Fourth fabric",help:"Add a final contrasting fabric or trim."}],J=["fabric","fabric2","fabric3","fabric4","inspiration","garment","photo","generated"];function j(e={}){return{id:null,createdAt:null,styleId:"kaba-slit",sleeve:"Short sleeves",neck:"Round neck",length:"Midi",silhouette:le[0],top:"Classic top",bottom:"Straight skirt",details:[],description:"",view:de[0],fit:"Regular",fabric:null,fabric2:null,fabric3:null,fabric4:null,fabricUse:"Top",fabricUse3:"Skirt or trousers",fabricUse4:"Sleeves",fabricAnalysis:"",inspiration:null,garment:null,generated:null,generatedAt:null,characterMode:"character",characterId:null,characterConsent:!1,photo:null,photoConsent:!1,photoConsentVersion:null,photoConsentAt:null,tryOnMode:"Fabric to design",garmentCategory:"Dress / one-piece",generationStatus:"idle",generationError:"",measurements:{},notes:"",favourite:!1,assetPaths:null,...e}}function Ye(e){return JSON.parse(JSON.stringify(e))}var we=["styleId","sleeve","neck","length","silhouette","top","bottom","details","description","view","fit","fabricUse","fabricUse3","fabricUse4","fabricAnalysis","characterMode","characterId","tryOnMode","garmentCategory","measurements","notes","favourite","generatedAt","createdAt"];function $e(e,t=I){let a=t(e.styleId),s=z.filter(n=>e[n.key]).map(n=>`${n.label}: ${e[n.useKey]}`);return[`Style: ${a.name}`,`Sleeves: ${e.sleeve}; Neckline: ${e.neck}; Length: ${e.length}`,`Silhouette: ${e.silhouette}; Top: ${e.top}; Bottom: ${e.bottom}`,`Details: ${(e.details||[]).join(", ")||"None"}`,`Additional fabrics: ${s.join("; ")||"None"}`,`Idea: ${e.description||"None"}`,`Fit preference: ${e.fit||"Regular"}`,`Measurements (cm): ${Object.entries(e.measurements||{}).map(([n,i])=>`${n}: ${i}`).join(", ")||"Not supplied"}`,`Notes: ${e.notes||"None"}`,"AI preview is design inspiration. A tailor must verify fit and construction before cutting."]}var _="AI-generated fashion inspiration \u2014 not a guarantee of actual fit, tailoring accuracy, fabric behavior, or final garment appearance.";var qe="AI can describe visible colours, pattern and photo quality. It cannot reliably determine fibre, stretch, drape, fabric quantity or fit from a photo. Check these with a tailor.",Ve="Print matching compares photographed fabric. Only looks marked \u201CVerified exact print match\u201D have confirmed cloth identity. Everything else is a visual lead.",We="I have permission to use this photo. I agree to send it to Cloudflare Workers AI to generate this preview. I understand the result is inspiration, not a fit guarantee.",Ke="Use a fictional Ntoma character for this preview (no personal photo is sent).";var Ze={home:"Ntoma",discover:"Discover \xB7 Ntoma",style:"Choose a style \xB7 Ntoma",fabric:"Your fabric \xB7 Ntoma",character:"Your model \xB7 Ntoma",create:"Your look \xB7 Ntoma",saved:"Saved \xB7 Ntoma",account:"Account \xB7 Ntoma"};async function pa(e){let t=new Uint8Array(await e.slice(0,12).arrayBuffer());return t.length>=3&&t[0]===255&&t[1]===216&&t[2]===255?"image/jpeg":t.length>=8&&t[0]===137&&t[1]===80&&t[2]===78&&t[3]===71?"image/png":t.length>=12&&String.fromCharCode(t[0],t[1],t[2],t[3])==="RIFF"&&String.fromCharCode(t[8],t[9],t[10],t[11])==="WEBP"?"image/webp":null}async function ze(e){if(!e)return{ok:!1,reason:"No file was chosen."};if(e.size>12582912)return{ok:!1,reason:"That photo is larger than 12 MB. Choose a smaller one."};let t=await pa(e);return t?{ok:!0,type:t}:{ok:!1,reason:"That does not look like a JPG, PNG or WebP photo."}}function ke(e){return new Promise((t,a)=>{let s=new Image;s.crossOrigin="anonymous",s.onload=()=>t(s),s.onerror=()=>a(new Error("Could not read that photo. Try another file.")),s.src=e})}async function Je(e){return new Promise((t,a)=>{let s=new FileReader;s.onload=()=>t(String(s.result)),s.onerror=()=>a(new Error("Could not read that file.")),s.readAsDataURL(e)})}async function K(e,{maxSide:t=1200,quality:a=.82,background:s="#ffffff"}={}){let n=await ke(e),i=Math.min(1,t/Math.max(n.width||1,n.height||1)),r=Math.max(1,Math.round((n.width||1)*i)),u=Math.max(1,Math.round((n.height||1)*i)),d=document.createElement("canvas");d.width=r,d.height=u;let g=d.getContext("2d");return g.fillStyle=s,g.fillRect(0,0,r,u),g.drawImage(n,0,0,r,u),d.toDataURL("image/jpeg",a)}async function Xe(e,t=4){let a=await ke(e),s=48,n=document.createElement("canvas");n.width=s,n.height=s;let i=n.getContext("2d",{willReadFrequently:!0});i.drawImage(a,0,0,s,s);let{data:r}=i.getImageData(0,0,s,s),u=new Map;for(let d=0;d<r.length;d+=4){let g=r[d],h=r[d+1],f=r[d+2];if(r[d+3]<128)continue;let x=`${g>>5}-${h>>5}-${f>>5}`,w=u.get(x)||{r:0,g:0,b:0,n:0};w.r+=g,w.g+=h,w.b+=f,w.n+=1,u.set(x,w)}return[...u.values()].sort((d,g)=>g.n-d.n).slice(0,t).map(d=>{let g=Math.round(d.r/d.n),h=Math.round(d.g/d.n),f=Math.round(d.b/d.n);return{r:g,g:h,b:f,hex:ha(g,h,f),share:d.n/(s*s)}})}function ha(e,t,a){return"#"+[e,t,a].map(s=>Math.max(0,Math.min(255,Math.round(s))).toString(16).padStart(2,"0")).join("")}async function et(e,t=768){let a=[["fabric2",e.fabricUse],["fabric3",e.fabricUse3],["fabric4",e.fabricUse4]].filter(([u])=>e[u]);if(!a.length)return null;let s=t/2,n=Math.round(s*.14),i=document.createElement("canvas");i.width=t,i.height=t;let r=i.getContext("2d");r.fillStyle="#ffffff",r.fillRect(0,0,t,t);for(let u=0;u<a.length;u+=1){let[d,g]=a[u],h=await ke(e[d]),f=u%2*s,S=Math.floor(u/2)*s,x=s-n,w=Math.min(s/(h.width||1),x/(h.height||1)),C=(h.width||1)*w,L=(h.height||1)*w;r.drawImage(h,f+(s-C)/2,S+(x-L)/2,C,L),r.fillStyle="#111111",r.fillRect(f,S+x,s,n),r.fillStyle="#ffffff",r.font=`bold ${Math.round(n*.55)}px system-ui, sans-serif`,r.textBaseline="middle",r.fillText(String(g||"Fabric").slice(0,24),f+8,S+x+n/2,s-16)}return i.toDataURL("image/jpeg",.85)}var fa="ntoma-sim-a2";function Se({data:e,width:t,height:a}){let s=new Float32Array(512),n=new Float32Array(36),i=new Float32Array(36),r=0,u=t*a>25e4?2:1;for(let d=0;d<a;d+=u)for(let g=0;g<t;g+=u){let h=(d*t+g)*4;if(e[h+3]<128)continue;let S=e[h],x=e[h+1],w=e[h+2],C=Math.min(7,S*8>>8),L=Math.min(7,x*8>>8),E=Math.min(7,w*8>>8);s[(C*8+L)*8+E]+=1;let Q=Math.min(5,Math.floor(d/a*6))*6+Math.min(5,Math.floor(g/t*6));n[Q]+=.2126*S+.7152*x+.0722*w,i[Q]+=1,r+=1}if(r===0)return null;for(let d=0;d<s.length;d+=1)s[d]/=r;for(let d=0;d<n.length;d+=1)n[d]=i[d]?n[d]/i[d]/255:0;return{v:fa,colour:Array.from(s,d=>Math.round(d*1e4)/1e4),lum:Array.from(n,d=>Math.round(d*1e3)/1e3)}}function ga(e,t){let a=e?.colour,s=t?.colour;if(!Array.isArray(a)||!Array.isArray(s)||!a.length||a.length!==s.length)return 0;let n=0;for(let i=0;i<a.length;i+=1)n+=Math.min(a[i],s[i]);return Math.max(0,Math.min(1,n))}function ma(e,t){let a=e?.lum,s=t?.lum;if(!Array.isArray(a)||!Array.isArray(s)||!a.length||a.length!==s.length)return 0;let n=0;for(let i=0;i<a.length;i+=1)n+=Math.abs(a[i]-s[i]);return n/=a.length,Math.max(0,1-n*2.2)}function ba(e,t){return!e||!t||e.v!==t.v?0:.78*ga(e,t)+.22*ma(e,t)}var tt={verified:.999,exactCandidate:.86,similar:.62};function at(e,t){return t?"verified-exact":e>=tt.exactCandidate?"likely-same-print-unverified":e>=tt.similar?"visually-similar":"no-close-match"}var ue={"verified-exact":"Verified exact print match","likely-same-print-unverified":"Likely same print \u2014 unverified","visually-similar":"Visually similar \u2014 different print or palette","no-close-match":"No close match found"},st={"verified-exact":"This look uses the same printed fabric as a catalogue edition whose cloth identity was confirmed with the maker or distributor.","likely-same-print-unverified":"The colours and pattern are close to your photo, but the cloth identity was not confirmed. Treat it as a lead, not proof.","visually-similar":"The colours or motif feel are similar. This is almost certainly NOT the same cloth \u2014 useful only as inspiration.","no-close-match":"Nothing in the current catalogue is close to this photo. You can still use the style ideas or generate your own design."};function nt(e,t,{limit:a=12}={}){return e?t.map(s=>{let n=ba(e,s.descriptor),i=s.match==="verified-exact";return{look:s,score:n,band:at(n,i)}}).sort((s,n)=>n.score-s.score).slice(0,a):[]}var ya="catalogue/ntoma-catalogue.json";function ot(e){return!!(e?.id&&e?.image?.src&&e?.rights?.verified===!0)}function it(e){return{id:e.id,title:e.title,designer:e.designer||"Independent maker",place:e.place||"Ghana",occasions:e.occasions||[],garmentTypes:e.garmentTypes||[],styles:e.styles||[],fabricFamilies:e.fabricFamilies||[],image:{src:e.image.src,alt:e.image.alt||e.title,credit:e.image.credit||""},rights:{verified:!0,licence:e.rights.licence,credit:e.rights.credit,source:e.rights.source,verifiedAt:e.rights.verifiedAt,printLevel:!!e.rights.printLevel},match:e.match||"generated-inspiration",editionKey:e.editionKey||null,colourHint:e.colourHint||null,descriptor:e.descriptor||null}}async function rt({cloud:e,staticUrl:t=ya,fetchImpl:a=globalThis.fetch}={}){let s=async()=>{let n=await a(t,{cache:"no-cache"});if(!n.ok)throw new Error(`Snapshot unavailable (${n.status}).`);let i=await n.json();return{looks:(i.looks||[]).filter(ot).map(it),source:"static",blocked:i.blocked||null}};if(e?.enabled&&typeof e.listCatalogue=="function")try{let n=await e.listCatalogue();if(Array.isArray(n)&&n.length)return{looks:n.filter(ot).map(it),source:"live",blocked:null}}catch{}try{return await s()}catch(n){return{looks:[],source:"none",blocked:n.message}}}async function ct(e,t,a){let s=await a(e);if(!s)return{status:"error",reason:"The fabric photo could not be read for matching.",results:[]};let n=Se(s),i=[];for(let g of t){let h=g.descriptor||null;if(!h&&g.image?.src)try{let f=await a(g.image.src);f&&(h=Se(f))}catch{h=null}h&&i.push({...g,descriptor:h})}let u=nt(n,i).map(({look:g,score:h,band:f})=>({look:g,score:Math.round(h*1e3)/1e3,band:f,bandLabel:ue[f],bandExplanation:st[f]})),d=u[0]||null;return{status:u.length?"ok":"empty",source:"visual-similarity",algorithm:"ntoma-sim-a1",descriptor:n,results:u,best:d,summary:d?va(d):"No catalogue looks are available to compare yet.",compared:i.length,skipped:t.length-i.length}}function va(e){return e.band==="verified-exact"?"A catalogue look matches this cloth with verified print identity.":e.band==="likely-same-print-unverified"?"The closest look has similar colours and pattern, but the cloth identity is unverified. Treat it as a lead.":e.band==="visually-similar"?"Nothing is a verified print match. The closest looks are visually similar only.":"No close match in the current catalogue. You can still use a style idea or generate your own design."}var lt=["Everyday","Work","Church","Wedding","Engagement","Party"],dt=["Not sure","Wax print / cotton","Kente / woven","Lace","Stretch fabric","Lightweight flowing fabric"],ut=["Not sure","No stretch","Some stretch"],xe=["Regular","Loose","Fitted"],pt=["Any","Dress","Two-piece","Shirt or trousers","Flowing outfit"],ht=["Short sleeves","Long sleeves","Sleeveless","Puff sleeves","Bell sleeves","Cap sleeves","Off-shoulder"],wa=[{when:e=>e.garment==="Dress",add:[[1,5],[2,5],[8,5],[12,5]],reason:"Matches your dress preference"},{when:e=>e.garment==="Two-piece",add:[[0,5],[5,5],[9,5],[11,5]],reason:"Matches your two-piece preference"},{when:e=>e.garment==="Shirt or trousers",add:[[3,5],[4,5],[13,5]],reason:"Matches your shirt or trousers preference"},{when:e=>e.garment==="Flowing outfit",add:[[6,5],[7,5],[10,5]],reason:"Matches your preference for a flowing outfit"},{when:e=>["Wedding","Engagement","Party"].includes(e.occasion),add:[[0,2],[8,2],[10,2],[12,2]],reason:"A celebration style"},{when:e=>["Work","Everyday"].includes(e.occasion),add:[[1,2],[3,2],[4,2],[6,2],[9,2],[13,2]],reason:"A versatile style for {occasion}"},{when:e=>e.occasion==="Church",add:[[0,2],[1,2],[2,2],[11,2]],reason:"An option for church"},{when:e=>e.fit==="Loose",add:[[6,3],[7,3],[10,3],[13,3]],reason:"Has a relaxed silhouette"},{when:e=>e.fit==="Fitted",add:[[0,2],[1,2],[8,2],[11,2]],reason:"Can be tailored with a fitted silhouette"},{when:e=>e.fit==="Regular",add:[[1,1],[3,1],[5,1],[9,1]],reason:"Can be tailored to a regular fit"},{when:e=>e.fabric==="Wax print / cotton",add:[[0,2],[1,2],[3,2],[5,2],[9,2],[11,2]],reason:"Often considered for wax-print or cotton-inspired designs"},{when:e=>e.fabric==="Lightweight flowing fabric",add:[[2,2],[6,2],[8,2],[12,2]],reason:"A flowing design idea to discuss with your tailor"},{when:e=>e.fabric==="Kente / woven",add:[[0,1],[3,1],[9,1],[10,1]],reason:"A woven-fabric style idea"},{when:e=>e.fabric==="Lace",add:[[0,1],[8,1],[12,1]],reason:"A lace occasion-wear idea"},{when:e=>e.fabric==="Stretch fabric",add:[[1,1],[5,1]],reason:"A style idea for stretch fabric"}],$a={noStretchFitted:"Ask your tailor about ease for non-stretch fabric"};function ft(e,t=14){let a={occasion:"Everyday",fabric:"Not sure",stretch:"Not sure",fit:"Regular",garment:"Any",...e},s=new Array(t).fill(0),n=Array.from({length:t},()=>[]);for(let i of wa)if(i.when(a))for(let[r,u]of i.add)r>=t||(s[r]+=u,n[r].push(i.reason.replace("{occasion}",String(a.occasion).toLowerCase())));if(a.stretch==="No stretch"&&a.fit==="Fitted")for(let i of[0,1,8,11])i<t&&n[i].push($a.noStretchFitted);return s.map((i,r)=>({i:r,score:i,reasons:n[r]})).sort((i,r)=>r.score-i.score||i.i-r.i).slice(0,3).filter(i=>i.score>0)}var gt=595.28,Ae=841.89,pe=48,he=15.5,ka=new Map([["\u2014","\\226"],["\u2013","\\226"],["\u2018","\\221"],["\u2019","\\222"],["\u201C","\\223"],["\u201D","\\224"],["\u2026","\\205"],["\u2022","\\225"],["\xB7","\\267"]]);function Sa(e){return String(e??"").normalize("NFKD").replace(/[\u2014\u2013\u2018\u2019\u201C\u201D\u2026\u2022\u00b7]/g,t=>ka.get(t)).replace(/[^\x20-\x7E\n]/g,"")}function fe(e){return e.replace(/\(/g,"\\(").replace(/\)/g,"\\)")}function xa(e,t){let a=Sa(e).split(/\s+/).filter(Boolean),s=[],n="";for(let i of a)n?(n+" "+i).length<=t?n+=" "+i:(s.push(n),n=i):n=i;return n&&s.push(n),s.length?s:[""]}function Aa(e){let t=e?new Date(e):new Date,a=s=>String(s).padStart(2,"0");return`${t.getUTCFullYear()}${a(t.getUTCMonth()+1)}${a(t.getUTCDate())}${a(t.getUTCHours())}${a(t.getUTCMinutes())}${a(t.getUTCSeconds())}Z`}function mt(e){let t=Math.floor((Ae-2*pe)/he),a=[],s=[],n=(b,P=11)=>{let H=Math.max(20,Math.floor((gt-2*pe)/(P*.514))),D=xa(b,H),p=`${P}:${D.join(" ")}`;for(let y of D)s.length>=t&&(a.push(s),s=[]),s.push({text:y,size:P,para:p})},i=()=>{s.length>=t&&(a.push(s),s=[]),s.push({text:"",size:11})};n("NTOMA TAILOR DESIGN SHEET",17),i();for(let b of e.lines)n(b);i(),n("Visual references",12);let r=(e.images||[]).filter(b=>b&&b.label);n(r.length?`Images in this design: ${r.map(b=>b.label).join(", ")}. Images stay in the Ntoma app; show them to your tailor on your phone.`:"No images were attached to this design."),i(),n(_,9),n("Measurements must be taken by your tailor before cutting.",9),s.length&&a.push(s);let u=[],d=b=>(u.push(b),u.length),g=d("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>"),h=d("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>"),f=[],S=[];for(let b of a){let P="",H=Ae-pe,D=0;for(;D<b.length;){let p=b[D];if(!p.text){D+=1,H-=he;continue}let y=H,m=0,$=D;for(;$<b.length&&b[$].para===p.para&&b[$].text;){let T=b[$],F=T.size>=12?"F2":"F1";m===0?P+=`BT /${F} ${T.size} Tf ${pe} ${y.toFixed(2)} Td (${fe(T.text)}) Tj`:P+=` 0 ${(-he).toFixed(2)} Td (${fe(T.text)}) Tj`,m+=1,$+=1}P+=` ET
`,H-=he*m,D=$}S.push(d(`<< /Length ${P.length} >>
stream
${P}endstream`))}let x=u.length+a.length+1;for(let b=0;b<a.length;b+=1)f.push(d(`<< /Type /Page /Parent ${x} 0 R /MediaBox [0 0 ${gt.toFixed(2)} ${Ae.toFixed(2)}] /Resources << /Font << /F1 ${g} 0 R /F2 ${h} 0 R >> >> /Contents ${S[b]} 0 R >>`));let w=d(`<< /Type /Pages /Count ${f.length} /Kids [${f.map(b=>`${b} 0 R`).join(" ")}] >>`);if(w!==x)for(let b of f)u[b-1]=u[b-1].replace(`/Parent ${x} 0 R`,`/Parent ${w} 0 R`);let C=d(`<< /Type /Catalog /Pages ${w} 0 R >>`),L=d(`<< /Title (${fe("Ntoma tailor design sheet")}) /Producer (${fe("Ntoma")}) /CreationDate (D:${Aa(e.createdAt)}) >>`),E=`%PDF-1.4
%\xE2\xE3\xCF\xD3
`,Q=[];for(let b=0;b<u.length;b+=1)Q.push(E.length),E+=`${b+1} 0 obj
${u[b]}
endobj
`;let ie=E.length;E+=`xref
0 ${u.length+1}
0000000000 65535 f 
`;for(let b of Q)E+=`${String(b).padStart(10,"0")} 00000 n 
`;E+=`trailer
<< /Size ${u.length+1} /Root ${C} 0 R /Info ${L} 0 R >>
startxref
${ie}
%%EOF`;let re=new Uint8Array(E.length);for(let b=0;b<E.length;b+=1)re[b]=E.charCodeAt(b)&255;return re}function Ie(e){let[t,a]=String(e).split(","),s=/data:([^;]+)/.exec(t)?.[1]||"application/octet-stream",n=atob(a||""),i=new Uint8Array(n.length);for(let r=0;r<n.length;r+=1)i[r]=n.charCodeAt(r);return new Blob([i],{type:s})}async function bt(e,{maxSide:t=1400}={}){if(!e.generated)throw new Error("Generate a preview first.");let a=await new Promise((w,C)=>{let L=new Image;L.onload=()=>w(L),L.onerror=()=>C(new Error("Could not read the preview image.")),L.src=e.generated}),s=Math.min(1,t/Math.max(a.width,a.height)),n=Math.round(a.width*s),i=Math.max(64,Math.round(n*.11)),r=document.createElement("canvas");r.width=n,r.height=a.height*s+i;let u=r.getContext("2d");u.fillStyle="#ffffff",u.fillRect(0,0,r.width,r.height),u.drawImage(a,0,0,n,a.height*s),u.fillStyle="#2b2118",u.fillRect(0,r.height-i,n,i),u.fillStyle="#f6efe4";let d=Math.max(11,Math.round(n*.021));u.font=`600 ${d}px system-ui, sans-serif`;let g=(_+" ntomafashion.app").split(" "),h="",f=[];for(let w of g){let C=h?`${h} ${w}`:w;u.measureText(C).width>n-28?(f.push(h),h=w):h=C}h&&f.push(h);let S=d*1.25,x=r.height-i+(i-f.length*S)/2+d;for(let w of f)u.fillText(w,14,x,n-28),x+=S;return r.toDataURL("image/png")}function yt(e,t){let a=URL.createObjectURL(e),s=document.createElement("a");s.href=a,s.download=t,s.rel="noopener",document.body.appendChild(s),s.click(),s.remove(),setTimeout(()=>URL.revokeObjectURL(a),6e4)}async function vt(e){let t=await bt(e);yt(Ie(t),`ntoma-preview-${Te()}.png`)}async function wt(e){yt(new Blob([e],{type:"application/pdf"}),`ntoma-tailor-sheet-${Te()}.pdf`)}async function Ia(e,{title:t,text:a}={}){if(!navigator.canShare||!navigator.share)return{shared:!1,reason:"This browser cannot open a share sheet."};if(!navigator.canShare({files:e}))return{shared:!1,reason:"This browser cannot share files directly."};try{return await navigator.share({title:t||"Ntoma design",text:a||_,files:e}),{shared:!0}}catch(s){return s.name==="AbortError"?{shared:!1,cancelled:!0}:{shared:!1,reason:"Sharing failed on this device."}}}async function $t(e){let t=[];if(e.generated){let a=await bt(e);t.push(new File([Ie(a)],`ntoma-preview-${Te()}.png`,{type:"image/png"}))}return e.fabric&&t.push(new File([Ie(e.fabric)],"ntoma-fabric.jpg",{type:"image/jpeg"})),t.length?Ia(t,{title:"My Ntoma look"}):{shared:!1,reason:"Nothing to share yet."}}function Te(e=new Date){let t=a=>String(a).padStart(2,"0");return`${e.getFullYear()}${t(e.getMonth()+1)}${t(e.getDate())}-${t(e.getHours())}${t(e.getMinutes())}`}var X=[{id:"adjoa",name:"Adjoa",skin:"#6b4226",hair:"#1d1410",hairstyle:"wrap",outfit:"#7c4a2d",height:"average",build:"curvy"},{id:"esi",name:"Esi",skin:"#8d5a3b",hair:"#241a12",hairstyle:"braids",outfit:"#3f5d4a",height:"tall",build:"slim"},{id:"abena",name:"Abena",skin:"#4a2c1a",hair:"#171008",hairstyle:"afro",outfit:"#8a5a3c",height:"average",build:"full"},{id:"akua",name:"Akua",skin:"#a5714c",hair:"#2a1b12",hairstyle:"locs",outfit:"#4a4a6a",height:"average",build:"athletic"},{id:"ama",name:"Ama",skin:"#5c3823",hair:"#20150e",hairstyle:"wrap",outfit:"#6a4b6e",height:"petite",build:"slim"},{id:"yara",name:"Yara",skin:"#3c2415",hair:"#0f0a06",hairstyle:"braids",outfit:"#7a3b3b",height:"tall",build:"curvy"},{id:"serwaa",name:"Serwaa",skin:"#9a6644",hair:"#26180f",hairstyle:"bun",outfit:"#556b4f",height:"average",build:"average"},{id:"kofi",name:"Kofi",skin:"#6f4529",hair:"#191009",hairstyle:"short",outfit:"#3b4e63",height:"tall",build:"athletic"}];function ee(e){return X.find(t=>t.id===e)||null}function q(e){return`assets/characters/${e}.svg`}var Ce="ntoma.session.v2",St="ntoma.local-designs.v2";function xt(e=window.NTOMA_CONFIG||{}){let{supabaseUrl:t,supabasePublishableKey:a,gatewayUrl:s}=e,n=!!(t&&a),i=null,r=null,u=new Set;function d(){for(let p of u)p(c.session)}function g(p){i=p,l({session:p?{user:p.user,expires_at:p.expires_at}:null});try{p?localStorage.setItem(Ce,JSON.stringify(p)):localStorage.removeItem(Ce)}catch{}h(),d()}function h(){if(clearTimeout(r),!i?.refresh_token)return;let p=Math.max(15e3,(i.expires_at||0)*1e3-Date.now()-6e4);r=setTimeout(()=>w().catch(()=>{}),Math.min(p,55*6e4))}async function f(p,{method:y="GET",body:m,headers:$={},token:T,prefer:F}={}){if(!n)throw new Error("Cloud is not configured.");let O={apikey:a,...$},W=T||i?.access_token;W&&(O.Authorization=`Bearer ${W}`),m!==void 0&&(O["Content-Type"]="application/json"),F&&(O.Prefer=F);let U=await fetch(`${t}${p}`,{method:y,headers:O,body:m===void 0?void 0:JSON.stringify(m)}),ce=await U.text(),M=null;try{M=ce?JSON.parse(ce):null}catch{M=null}if(!U.ok){let da=M?.msg||M?.message||M?.error_description||M?.error||`Request failed (${U.status}).`,me=new Error(da);throw me.status=U.status,me.code=M?.error_code||M?.code,me}return M}async function S(p,y){let m=await f("/auth/v1/token?grant_type=password",{method:"POST",body:{email:p,password:y},prefer:void 0});return g({access_token:m.access_token,refresh_token:m.refresh_token,expires_at:Math.floor(Date.now()/1e3)+(m.expires_in||3600),user:m.user}),m.user}async function x(p,y){let m=await f("/auth/v1/signup",{method:"POST",body:{email:p,password:y}});return m?.access_token?(g({access_token:m.access_token,refresh_token:m.refresh_token,expires_at:Math.floor(Date.now()/1e3)+(m.expires_in||3600),user:m.user}),{user:m.user,needsConfirmation:!1}):{user:null,needsConfirmation:!0}}async function w(){if(!i?.refresh_token)return null;try{let p=await f("/auth/v1/token?grant_type=refresh_token",{method:"POST",body:{refresh_token:i.refresh_token}});return g({access_token:p.access_token,refresh_token:p.refresh_token,expires_at:Math.floor(Date.now()/1e3)+(p.expires_in||3600),user:p.user}),i}catch(p){throw g(null),p}}async function C(){let p=i?.access_token;if(g(null),p)try{await f("/auth/v1/logout",{method:"POST",token:p})}catch{}}async function L(){if(!i)return null;if(i.expires_at*1e3-Date.now()<3e4)try{await w()}catch{return null}return i?.access_token||null}async function E(){if(!n)return null;let p=null;try{p=JSON.parse(localStorage.getItem(Ce)||"null")}catch{p=null}if(!p?.refresh_token)return null;i=p;try{return await w(),c.session}catch{return g(null),null}}async function Q(){let p=await f("/rest/v1/ntoma_designs?select=id,design,assets,created_at&order=created_at.desc");return Promise.all((p||[]).map(async y=>{let m={};return await Promise.all(J.map(async $=>{let T=y.assets?.[$];m[$]=T?await ie(T):null})),{...y.design,id:y.id,createdAt:y.created_at,assetPaths:y.assets||{},...m}}))}async function ie(p,y=3600){try{let m=await f(`/storage/v1/object/sign/ntoma-private/${kt(p)}`,{method:"POST",body:{expiresIn:y}}),$=m?.signedURL||m?.signedUrl;return $?`${t}/storage/v1${$}`:null}catch{return null}}async function re(p,y){let m=await fetch(`${t}/storage/v1/object/ntoma-private/${kt(p)}`,{method:"POST",headers:{apikey:a,Authorization:`Bearer ${i.access_token}`,"Content-Type":y.type||"image/jpeg","x-upsert":"false"},body:y});if(!m.ok){let $=`Upload failed (${m.status}).`;try{let T=await m.json();$=T.message||T.error||$}catch{}throw new Error($)}}async function b(p){return(await fetch(p)).blob()}async function P(p){let y=i?.user;if(!y)throw new Error("Sign in to save to your account.");let m=p.id||crypto.randomUUID(),$=[],T={...p.assetPaths||{}};try{for(let O of J){let W=p[O];if(!W||!String(W).startsWith("data:"))continue;let U=await b(W),ce=U.type==="image/png"?"png":U.type==="image/webp"?"webp":"jpg",M=`${y.id}/${m}/${O}.${ce}`;await re(M,U),T[O]=M,$.push(M)}let F={};for(let O of we)p[O]!==void 0&&(F[O]=p[O]);return p.id?await f(`/rest/v1/ntoma_designs?id=eq.${encodeURIComponent(p.id)}`,{method:"PATCH",body:{design:F,assets:T},prefer:"return=minimal"}):await f("/rest/v1/ntoma_designs",{method:"POST",body:{id:m,user_id:y.id,design:F,assets:T},prefer:"return=minimal"}),m}catch(F){throw $.length&&await fetch(`${t}/storage/v1/object/ntoma-private`,{method:"DELETE",headers:{apikey:a,Authorization:`Bearer ${i.access_token}`,"Content-Type":"application/json"},body:JSON.stringify({prefixes:$})}).catch(()=>{}),F}}async function H(p){let y=Object.values(p.assetPaths||{});if(y.length){let m=await fetch(`${t}/storage/v1/object/ntoma-private`,{method:"DELETE",headers:{apikey:a,Authorization:`Bearer ${i?.access_token}`,"Content-Type":"application/json"},body:JSON.stringify({prefixes:y})});if(!m.ok)throw new Error(`Could not delete the photos (${m.status}).`)}await f(`/rest/v1/ntoma_designs?id=eq.${encodeURIComponent(p.id)}`,{method:"DELETE"})}async function D(p){let y={};for(let m of we)p[m]!==void 0&&(y[m]=p[m]);y.favourite=!!p.favourite,await f(`/rest/v1/ntoma_designs?id=eq.${encodeURIComponent(p.id)}`,{method:"PATCH",body:{design:y},prefer:"return=minimal"})}return{enabled:n,supabaseUrl:t,gatewayUrl:s,get session(){return i},get user(){return i?.user||null},onAuthChange(p){return u.add(p),()=>u.delete(p)},signIn:S,signUp:x,signOut:C,refresh:w,restore:E,accessToken:L,listDesigns:Q,saveDesign:P,deleteDesign:H,setFavourite:D,signedUrl:ie}}function kt(e){return String(e).split("/").map(encodeURIComponent).join("/")}function R(){try{let e=JSON.parse(localStorage.getItem(St)||"[]");return Array.isArray(e)?e:[]}catch{return[]}}function Le(e){try{return localStorage.setItem(St,JSON.stringify(e)),{ok:!0}}catch{return{ok:!1,reason:"Your browser storage is full. Delete an old design or sign in to keep designs in the cloud."}}}function At(e){let t=R(),a={...e,id:e.id||`local-${crypto.randomUUID()}`,createdAt:e.createdAt||new Date().toISOString()},s=t.findIndex(i=>i.id===a.id);s>=0?t[s]=a:t.unshift(a);let n=Le(t);return n.ok||v(n.reason,"error"),n}function It(e){let t=R().filter(a=>a.id!==e);return Le(t),t}function Tt(e,t){let a=R(),s=a.find(n=>n.id===e);return s&&(s.favourite=t),Le(a),a}function Lt({baseUrl:e,getToken:t}){async function a(s,n,{signal:i}={}){let r=await t();if(!r){let f=new Error("Please sign in to create AI previews.");throw f.code="auth_required",f}let u=new AbortController,d=setTimeout(()=>u.abort(),9e4);i&&i.addEventListener("abort",()=>u.abort(),{once:!0});let g;try{g=await fetch(`${e}${s}`,{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${r}`},body:JSON.stringify(n),signal:u.signal})}catch(f){throw clearTimeout(d),f.name==="AbortError"?te("timeout"):te("network")}clearTimeout(d);let h=null;try{h=await g.json()}catch{h=null}if(!g.ok){let f=h?.code,S=te(f,g.status,h?.error);throw S.status=g.status,S.retryAfter=Number(g.headers.get("retry-after")||0)||null,S}return h}return{call:a,analyseFabric({fabricDataUrl:s,consent:n}){return a("/api/analyze-fabric",{consent:!!n,fabric:s})},generate({payload:s}){return a("/api/try-on",s)}}}var Ct={auth_required:"Please sign in to create AI previews.",session_expired:"Your session expired. Sign in again to continue.",account_locked:"This account is locked for deletion, so new previews are paused.",quota_user:"You have used today\u2019s previews for this account. Try again after midnight UTC.",quota_global:"Ntoma has hit its daily AI allowance. Please try again later.",concurrency:"A preview is already being created. Wait for it to finish, then try again.",busy:"A preview is already being created. Give it a moment.",image_rejected:"One of your photos could not be read safely. Try a JPG, PNG or WebP under 8 MB.",consent_required:"Please confirm consent before sending photos for a preview.",invalid_request:"Some design choices were not recognised. Adjust them and try again.",provider_error:"The image service could not finish this preview. Your fabric was not changed. Try again.",model_unavailable:"The image service is unavailable right now. Please try again later.",misconfigured:"AI previews are not configured on the server. This is a setup issue, not your photos.",cors:"This site is not allowed to call the AI service from here.",network:"Could not reach Ntoma. Check your connection and try again.",timeout:"The preview took too long. Try again \u2014 it may be busy.",unknown:"Something went wrong creating the preview. Nothing was saved."};function te(e,t,a){let s=Ct[e]?e:t===401?"session_expired":t===429?"quota_user":"unknown",n=new Error(Ct[s]);return n.code=e||s,s==="unknown"&&a&&(n.detail=String(a).slice(0,200)),n}function k(e,t,{cls:a="",loading:s="lazy",sizes:n}={}){let i=De(e);return i?`<img src="${i}" alt="${o(t)}" class="${o(a)}" loading="${o(s)}" decoding="async" ${n?`sizes="${o(n)}"`:""}>`:`<div class="img-fallback" role="img" aria-label="${o(t)} \u2014 image unavailable">Image unavailable</div>`}function Et(e){let t=new Date(e).getTime();if(!Number.isFinite(t))return"";let a=Date.now()-t,s=Math.round(a/6e4);if(s<1)return"just now";if(s<60)return`${s} min ago`;let n=Math.round(s/60);if(n<24)return`${n} h ago`;let i=Math.round(n/24);return i<30?`${i} d ago`:new Date(e).toLocaleDateString(void 0,{day:"numeric",month:"short",year:"numeric"})}function Mt(e,t){let a=s=>{let n=s.target.closest("[data-action]");if(!n||!e.contains(n)||s.target.closest("[data-stop]")&&!s.target.closest("[data-stop]").contains(n))return;let{dataset:i}=n;n.disabled||(n.tagName==="A"&&n.getAttribute("href")==="#"&&s.preventDefault(),t(i.action,i,s,n))};return e.addEventListener("click",a),()=>e.removeEventListener("click",a)}function Nt(e,t){let a=s=>{let n=s.target.closest("[data-input]");!n||!e.contains(n)||t(n.dataset.input,n.dataset,s,n)};return e.addEventListener("input",a),e.addEventListener("change",a),()=>{e.removeEventListener("input",a),e.removeEventListener("change",a)}}function Ot(e){let t=!!e.session?.user;return`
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
  </header>`}function _t(e){return`
  <nav class="bottomnav" aria-label="Primary">
    ${[["home","Home","home"],["discover","Discover","grid"],["create","Create","spark"],["saved","Saved","heart"],["account","You","person"]].map(([a,s,n])=>`
      <button class="tab ${e.page===a||a==="create"&&["style","fabric","character","create"].includes(e.page)?"active":""}"
        data-action="nav" data-page="${a}" aria-current="${e.page===a?"page":"false"}">
        <span class="tab-icon" aria-hidden="true">${Ta[n]}</span>
        <span class="tab-label">${s}</span>
      </button>`).join("")}
  </nav>`}var Ta={home:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',grid:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',spark:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3l1.9 5.4L19 10l-5.1 1.6L12 17l-1.9-5.4L5 10l5.1-1.6z"/><path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/></svg>',heart:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 20s-7-4.6-7-9.5A4 4 0 0 1 12 7a4 4 0 0 1 7 3.5C19 15.4 12 20 12 20z"/></svg>',person:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5S20 17 20 21"/></svg>'};function Pt({compact:e=!1}={}){return`<p class="ai-notice" role="note"><span class="ai-dot" aria-hidden="true">\u2726</span> ${o(_)}${e?"":'<span class="ai-notice-extra">AI can change faces, proportions and print placement. Always check the original photo beside the result.</span>'}</p>`}function Dt(e){return e.toast?`<div class="toast-region" role="status" aria-live="polite">
    <div class="toast toast-${o(e.toast.tone)}">${o(e.toast.message)}
      <button class="toast-close" data-action="dismiss-toast" aria-label="Dismiss message">\xD7</button>
    </div>
  </div>`:'<div class="toast-region" role="status" aria-live="polite"></div>'}function Ft(e){return e.busy?`<div class="busy" role="status" aria-live="assertive" aria-busy="true">
    <div class="busy-card">
      <div class="spinner" aria-hidden="true"></div>
      <p>${o(e.busy)}</p>
      <p class="small">Keep this screen open. Your photo is only sent to Cloudflare Workers AI with your consent.</p>
    </div>
  </div>`:""}function Rt(e){return`<div class="character-strip" role="radiogroup" aria-label="Choose a Ntoma character">
    ${X.map(t=>`
      <button class="character-chip ${e===t.id?"selected":""}" role="radio" aria-checked="${e===t.id}"
        data-action="pick-character" data-id="${o(t.id)}">
        ${k(q(t.id),`${t.name}, a fictional Ntoma model`,{cls:"character-img"})}
        <span>${o(t.name)}</span>
      </button>`).join("")}
  </div>`}function Ee(e,t="sm"){let a=e.generated||e.fabric;return a?k(a,`${I(e.styleId).name} preview`,{cls:`thumb ${t}`}):`<div class="thumb-art ${t}" aria-hidden="true">${B(e.styleId)}</div>`}function Me(e,{active:t,action:a,dataKey:s="value"}={}){return`<div class="chips" role="group">
    ${e.map(n=>`<button class="chip ${t===n?"active":""}" data-action="${o(a)}" data-${s}="${o(n)}" aria-pressed="${t===n}">${o(n)}</button>`).join("")}
  </div>`}function Bt(e=6){return`<div class="feed" aria-hidden="true">${Array.from({length:e}).map(()=>'<div class="skeleton-card"><div class="skeleton"></div></div>').join("")}</div>`}function Z({icon:e="\u2661",title:t,body:a,action:s}){return`<div class="empty">
    <div class="empty-icon" aria-hidden="true">${e}</div>
    <h2>${o(t)}</h2>
    <p>${o(a)}</p>
    ${s||""}
  </div>`}function jt(){return`<footer class="site-footer">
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
  </footer>`}function ae(e,t,{title:a,help:s,useKey:n}={}){let i=e[t];return`<div class="card fabric-slot">
    <div class="fabric-slot-head">
      <h3>${o(a)}</h3>
      ${i?'<span class="pill pill-ok">Added</span>':'<span class="pill">Optional</span>'}
    </div>
    <p class="small">${o(s)}</p>
    ${i?`<div class="fabric-preview">
            ${k(i,a,{cls:"fabric-img"})}
            <div class="fabric-actions">
              <label class="btn btn-secondary btn-sm">
                Change photo
                <input type="file" accept="image/jpeg,image/png,image/webp" data-input="pick-image" data-key="${o(t)}" hidden>
              </label>
              <button class="btn btn-ghost btn-sm" data-action="remove-asset" data-key="${o(t)}">Remove</button>
            </div>
          </div>`:`<label class="uploader">
            <span class="uploader-icon" aria-hidden="true">\uFF0B</span>
            <span><strong>Add fabric photo</strong><small>JPG, PNG or WebP \xB7 up to 12 MB</small></span>
            <input type="file" accept="image/jpeg,image/png,image/webp" data-input="pick-image" data-key="${o(t)}" hidden>
          </label>`}
    ${n?`<label class="field"><span>Use this fabric for</span>
            <select data-input="set-field" data-field="${o(n)}">
              ${["Top","Skirt or trousers","Sleeves","Border or trim","Whole outfit"].map(r=>`<option ${e[n]===r?"selected":""}>${o(r)}</option>`).join("")}
            </select></label>`:""}
  </div>`}function Ut(e){let t=e.catalogue.slice(0,4);return`<main id="main" class="wrap page page-home">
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
      ${t.length?`<div class="feed feed-home">${t.map(Ne).join("")}</div>`:`<div class="card notice-card"><p><strong>The catalogue is still being verified.</strong> Ntoma only shows outfit photographs whose reuse rights and source we can evidence. A designer-uploaded catalogue is built and ready; it fills as makers publish their own looks.</p><button class="btn btn-secondary btn-sm" data-action="nav" data-page="discover">See what's available</button></div>`}
    </section>

    <section class="characters-teaser">
      <div class="section-head">
        <p class="eyebrow">Nobody has to see your photo</p>
        <h2>Choose a Ntoma character</h2>
        <p class="sub">Eight fictional models in a range of skin tones and body shapes, drawn for Ntoma. No real person's face is used or scraped.</p>
      </div>
      <div class="character-row">
        ${X.slice(0,6).map(a=>`<figure class="character-fig">${k(q(a.id),`${a.name}, a fictional Ntoma model`)}<figcaption>${o(a.name)}</figcaption></figure>`).join("")}
      </div>
      <button class="btn btn-primary" data-action="start-design">Design with a character</button>
    </section>

    <section class="styles-teaser">
      <div class="section-head">
        <p class="eyebrow">Ghana-inspired collection</p>
        <h2>14 styles to make your own</h2>
      </div>
      <div class="styles-mini">
        ${["kaba-slit","kaftan","evening-gown","smock-inspired","two-piece","a-line-gown"].map(a=>{let s=I(a);return`<button class="style-mini" data-action="start-style" data-style="${o(a)}">
              <span class="style-mini-art">${B(s)}</span>
              <strong>${o(s.name)}</strong>
            </button>`}).join("")}
      </div>
    </section>
  </main>`}function Ne(e){let t=e.match==="verified-exact"?'<span class="badge badge-verified">Verified exact</span>':e.match==="designer-submitted"?'<span class="badge badge-maker">Maker</span>':e.match==="verified-open"?'<span class="badge badge-open">Open licence</span>':'<span class="badge">Inspiration</span>';return`<article class="look-card">
    <button class="look-image" data-action="open-look" data-id="${o(e.id)}" aria-label="Open ${o(e.title)}">
      ${k(e.image.src,e.image.alt,{cls:"look-img",sizes:"(max-width:640px) 50vw, 260px"})}
      ${t}
    </button>
    <div class="look-meta">
      <strong>${o(e.title)}</strong>
      <span>${o(e.designer)}${e.place?` \xB7 ${o(e.place)}`:""}</span>
      <button class="icon-btn" data-action="like-look" data-id="${o(e.id)}" aria-label="Like ${o(e.title)}" aria-pressed="false">\u2661</button>
    </div>
  </article>`}var Ca=["All","Traditional","Bridal","Church","Work","Occasion","Everyday"],La=["All","Dress","Two-piece","Top","Bottom","Outerwear"];function Ht(e){let{looks:t,source:a,blocked:s}={looks:_a(e),source:e.catalogueSource,blocked:e.catalogueError};return`<main id="main" class="wrap page">
    ${G("Discover","Real looks, with their sources","Outfits from makers who listed them, and openly licensed cloth photography. Tap any look for its source and licence. Ntoma never hotlinks or hides where an image came from.")}

    <div class="filterbar" role="group" aria-label="Filter looks">
      <div class="filter-scroll">
        ${Me(Ca,{active:e.feedFilter.occasion,action:"filter-occasion"})}
      </div>
      <div class="row-between">
        <label class="field inline">
          <span class="sr-only">Search looks</span>
          <input type="search" placeholder="Search kaba, kente, gown\u2026" value="${o(e.feedFilter.q)}" data-input="filter-q">
        </label>
        <span class="small muted">${t.length} look${t.length===1?"":"s"}</span>
      </div>
      <div class="filter-scroll">${Me(La,{active:e.feedFilter.garment,action:"filter-garment"})}</div>
    </div>

    <div class="match-cta card card-tint">
      <div>
        <h2>Have fabric already?</h2>
        <p>Photograph the cloth and we will compare it with catalogue looks. Only looks with confirmed cloth identity are ever labelled a verified exact match.</p>
      </div>
      <button class="btn btn-primary" data-action="nav" data-page="match">Match my fabric</button>
    </div>

    ${e.catalogueStatus==="loading"?Bt(6):""}
    ${e.catalogueStatus==="ready"&&t.length?`<div class="feed">${t.map(Ne).join("")}</div>`:""}
    ${e.catalogueStatus==="ready"&&!t.length?Z({icon:"\u25C7",title:"No looks match those filters",body:"Try \u201CAll\u201D or clear the search. The catalogue grows as makers publish their own outfits.",action:'<button class="btn btn-secondary" data-action="clear-filters">Clear filters</button>'}):""}
    ${e.catalogueStatus==="error"?Z({icon:"!",title:"The catalogue could not load",body:s||"Check your connection and try again.",action:'<button class="btn btn-secondary" data-action="reload-catalogue">Try again</button>'}):""}

    <p class="source-note">
      ${a==="live"?"Listings are published by their makers to Ntoma. Rights are declared at upload and can be withdrawn at any time.":a==="static"?"Showing the bundled, reviewed snapshot. Publisher-submitted listings appear once the catalogue table is live.":"Catalogue unavailable."}
      ${s?` <strong>${o(s)}</strong>`:""}
    </p>
  </main>`}function Yt(e){let t=e.design,a=e.match;return`<main id="main" class="wrap page">
    ${G("Fabric match","Find looks in the same cloth","We compare the photo with catalogue looks using a simple, explainable colour-and-pattern signature. It can be wrong about folds, lighting and scale \u2014 so a match is only \u201Cverified exact\u201D when the cloth identity itself was confirmed.")}
    <div class="two-col">
      <div>
        ${ae(t,"fabric",{title:"Your fabric photo",help:"Lay the cloth flat or hold it evenly lit. Include enough of the repeat pattern to see the motif."})}
        <div class="card">
          <h3>Permission</h3>
          <label class="check">
            <input type="checkbox" data-input="toggle-match-consent" ${t.matchConsent?"checked":""}>
            <span>I agree to compare this fabric photo with Ntoma's catalogue. The photo is processed in my browser; only a numeric signature is stored with the result.</span>
          </label>
          <button class="btn btn-primary btn-block" data-action="run-match" ${t.fabric?"":"disabled"} ${t.matchConsent?"":"disabled"}>
            ${a?.status==="ok"?"Match again":"Compare with catalogue"}
          </button>
          <p class="small muted">${o(Ve)}</p>
        </div>
      </div>
      <div>
        ${Ea(e)}
      </div>
    </div>
    <div class="sticky-actions">
      <button class="btn btn-secondary" data-action="nav" data-page="discover">Back to discover</button>
      <button class="btn btn-primary" data-action="design-from-fabric">Design my own version</button>
    </div>
  </main>`}function Ea(e){let t=e.match;if(!t)return`<div class="card placeholder-card">
      <h3>No comparison yet</h3>
      <p class="small">Add a fabric photo and agree to the comparison. Results show three honest states:</p>
      <ul class="legend">
        <li><span class="dot dot-verified"></span><strong>Verified exact match</strong> \u2014 cloth identity confirmed with the maker/distributor.</li>
        <li><span class="dot dot-unverified"></span><strong>Visually similar \u2014 unverified</strong> \u2014 looks alike; not proven to be the same cloth.</li>
        <li><span class="dot dot-none"></span><strong>No exact match found</strong> \u2014 nothing close in the catalogue.</li>
      </ul>
    </div>`;if(t.status==="error")return`<div class="card notice-card"><h3>Could not compare</h3><p>${o(t.reason)}</p></div>`;let a=t.results.some(n=>n.band==="verified-exact"),s=t.results.filter(n=>n.band!=="verified-exact");return`<div class="card">
      <div class="match-summary band-${o(t.best?.band||"no-close-match")}">
        <strong>${o(t.best?ue[t.best.band]:"No exact match found")}</strong>
        <p>${o(t.summary)}</p>
      </div>
      ${a?`<h3 class="mt">Verified exact matches</h3>
             <div class="result-list">${t.results.filter(n=>n.band==="verified-exact").map(Gt).join("")}</div>`:'<p class="small note-none">No verified exact match was found. The looks below are leads only.</p>'}
      ${s.length&&!a?`<h3 class="mt">Visually similar \u2014 unverified</h3><div class="result-list">${s.map(Gt).join("")}</div>`:""}
      <p class="small muted">Compared ${t.compared} look${t.compared===1?"":"s"}${t.skipped?`; ${t.skipped} had no comparable image`:""}. Signature version ${o(t.algorithm)}. Similarity is a visual ranking, not a probability that the cloth is identical.</p>
    </div>`}function Gt(e){return`<div class="result-row">
    ${k(e.look.image.src,e.look.image.alt,{cls:"result-img"})}
    <div class="result-body">
      <strong>${o(e.look.title)}</strong>
      <span class="small">${o(e.look.designer)} \xB7 ${o(e.look.rights.licence)}</span>
      <span class="band-tag band-${o(e.band)}">${o(e.bandLabel)}</span>
      <details class="why"><summary>Why this result?</summary><p class="small">${o(e.bandExplanation)}</p><p class="small">Colour-and-pattern similarity ${(e.score*100).toFixed(0)}%.</p></details>
      <div class="row-actions">
        <button class="btn btn-secondary btn-sm" data-action="open-look" data-id="${o(e.look.id)}">See details</button>
        <button class="btn btn-primary btn-sm" data-action="use-look-style" data-id="${o(e.look.id)}">Design like this</button>
      </div>
    </div>
  </div>`}function qt(e,t){if(!t)return"";let a=(t.styles||[]).map(s=>I(s).name).join(", ");return`<div class="sheet-backdrop" data-action="close-sheet">
    <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="look-title" data-stop>
      <button class="sheet-close" data-action="close-sheet" aria-label="Close">\xD7</button>
      <div class="sheet-media">${k(t.image.src,t.image.alt,{cls:"sheet-img",loading:"eager"})}</div>
      <div class="sheet-body">
        <span class="band-tag band-${o(t.match)}">${o(Na(t.match))}</span>
        <h2 id="look-title">${o(t.title)}</h2>
        <p class="sub">${o(t.designer)}${t.place?` \xB7 ${o(t.place)}`:""}</p>
        ${t.occasions?.length?`<p class="small">Occasions: ${o(t.occasions.join(", "))}</p>`:""}
        ${t.garmentTypes?.length?`<p class="small">Garment: ${o(t.garmentTypes.join(", "))}</p>`:""}
        ${Ma(t)?'<p class="small muted">Illustrated house look \u2014 drawn by Ntoma, not a photograph of a real garment or a real person.</p>':""}
        ${a?`<p class="small">Ntoma styles: ${o(a)}</p>`:""}
        <div class="rights-box">
          <h3>Image rights &amp; source</h3>
          <p class="small"><strong>Licence:</strong> ${o(t.rights.licence)}</p>
          <p class="small"><strong>Credit:</strong> ${o(t.rights.credit)}</p>
          <p class="small"><strong>Source:</strong> <a href="${o(t.rights.source)}" target="_blank" rel="noopener noreferrer">${o(Oa(t.rights.source))}</a></p>
          ${t.rights.verifiedAt?`<p class="small"><strong>Rights verified:</strong> ${o(t.rights.verifiedAt)}</p>`:""}
          ${t.match==="verified-exact"?`<p class="small"><strong>Print identity:</strong> confirmed against the maker's cloth record.</p>`:'<p class="small"><strong>Print identity:</strong> not confirmed. This is inspiration, not proof of the same cloth.</p>'}
        </div>
        <div class="sheet-actions">
          <button class="btn btn-primary" data-action="try-this-look" data-id="${o(t.id)}">Try this style on</button>
          <button class="btn btn-secondary" data-action="use-look-style" data-id="${o(t.id)}">Design a look like this</button>
          <button class="btn btn-secondary" data-action="like-look" data-id="${o(t.id)}" aria-pressed="${Qt(e,t.id)}">${Qt(e,t.id)?"\u2665 Saved":"\u2661 Save to favourites"}</button>
        </div>
        <p class="small muted">Ntoma does not host or copy unlicensed photography. If you own an image here and want it removed, use Support and it will be unpublished.</p>
      </div>
    </div>
  </div>`}function Ma(e){return!!(e&&/Ntoma original illustration/i.test(String(e.rights?.licence||"")))}function Na(e){return{"verified-exact":"Verified exact print match","verified-open":"Openly licensed photograph","designer-submitted":"Submitted by the maker","generated-inspiration":"Inspiration"}[e]||"Inspiration"}function Oa(e){try{let t=new URL(e);return`${t.host}${t.pathname==="/"?"":t.pathname}`.slice(0,60)}catch{return e}}function Qt(e,t){return e.designs.some(a=>a.likedLookIds?.includes(t))}function G(e,t,a){return`<div class="page-head">
    <p class="eyebrow">${o(e)}</p>
    <h1>${o(t)}</h1>
    ${a?`<p class="sub">${o(a)}</p>`:""}
  </div>`}function _a(e){let{occasion:t,garment:a,q:s}=e.feedFilter,n=s.trim().toLowerCase();return e.catalogue.filter(i=>!(t!=="All"&&!(i.occasions||[]).includes(t)||a!=="All"&&!(i.garmentTypes||[]).includes(a)||n&&![i.title,i.designer,...i.styles||[],...i.fabricFamilies||[],...i.occasions||[]].join(" ").toLowerCase().includes(n)))}var Vt=[["style","Style"],["fabric","Fabric"],["character","Model"],["create","Preview"]];function ge(e){let t=Vt.findIndex(([a])=>a===e);return`<nav class="step-rail" aria-label="Design steps">
    ${Vt.map(([a,s],n)=>`
      <button class="step ${a===e?"active":""} ${n<t?"done":""}"
        data-action="nav" data-page="${a}" ${n>t+0?'aria-disabled="true" tabindex="-1"':""}>
        <span class="step-num">${n<t?"\u2713":n+1}</span><span>${s}</span>
      </button>`).join('<span class="step-line" aria-hidden="true"></span>')}
  </nav>`}function Wt(e){let t=e.design,a=e.recommendAnswers||{},s=e.suggestions||[];return`<main id="main" class="wrap page">
    ${ge("style")}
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
            <select data-input="set-recommend" data-key="occasion">${lt.map(n=>`<option ${a.occasion===n?"selected":""}>${o(n)}</option>`).join("")}</select>
          </label>
          <label class="field"><span>Fabric type</span>
            <select data-input="set-recommend" data-key="fabric">${dt.map(n=>`<option ${a.fabric===n?"selected":""}>${o(n)}</option>`).join("")}</select>
          </label>
          <label class="field"><span>Does it stretch?</span>
            <select data-input="set-recommend" data-key="stretch">${ut.map(n=>`<option ${a.stretch===n?"selected":""}>${o(n)}</option>`).join("")}</select>
          </label>
          <label class="field"><span>Preferred fit</span>
            <select data-input="set-recommend" data-key="fit">${xe.map(n=>`<option ${a.fit===n?"selected":""}>${o(n)}</option>`).join("")}</select>
          </label>
          <label class="field"><span>Outfit preference</span>
            <select data-input="set-recommend" data-key="garment">${pt.map(n=>`<option ${a.garment===n?"selected":""}>${o(n)}</option>`).join("")}</select>
          </label>
          <label class="field"><span>Preferred sleeves</span>
            <select data-input="set-recommend" data-key="sleeve">${ht.map(n=>`<option ${a.sleeve===n?"selected":""}>${o(n)}</option>`).join("")}</select>
          </label>
        </div>
        <button class="btn btn-secondary" data-action="suggest-styles">Suggest styles</button>
        ${s.length?`<div class="suggestions">${s.map(({i:n,reasons:i})=>{let r=Y[n];return`<button class="suggestion" data-action="pick-style" data-style="${o(r.id)}" data-apply-sleeve="${o(a.sleeve||"")}">
                    <span class="suggestion-art">${B(r)}</span>
                    <span><strong>${o(r.name)}</strong><small>${o(i.slice(0,2).join(" \xB7 ")||"An idea from our collection")}</small></span>
                  </button>`}).join("")}</div>`:""}
      </details>
    </section>

    <div class="chips" role="group" aria-label="Filter by occasion">
      ${Pa.map(n=>`<button class="chip ${e.styleFilter===n?"active":""}" data-action="filter-styles" data-value="${o(n)}">${o(n)}</button>`).join("")}
    </div>

    <div class="style-grid">
      ${Y.filter(n=>e.styleFilter==="All"||n.tags.includes(e.styleFilter)).map(n=>Da(n,t.styleId===n.id)).join("")}
    </div>

    <div class="sticky-actions">
      <button class="btn btn-ghost" data-action="nav" data-page="home">Cancel</button>
      <button class="btn btn-primary" data-action="nav" data-page="fabric">Next: fabric \u2192</button>
    </div>
  </main>`}var Pa=["All","Traditional","Bridal","Church","Work","Occasion","Everyday"];function Da(e,t){return`<button class="style-card ${t?"selected":""}" data-action="pick-style" data-style="${o(e.id)}" aria-pressed="${t}">
    <span class="style-card-art">${B(e)}</span>
    <span class="style-card-body">
      <strong>${o(e.name)}</strong>
      <span class="small">${o(e.blurb)}</span>
      <span class="tag-row">${e.tags.slice(0,2).map(a=>`<span class="tag">${o(a)}</span>`).join("")}</span>
    </span>
    ${t?'<span class="style-check" aria-hidden="true">\u2713</span>':""}
  </button>`}function Kt(e){let t=e.design;return`<main id="main" class="wrap page">
    ${ge("fabric")}
    <div class="page-head">
      <p class="eyebrow">Step 2 \xB7 Fabric</p>
      <h1>Add your fabric</h1>
      <p class="sub">One photo of your main cloth is enough. Lace, lining or trim can be added as extra fabrics and placed on a specific part of the outfit.</p>
    </div>
    <div class="two-col">
      <div>
        ${ae(t,"fabric",{title:"Main fabric",help:"Lay it flat and smooth, in daylight if possible. Show enough repeats of the pattern to see the motif."})}
        ${e.fabricColours?.length?`<div class="card">
              <h3>Colours we can see</h3>
              <p class="small">A visual aid from your photo \u2014 not fabric identification.</p>
              <div class="swatches">${e.fabricColours.map(a=>`<span class="swatch" style="background:${o(a.hex)}" title="${o(a.hex)}"><span class="sr-only">${o(a.hex)}</span></span>`).join("")}</div>
            </div>`:""}
        ${Fa(t)}
      </div>
      <aside>
        ${Ra(t)}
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
  </main>`}function Fa(e){return`<details class="card extras" ${z.some(t=>e[t.key])?"open":""}>
    <summary><h3>Add more fabrics <span class="pill">Optional</span></h3>
      <p class="small">Up to three more: lace, plain fabric, or a contrasting print. Say where each one goes.</p>
    </summary>
    ${z.map(t=>ae(e,t.key,{title:t.label,help:t.help,useKey:t.useKey})).join("")}
  </details>`}function Ra(e){return`<div class="card">
    <p class="eyebrow">Optional AI fabric analysis</p>
    <h3>Explore your fabric</h3>
    <p class="small">${o(qe)}</p>
    <label class="check">
      <input type="checkbox" data-input="toggle-fabric-analysis-consent" ${e.fabricAnalysisConsent?"checked":""}>
      <span>I agree to send this fabric photo to Cloudflare Workers AI for analysis.</span>
    </label>
    <button class="btn btn-secondary btn-block" data-action="analyse-fabric"
      ${e.fabric?"":"disabled"} ${e.fabricAnalysisConsent?"":"disabled"}>
      ${e.fabricAnalysisStatus==="working"?"Analysing\u2026":"Analyse fabric photo"}
    </button>
    ${e.fabricAnalysisStatus==="error"?`<p class="inline-error" role="alert">${o(e.fabricAnalysisError||"Analysis failed.")}</p>`:""}
    ${e.fabricAnalysis?`<div class="notice"><strong>AI visual observations \u2014 please check them</strong><p class="prewrap">${o(e.fabricAnalysis)}</p>
           <button class="btn btn-ghost btn-sm" data-action="clear-fabric-analysis">Clear</button></div>`:""}
  </div>`}function Zt(e){let t=e.design,a=ee(t.characterId);return`<main id="main" class="wrap page">
    ${ge("character")}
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
            ${Rt(t.characterId)}
            ${a?`<div class="character-detail">
                    ${k(q(a.id),`${a.name}, a fictional Ntoma model`,{cls:"character-hero"})}
                    <div>
                      <h3>${o(a.name)}</h3>
                      <p class="small">Height: ${o(a.height)} \xB7 Build: ${o(a.build)}. These proportions are fixed and shown honestly; the preview will not reshape them.</p>
                      <label class="check"><input type="checkbox" data-input="toggle-character-consent" ${t.characterConsent?"checked":""}><span>${o(Ke)}</span></label>
                    </div>
                  </div>`:'<p class="small muted">Pick a character to continue.</p>'}
          </section>`:Ba(t)}

    <div class="sticky-actions">
      <button class="btn btn-secondary" data-action="nav" data-page="fabric">\u2190 Fabric</button>
      <button class="btn btn-primary" data-action="nav" data-page="create"
        ${t.characterMode==="character"?!t.characterId||!t.characterConsent?"disabled":"":!t.photo||!t.photoConsent?"disabled":""}>
        Next: preview \u2192
      </button>
    </div>
  </main>`}function Ba(e){return`<section class="card">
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
        <span>${o(We)}</span>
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
  </section>`}function zt(e){let t=e.design,a=I(t.styleId),s=ee(t.characterId),n=ja(t);return`<main id="main" class="wrap page">
    ${ge("create")}
    <div class="page-head">
      <p class="eyebrow">Step 4 \xB7 Preview</p>
      <h1>Your look, imagined</h1>
      <p class="sub">Check the choices below, then generate. Nothing is sent until you tap the button.</p>
    </div>
    <div class="create-grid">
      <div class="preview-column">
        <div class="result-box" id="result-box">
          ${Ua(e,t,a)}
        </div>
        ${Ga(e,t,n)}
      </div>
      <aside class="summary-column">
        ${Ha(t,a,s)}
        ${Ya(t)}
        ${qa(t)}
      </aside>
    </div>
    <div class="sticky-actions">
      <button class="btn btn-secondary" data-action="nav" data-page="character">\u2190 Model</button>
      <button class="btn btn-primary" data-action="generate" ${n.length||t.generationStatus==="working"?"disabled":""}>
        ${t.generationStatus==="working"?"Creating your preview\u2026":t.generated?"Generate again \u2728":"Generate preview \u2728"}
      </button>
    </div>
  </main>`}function ja(e){let t=[];return e.fabric||t.push("Add a fabric photo."),e.characterMode==="character"&&(!e.characterId||!e.characterConsent)&&t.push("Choose and confirm a character."),e.characterMode==="photo"&&(!e.photo||!e.photoConsent)&&t.push("Add your photo and confirm consent."),t}function Ua(e,t,a){return t.generationStatus==="working"?`<div class="generating" role="status" aria-live="polite">
      <div class="spinner" aria-hidden="true"></div>
      <h3>Creating your preview\u2026</h3>
      <p class="small">This usually takes 5\u201320 seconds. You are limited to a few previews per day.</p>
      <div class="progress-med"><span></span></div>
    </div>`:t.generated?`<figure class="result-figure">
      <div class="result-badge">AI-generated</div>
      ${k(t.generated,"AI-generated preview of your outfit",{cls:"result-img-lg",loading:"eager"})}
      <figcaption>${o(_)}</figcaption>
    </figure>`:`<div class="sample">
    <div class="sample-art" aria-hidden="true">${B(a)}</div>
    <p class="eyebrow">Style illustration, not a try-on</p>
    <h3>${o(a.name)}</h3>
    <p class="small">${o(a.blurb)}</p>
    <p class="small muted">Your AI preview will appear here.</p>
  </div>`}function Ga(e,t,a){return`<div class="card gen-controls">
    ${t.generationStatus==="error"?`<div class="inline-error" role="alert"><strong>Preview failed.</strong> ${o(t.generationError)}
      <button class="btn btn-ghost btn-sm" data-action="generate">Try again</button></div>`:""}
    ${a.length?`<p class="small muted">Before generating: ${o(a.join(" "))}</p>`:""}
    <div class="row-between">
      <label class="field inline"><span>View</span>
        <select data-input="set-field" data-field="view">${de.map(s=>`<option ${t.view===s?"selected":""}>${o(s)}</option>`).join("")}</select>
      </label>
      <span class="small muted">Side and back views are AI interpretations and can invent details.</span>
    </div>
    ${t.generated?Qa(t):""}
    ${t.generated?`<div class="result-actions">
      <button class="btn btn-secondary btn-sm" data-action="download-preview">Download labelled PNG</button>
      <button class="btn btn-secondary btn-sm" data-action="share-design">Share</button>
      <button class="btn btn-secondary btn-sm" data-action="tailor-pdf">Tailor sheet PDF</button>
      <button class="btn btn-primary btn-sm" data-action="save-design">Save to my designs</button>
    </div>`:""}
    <p class="small muted">${o("Previews are limited per account each day to keep the service fair and affordable. Existing designs are never changed by a failed preview.")}</p>
  </div>`}function Qa(e){let t=e.characterMode==="photo"?e.photo:q(e.characterId);return`<div class="compare">
    <h3>Check against the original</h3>
    <p class="small">Compare identity, body shape, pose and the print. AI changes clothes, but it can also change faces and proportions.</p>
    <div class="compare-grid">
      <figure><figcaption>Original</figcaption>${k(t,"Original source image",{cls:"compare-img"})}</figure>
      <figure><figcaption>AI preview</figcaption>${k(e.generated,"AI preview",{cls:"compare-img"})}</figure>
    </div>
  </div>`}function Ha(e,t,a){let s=e.characterMode==="character"?a?.name||"Not chosen":"Your photo";return`<div class="card">
    <h3>Your design</h3>
    <dl class="summary">
      <div><dt>Style</dt><dd>${o(t.name)}</dd></div>
      <div><dt>Sleeves</dt><dd>${o(e.sleeve)}</dd></div>
      <div><dt>Neckline</dt><dd>${o(e.neck)}</dd></div>
      <div><dt>Length</dt><dd>${o(e.length)}</dd></div>
      <div><dt>Silhouette</dt><dd>${o(e.silhouette)}</dd></div>
      <div><dt>Top / bottom</dt><dd>${o(e.top)} / ${o(e.bottom)}</dd></div>
      <div><dt>Details</dt><dd>${o((e.details||[]).join(", ")||"None")}</dd></div>
      <div><dt>Model</dt><dd>${o(s)}</dd></div>
    </dl>
    <div class="thumb-row">
      ${e.fabric?`<figure class="thumb-fig">${k(e.fabric,"Your fabric",{cls:"thumb"})}<figcaption>Fabric</figcaption></figure>`:""}
      ${e.characterMode==="photo"&&e.photo?`<figure class="thumb-fig">${k(e.photo,"Your photo",{cls:"thumb"})}<figcaption>You</figcaption></figure>`:""}
      ${z.filter(n=>e[n.key]).map(n=>`<figure class="thumb-fig">${k(e[n.key],n.label,{cls:"thumb"})}<figcaption>${o(n.useKey?e[n.useKey]:n.label)}</figcaption></figure>`).join("")}
    </div>
    ${Pt({compact:!0})}
  </div>`}function Ya(e){return`<details class="card">
    <summary><h3>Make it yours</h3><span class="small">Sleeves, neckline, details\u2026</span></summary>
    <div class="grid-2">
      ${V("sleeve","Sleeves",Be,e)}
      ${V("neck","Neckline",je,e)}
      ${V("length","Length",Ue,e)}
      ${V("silhouette","Silhouette",le,e)}
      ${V("top","Top style",Ge,e)}
      ${V("bottom","Bottom style",Qe,e)}
    </div>
    <p class="small">Top and bottom choices matter most for two-piece outfits.</p>
    <fieldset class="detail-checks"><legend>Details</legend>
      ${He.map(t=>`<label class="check-inline"><input type="checkbox" data-input="toggle-detail" data-value="${o(t)}" ${(e.details||[]).includes(t)?"checked":""}> ${o(t)}</label>`).join("")}
    </fieldset>
    <label class="field"><span>Describe your idea</span>
      <textarea maxlength="400" data-input="set-field" data-field="description" placeholder="For example: a fitted midi dress with puff sleeves and a square neckline">${o(e.description)}</textarea>
    </label>
  </details>`}function qa(e){return`<details class="card">
    <summary><h3>Measurements for your tailor</h3><span class="small">Optional</span></summary>
    <p class="small">In centimetres. These go on the tailor sheet and do not make the AI preview a fit simulation.</p>
    <div class="grid-2">
      ${["Bust / chest","Waist","Hips","Shoulders","Garment length"].map(a=>`<label class="field"><span>${o(a)}</span>
            <input type="number" min="1" max="300" step="0.1" inputmode="decimal" value="${o(e.measurements?.[a]||"")}"
              data-input="set-measurement" data-key="${o(a)}"></label>`).join("")}
      ${V("fit","Fit preference",xe,e)}
    </div>
    <label class="field"><span>Notes for your tailor</span>
      <textarea maxlength="400" data-input="set-field" data-field="notes">${o(e.notes)}</textarea>
    </label>
  </details>`}function V(e,t,a,s){return`<label class="field"><span>${o(t)}</span>
    <select data-input="set-field" data-field="${o(e)}">
      ${a.map(n=>`<option ${s[e]===n?"selected":""}>${o(n)}</option>`).join("")}
    </select></label>`}function Jt(e){let{designs:t,designsStatus:a,savedTab:s}=e,n=s==="favourites"?t.filter(r=>r.favourite):t,i=!!e.session?.user;return`<main id="main" class="wrap page">
    ${G("Your collection","My designs",i?"Saved privately to your account. Only you can see these.":"Saved on this browser only. Sign in to keep designs across devices.")}

    <div class="segmented" role="tablist" aria-label="Saved designs">
      <button role="tab" aria-selected="${s==="all"}" class="${s==="all"?"active":""}" data-action="saved-tab" data-tab="all">All <span class="count">${t.length}</span></button>
      <button role="tab" aria-selected="${s==="favourites"}" class="${s==="favourites"?"active":""}" data-action="saved-tab" data-tab="favourites">\u2665 Favourites <span class="count">${t.filter(r=>r.favourite).length}</span></button>
      ${e.compare.length?`<button class="btn btn-secondary btn-sm" data-action="compare-open">Compare (${e.compare.length})</button>`:""}
    </div>

    ${a==="loading"?'<div class="feed"><div class="skeleton-card"><div class="skeleton tall"></div></div></div>':""}
    ${a!=="loading"&&n.length?`<div class="saved-grid">${n.map(r=>Va(r,e)).join("")}</div>`:""}
    ${a!=="loading"&&!n.length?s==="favourites"?Z({icon:"\u2661",title:"No favourites yet",body:"Tap the \u2665 on a saved design to keep your best ideas together.",action:'<button class="btn btn-secondary" data-action="saved-tab" data-tab="all">See all designs</button>'}):Z({icon:"\u2726",title:"Nothing saved just yet",body:"Your outfit ideas will live here. Start with a fabric photo and create your first look.",action:'<button class="btn btn-primary" data-action="start-design">Create your first look</button>'}):""}
    ${e.compare.length===2?Wa(e):""}
    ${t.length>=2?'<p class="small muted">Select up to two designs with the compare button on each card.</p>':""}
  </main>`}function Va(e,t){let a=I(e.styleId),s=t.compare.includes(e.id),n=e.characterMode==="character"?ee(e.characterId)?.name:"Your photo";return`<article class="saved-card ${s?"compare-selected":""}">
    <button class="saved-media" data-action="open-saved" data-id="${o(e.id)}" aria-label="Open ${o(a.name)}">
      ${Ee(e,"lg")}
      ${e.generated?'<span class="result-badge small">AI</span>':""}
    </button>
    <div class="saved-body">
      <h3>${o(a.name)}</h3>
      <p class="small">${o(e.sleeve)} \xB7 ${o(e.neck)} \xB7 ${o(e.length)}</p>
      <p class="small muted">${o(n||"")}${e.createdAt?` \xB7 ${o(Et(e.createdAt))}`:""}</p>
      <div class="saved-actions">
        <button class="icon-btn ${e.favourite?"active":""}" data-action="toggle-favourite" data-id="${o(e.id)}"
          aria-pressed="${!!e.favourite}" aria-label="${e.favourite?"Remove from favourites":"Add to favourites"}">${e.favourite?"\u2665":"\u2661"}</button>
        <button class="btn btn-ghost btn-sm" data-action="toggle-compare" data-id="${o(e.id)}" aria-pressed="${s}">Compare</button>
        <button class="btn btn-ghost btn-sm danger" data-action="delete-saved" data-id="${o(e.id)}">Delete</button>
      </div>
    </div>
  </article>`}function Wa(e){let[t,a]=e.compare,s=e.designs.find(r=>r.id===t),n=e.designs.find(r=>r.id===a);if(!s||!n)return"";let i=r=>{let u=I(r.styleId);return`<div class="card compare-card">
      <div class="compare-img-wrap">${r.generated?k(r.generated,"Generated preview",{cls:"compare-img"}):Ee(r,"lg")}</div>
      <h3>${o(u.name)}</h3>
      <p class="small">${o(r.sleeve)} \xB7 ${o(r.neck)} \xB7 ${o(r.length)}</p>
      <p class="small">${o(r.silhouette)} \xB7 ${o(r.top)} / ${o(r.bottom)}</p>
      <p class="small">${o((r.details||[]).join(", ")||"No extra details")}</p>
    </div>`};return`<section class="card compare-section" id="compare">
    <div class="row-between">
      <h2>Comparing two designs</h2>
      <button class="btn btn-ghost btn-sm" data-action="compare-clear">Clear</button>
    </div>
    <p class="small">${o(_)}</p>
    <div class="compare-grid">${i(s)}${i(n)}</div>
  </section>`}function Xt(e){let t=e.session?.user;return`<main id="main" class="wrap page">
    ${G("Your account",t?"Account":"Sign in to Ntoma",t?"Your designs, favourites and tailor sheets, on every device.":"Sign in to save designs privately and create AI previews. Signed out, designs stay on this browser only.")}
    <div class="two-col">
      <div>
        ${t?Ka(t):Za(e)}
        ${za()}
      </div>
      <aside>
        ${t?Ja():Xa()}
      </aside>
    </div>
  </main>`}function Ka(e){return`<section class="card">
    <h2>Signed in</h2>
    <p class="sub">${o(e.email||"")}</p>
    <p class="small">Your designs are stored in your private account space. Ntoma staff cannot browse your photos through the app.</p>
    <div class="actions">
      <button class="btn btn-secondary" data-action="sign-out">Sign out</button>
      <button class="btn btn-ghost danger" data-action="nav" data-page="delete-account">Delete my account\u2026</button>
    </div>
  </section>`}function Za(e){return`<section class="card">
    <h2>${e.authMode==="signup"?"Create an account":"Sign in"}</h2>
    <form data-input="auth-submit" novalidate>
      <label class="field"><span>Email</span>
        <input id="auth-email" type="email" autocomplete="email" inputmode="email" required data-input="auth-email" value="${o(e.authEmail||"")}">
      </label>
      <label class="field"><span>Password</span>
        <input id="auth-password" type="password" autocomplete="${e.authMode==="signup"?"new-password":"current-password"}" minlength="6" required data-input="auth-password">
      </label>
      ${e.authError?`<p class="inline-error" role="alert">${o(e.authError)}</p>`:""}
      ${e.authNotice?`<p class="notice-ok" role="status">${o(e.authNotice)}</p>`:""}
      <button class="btn btn-primary btn-block" type="submit" data-action="auth-submit">
        ${e.authBusy?"Please wait\u2026":e.authMode==="signup"?"Create account":"Sign in"}
      </button>
    </form>
    <p class="small">
      ${e.authMode==="signup"?"Already have an account?":"New to Ntoma?"}
      <button class="link" data-action="toggle-auth-mode">${e.authMode==="signup"?"Sign in":"Create an account"}</button>
    </p>
    <p class="small muted">If sign-up is closed during private testing, ask the Ntoma team for an invite.</p>
  </section>`}function za(){return`<section class="card">
    <h2>Your photos &amp; privacy</h2>
    <ul class="tips">
      <li>Fabric and personal photos are processed in your browser before anything is sent.</li>
      <li>Photos go to Cloudflare Workers AI only when you tap Generate or Analyse, with your consent.</li>
      <li>Saved designs live in your private account storage. Signed out, they stay on this device.</li>
      <li>You can delete any saved design and its photos. Account deletion requests are handled through Support.</li>
    </ul>
    <button class="btn btn-ghost" data-action="nav" data-page="privacy">Read the privacy notice</button>
  </section>`}function Ja(){return`<div class="card">
    <h3>Your data</h3>
    <p class="small">Export a PDF tailor sheet for any design from its page. Delete individual designs from My designs.</p>
    <button class="btn btn-secondary btn-block" data-action="nav" data-page="saved">Go to my designs</button>
    <button class="btn btn-ghost btn-block" data-action="nav" data-page="support">Contact support</button>
    <button class="btn btn-ghost btn-block danger" data-action="nav" data-page="delete-account">Request account deletion</button>
  </div>`}function Xa(){return`<div class="card">
    <h3>Why sign in?</h3>
    <ul class="tips">
      <li>Keep designs across phone and laptop.</li>
      <li>Create AI previews (previews require a signed-in account).</li>
      <li>Favourites that survive clearing your browser.</li>
    </ul>
    <p class="small muted">Signed-out designs stay in this browser and may disappear if you clear site data.</p>
  </div>`}function ea(e){return`<main id="main" class="wrap page narrow">
    ${G("Help","Support","Tell us what went wrong and we will reply. Never send your password or another person\u2019s photo.")}
    <section class="card">
      <h2>What do you need help with?</h2>
      <ul class="tips">
        <li><strong>A preview failed.</strong> Wait a minute and try again; daily limits reset at midnight UTC.</li>
        <li><strong>Something looks wrong.</strong> Tell us the design name and what changed (face, body, print).</li>
        <li><strong>Delete my data.</strong> Use \u201CRequest account deletion\u201D on the Account screen.</li>
        <li><strong>An image is mine and shouldn't be here.</strong> Send the link and we will unpublish it.</li>
      </ul>
      <p class="small">A monitored support inbox is being set up for launch. Until it is published here, requests through the test channel are collected manually.</p>
      <a class="btn btn-secondary" href="mailto:support@ntoma.example?subject=Ntoma%20support">Email support</a>
    </section>
  </main>`}function ta(){return`<main id="main" class="wrap page narrow">
    ${G("Legal","Privacy & AI notice","A plain-language summary of what Ntoma does with your photos.")}
    <section class="card">
      <h2>Photos you upload</h2>
      <p class="small">Fabric and personal photos are used to build your design. They are resized in your browser. When you tap Generate or Analyse, they are sent over HTTPS to Ntoma's gateway (Cloudflare Worker) and then to Cloudflare Workers AI to produce the result or description. They are not sent anywhere else.</p>
      <h2>What is stored</h2>
      <p class="small">Signed-in designs are stored in your private Supabase account space, protected by per-user rules. Signed-out designs stay in your browser. Ntoma does not sell your photos or use them to train models.</p>
      <h2>AI notice</h2>
      <p class="small">${o(_)}</p>
      <h2>Deleting your data</h2>
      <p class="small">Delete a saved design and its photos from My designs. For account deletion, use the Account screen. Deletion is not instant while the process is being finished for launch; a request is acknowledged and carried out after the operator confirms your identity.</p>
      <h2>Contact</h2>
      <p class="small">Operator contact and the audited legal version of this notice will be published here before public launch.</p>
    </section>
  </main>`}function aa(e){return`<main id="main" class="wrap page narrow">
    ${G("Account","Delete your account","This removes your designs, photos and profile. It cannot be undone.")}
    <section class="card">
      ${e.session?.user?`<p class="small">We will show exactly what is removed, ask you to re-enter your password, and schedule deletion. Until the automated process is finished, requests are handled by the Ntoma team after identity confirmation.</p>
             <label class="check"><input type="checkbox" data-input="toggle-delete-ack" ${e.deleteAck?"checked":""}><span>I understand my designs and photos will be permanently removed.</span></label>
             <button class="btn btn-danger btn-block" data-action="request-deletion" ${e.deleteAck?"":"disabled"}>Request deletion</button>
             ${e.deleteRequested?'<p class="notice-ok">Request recorded on this device. The Ntoma team will confirm by email.</p>':""}`:`<p class="small">You are signed out. Sign in first so we can identify your account correctly.</p>
             <button class="btn btn-primary" data-action="nav" data-page="account">Go to sign in</button>`}
      <p class="small muted">Deletion does not remove copies that may be in your own downloads or shared with a tailor.</p>
    </section>
  </main>`}var oa=window.NTOMA_CONFIG||{},A=xt(oa),ia=Lt({baseUrl:oa.gatewayUrl||"",getToken:()=>A.accessToken()});Object.assign(c,{design:j(),compare:[],savedTab:"all",styleFilter:"All",recommendAnswers:{occasion:"Everyday",fabric:"Not sure",stretch:"Not sure",fit:"Regular",garment:"Any",sleeve:"Short sleeves"},suggestions:[],helpOpen:!1,authMode:"signin",authError:"",authNotice:"",authBusy:!1,authEmail:"",fabricColours:[],deleteAck:!1,deleteRequested:!1,openLookId:null});var es=document.getElementById("app"),ne=new Map,ra=new Set(["home","discover","match","style","fabric","character","create","saved","account","support","privacy","delete-account"]);function N(e){ra.has(e)||(e="home"),l({page:e,openLookId:e==="discover"?c.openLookId:null,toast:e===c.page?c.toast:null}),document.title=Ze[e]||"Ntoma",window.scrollTo({top:0,behavior:"instant"in window?"instant":"auto"})}function sa(){let e=c.page,t="";switch(e){case"discover":t=Ht(c);break;case"match":t=Yt(c);break;case"style":t=Wt(c);break;case"fabric":t=Kt(c);break;case"character":t=Zt(c);break;case"create":t=zt(c);break;case"saved":t=Jt(c);break;case"account":t=Xt(c);break;case"support":t=ea(c);break;case"privacy":t=ta();break;case"delete-account":t=aa(c);break;default:t=Ut(c)}let a=c.openLookId?qt(c,ne.get(c.openLookId)):"";es.innerHTML=`${Ot(c)}${t}${jt()}${a}${Dt(c)}${Ft(c)}${_t(c)}`}var ts={nav(e){N(e.page)},"start-design"(){l({design:j({fabric:c.design.fabric||null})}),N("style")},"start-style"(e){l({design:{...j({fabric:c.design.fabric||null}),styleId:e.style}}),N("fabric")},"pick-style"(e){let t={...c.design,styleId:e.style};e.applySleeve&&(t.sleeve=e.applySleeve),l({design:t})},"filter-styles"(e){l({styleFilter:e.value})},"pick-character"(e){l({design:{...c.design,characterId:e.id,characterMode:"character"}})},"set-mode"(e){l({design:{...c.design,characterMode:e.mode}})},"remove-asset"(e){let t={...c.design,[e.key]:null};e.key==="fabric"&&Object.assign(t,{fabricAnalysis:"",fabricAnalysisStatus:"idle",fabricColours:[]}),e.key==="photo"&&Object.assign(t,{photoConsent:!1,photoConsentAt:null,photoConsentVersion:null}),l({design:t,fabricColours:e.key==="fabric"?[]:c.fabricColours})},"suggest-styles"(){l({suggestions:ft(c.recommendAnswers,Y.length)})},"open-look"(e){l({openLookId:e.id})},"close-sheet"(){l({openLookId:null})},"filter-occasion"(e){l({feedFilter:{...c.feedFilter,occasion:e.value}})},"filter-garment"(e){l({feedFilter:{...c.feedFilter,garment:e.value}})},"clear-filters"(){l({feedFilter:{occasion:"All",garment:"All",q:""}})},"reload-catalogue"(){la()},"like-look"(e){us(e.id)},"try-this-look"(e){let t=ne.get(e.id),a=t?.styles?.[0]||"kaba-slit",s={...j({fabric:c.design.fabric||null}),styleId:a,inspiration:t?.image?.src||null};l({design:s,openLookId:null}),v(s.fabric?"Style selected. Choose how to model it.":"Style selected. Add your fabric photo next."),N(s.fabric?"character":"fabric")},"use-look-style"(e){let t=ne.get(e.id),a=t?.styles?.[0]||"kaba-slit";l({design:{...j({fabric:c.design.fabric||null}),styleId:a,inspiration:t?.image?.src||null},openLookId:null}),N("fabric")},"design-from-fabric"(){N("style")},"run-match"(){ns()},"dismiss-toast"(){l({toast:null})},"saved-tab"(e){l({savedTab:e.tab})},"toggle-favourite"(e){ds(e.id)},"toggle-compare"(e){let t=e.id,a=[...c.compare];a.includes(t)?a=a.filter(s=>s!==t):(a.push(t),a.length>2&&(a=a.slice(-2))),l({compare:a})},"compare-open"(){document.getElementById("compare")?.scrollIntoView({behavior:"smooth",block:"start"})},"compare-clear"(){l({compare:[]})},"delete-saved"(e){ls(e.id)},"open-saved"(e){let t=c.designs.find(a=>a.id===e.id);t&&(l({design:{...j(),...t}}),N("create"))},generate(){is()},"analyse-fabric"(){os()},"clear-fabric-analysis"(){l({design:{...c.design,fabricAnalysis:""}})},"download-preview"(){se("Preparing your download\u2026",async()=>{await vt(c.design),v("Labelled PNG downloaded.","ok")})},"share-design"(){se(null,async()=>{let e=await $t(c.design);e.cancelled||v(e.shared?"Shared.":e.reason||"Sharing is not available here.",e.shared?"ok":"error")})},"tailor-pdf"(){se("Building your tailor sheet\u2026",async()=>{let e=c.design,t=mt({lines:$e(e,I(e.styleId)),images:J.filter(a=>e[a]).map(a=>({label:as(a)})),createdAt:new Date().toISOString()});await wt(t),v("Tailor sheet downloaded.","ok")})},"save-design"(){cs()},"toggle-auth-mode"(){l({authMode:c.authMode==="signup"?"signin":"signup",authError:"",authNotice:""})},"auth-submit"(){ca()},"sign-out"(){ps()},"request-deletion"(){l({deleteRequested:!0}),v("Deletion request recorded. Support will confirm by email.","ok")}};function as(e){return{fabric:"Main fabric",fabric2:"Second fabric",fabric3:"Third fabric",fabric4:"Fourth fabric",inspiration:"Style inspiration",garment:"Finished garment",photo:"Original photo",generated:"AI preview"}[e]||e}async function se(e,t){e&&l({busy:e});try{await t()}catch(a){v(a.message||"Something went wrong.","error")}finally{l({busy:null})}}async function ss(e,t){let a=t.files?.[0];if(t.value="",!a)return;let s=await ze(a);if(!s.ok){v(s.reason,"error");return}try{await se("Preparing your photo\u2026",async()=>{let n=await Je(a),i=await K(n,{maxSide:1400,quality:.85}),r={...c.design,[e]:i};if(e==="fabric"){Object.assign(r,{fabricAnalysis:"",fabricAnalysisStatus:"idle",fabricAnalysisError:""});let u=await Xe(i,5);l({design:r,fabricColours:u})}else e==="photo"?(Object.assign(r,{photoConsent:!1,photoConsentAt:null}),l({design:r})):l({design:r});e==="fabric"&&l({match:null}),v("Photo added.","ok",1800)})}catch(n){v(n.message,"error")}}async function ns(){let e=c.design;e.fabric&&await se("Comparing your fabric\u2026",async()=>{let t=async s=>{let n=await new Promise((d,g)=>{let h=new Image;h.crossOrigin="anonymous",h.onload=()=>d(h),h.onerror=()=>g(new Error("image")),h.src=s}),i=document.createElement("canvas"),r=Math.min(1,160/Math.max(n.width,n.height));i.width=Math.max(1,Math.round(n.width*r)),i.height=Math.max(1,Math.round(n.height*r));let u=i.getContext("2d",{willReadFrequently:!0});return u.drawImage(n,0,0,i.width,i.height),u.getImageData(0,0,i.width,i.height)},a=await ct(e.fabric,c.catalogue,t);l({match:a})})}async function os(){let e=c.design;if(!e.fabric||!e.fabricAnalysisConsent)return;l({design:{...e,fabricAnalysisStatus:"working",fabricAnalysisError:""}});let t=e.fabric;try{let a=await ia.analyseFabric({fabricDataUrl:t,consent:!0});if(c.design.fabric!==t){v("The fabric photo changed, so the old analysis was discarded.","info"),l({design:{...c.design,fabricAnalysisStatus:"idle"}});return}l({design:{...c.design,fabricAnalysis:a.analysis,fabricAnalysisStatus:"done"}})}catch(a){l({design:{...c.design,fabricAnalysisStatus:"error",fabricAnalysisError:a.message||te(a.code).message}})}}async function is(){let e=c.design;if(!A.user){v("Sign in to create AI previews.","error"),N("account");return}if(e.characterMode==="character"&&(!e.characterId||!e.characterConsent)){v("Choose a character and confirm the checkbox first.","error");return}if(e.characterMode==="photo"&&(!e.photo||!e.photoConsent)){v("Add your photo and tick the consent box first.","error");return}if(!e.fabric){v("Add your fabric photo first.","error");return}l({design:{...e,generationStatus:"working",generationError:""}});try{let[t,a,s,n,i]=await Promise.all([K(e.fabric,{maxSide:840}),e.fabric2?et(e,840):null,e.inspiration?K(e.inspiration,{maxSide:720}):null,e.garment?K(e.garment,{maxSide:840}):null,e.characterMode==="photo"&&e.photo?K(e.photo,{maxSide:840}):e.characterId?await rs(e.characterId):null]),r={consent:!0,photo:i,fabric:t,fabric2:a,inspiration:s,garment:n,style:I(e.styleId).name,styleId:e.styleId,sleeve:e.sleeve,neck:e.neck,length:e.length,silhouette:e.silhouette,top:e.top,bottom:e.bottom,details:e.details,description:e.description,view:e.view,fit:e.fit,tryOnMode:e.tryOnMode,garmentCategory:e.garmentCategory,characterId:e.characterMode==="character"?e.characterId:null,characterMode:e.characterMode,photoConsent:e.characterMode==="photo"?{version:"ntoma-photo-consent-v1",at:e.photoConsentAt}:null},u=await ia.generate({payload:r});l({design:{...c.design,generated:u.image,generatedAt:new Date().toISOString(),generationStatus:"done"}}),v("Preview ready. Check it against the original.","ok")}catch(t){l({design:{...c.design,generationStatus:"error",generationError:t.message||"Preview failed."}})}}var Oe=new Map;async function rs(e){if(Oe.has(e))return Oe.get(e);let t=`assets/characters/${e}.svg`,a=await new Promise((g,h)=>{let f=new Image;f.onload=()=>g(f),f.onerror=()=>h(new Error("Character image unavailable.")),f.src=t}),s=document.createElement("canvas");s.width=768,s.height=1280;let n=s.getContext("2d");n.fillStyle="#f6efe4",n.fillRect(0,0,s.width,s.height);let i=Math.min(s.width/a.width,s.height/a.height),r=a.width*i,u=a.height*i;n.drawImage(a,(s.width-r)/2,(s.height-u)/2,r,u);let d=s.toDataURL("image/jpeg",.9);return Oe.set(e,d),d}async function cs(){if(c.saveInProgress)return;l({saveInProgress:!0});let e=Ye(c.design);try{if(A.user){let t=await A.saveDesign(e);v("Saved to your account.","ok"),await oe(),l({design:{...c.design,id:t}})}else At(e).ok&&(v("Saved on this browser. Sign in to keep it across devices.","ok"),l({designs:R()}))}catch(t){v(t.message||"Could not save this design.","error")}finally{l({saveInProgress:!1})}}async function oe(){if(A.user){l({designsStatus:"loading"});try{let e=await A.listDesigns();l({designs:e,designsStatus:"ready"})}catch(e){l({designsStatus:"error"}),v(e.message,"error")}}else l({designs:R(),designsStatus:"ready"})}async function ls(e){let t=c.designs.find(a=>a.id===e);if(t&&confirm("Delete this design and its photos? This cannot be undone."))try{A.user&&t.assetPaths?(await A.deleteDesign(t),await oe()):(It(e),l({designs:R()})),l({compare:c.compare.filter(a=>a!==e)}),v("Design deleted.","ok")}catch(a){v(a.message,"error")}}async function ds(e){let t=c.designs.find(s=>s.id===e);if(!t)return;let a=!t.favourite;try{A.user&&t.assetPaths?await A.setFavourite({...t,favourite:a}):Tt(e,a),l({designs:c.designs.map(s=>s.id===e?{...s,favourite:a}:s)})}catch(s){v(s.message,"error")}}async function us(e){let t=ne.get(e);if(!t)return;if(!c.session?.user){v("Sign in to save favourites to your account.","info"),N("account");return}let a=c.designs.find(s=>s.likedLookIds?.includes(e));try{if(a){let s=a.likedLookIds.filter(n=>n!==e);await A.saveDesign({...a,likedLookIds:s}),v("Removed from favourites.","info")}else await A.saveDesign({...j(),styleId:t.styles?.[0]||"kaba-slit",likedLookIds:[e],favourite:!0,notes:`Saved look: ${t.title}`}),v("Saved to your favourites.","ok");await oe()}catch(s){v(s.message,"error")}}async function ca(){let e=document.getElementById("auth-email")?.value?.trim()||"",t=document.getElementById("auth-password")?.value||"";if(l({authError:"",authNotice:"",authEmail:e}),!e||t.length<6){l({authError:"Enter an email and a password of at least six characters."});return}l({authBusy:!0});try{if(c.authMode==="signup"){let{needsConfirmation:a}=await A.signUp(e,t);a?l({authMode:"signin",authNotice:"Check your email to confirm your account, then sign in."}):(v("Account created.","ok"),N("saved"))}else await A.signIn(e,t),v("Signed in.","ok"),N("saved")}catch(a){l({authError:a.message||"Sign-in failed."})}finally{l({authBusy:!1})}}async function ps(){await A.signOut(),l({design:j(),designs:R(),compare:[]}),N("home")}var hs={"pick-image"(e,t,a){ss(e.key,a)},"set-field"(e,t,a){l({design:{...c.design,[e.field]:a.value}})},"set-measurement"(e,t,a){l({design:{...c.design,measurements:{...c.design.measurements,[e.key]:a.value}}})},"toggle-detail"(e,t,a){let s=new Set(c.design.details||[]);a.checked?s.add(e.value):s.delete(e.value),l({design:{...c.design,details:[...s]}})},"set-recommend"(e,t,a){l({recommendAnswers:{...c.recommendAnswers,[e.key]:a.value}})},"filter-q"(e,t,a){l({feedFilter:{...c.feedFilter,q:a.value}})},"toggle-help"(e,t,a){l({helpOpen:a.open})},"toggle-photo-consent"(e,t,a){l({design:{...c.design,photoConsent:a.checked,photoConsentAt:a.checked?new Date().toISOString():null,photoConsentVersion:a.checked?"ntoma-photo-consent-v1":null}})},"toggle-character-consent"(e,t,a){l({design:{...c.design,characterConsent:a.checked}})},"toggle-fabric-analysis-consent"(e,t,a){l({design:{...c.design,fabricAnalysisConsent:a.checked}})},"toggle-match-consent"(e,t,a){l({design:{...c.design,matchConsent:a.checked}})},"toggle-delete-ack"(e,t,a){l({deleteAck:a.checked})},"auth-email"(e,t,a){c.authEmail=a.value},"auth-password"(){},"auth-submit"(e,t){t.type==="submit"&&(t.preventDefault(),ca())}};async function la(){l({catalogueStatus:"loading",catalogueError:""});let e=await rt({cloud:A,staticUrl:"catalogue/ntoma-catalogue.json"});ne=new Map(e.looks.map(t=>[t.id,t])),l({catalogue:e.looks,catalogueSource:e.source,catalogueStatus:e.looks.length?"ready":"error",catalogueError:e.blocked||(e.looks.length?"":"The catalogue is empty.")})}function fs(){document.addEventListener("click",e=>{e.target.classList?.contains("sheet-backdrop")&&l({openLookId:null})}),document.addEventListener("keydown",e=>{e.key==="Escape"&&c.openLookId&&l({openLookId:null}),e.key==="Escape"&&c.toast&&l({toast:null})})}function gs(){window.addEventListener("popstate",()=>{let e=location.hash.replace("#","");ra.has(e)&&N(e)})}async function na(){Mt(document.body,(t,a,s,n)=>{let i=ts[t];if(i)try{i(a,s,n)}catch(r){console.error(t,r),v("Something went wrong. Please try again.","error")}}),Nt(document.body,(t,a,s,n)=>{let i=hs[t];if(i)try{i(a,s,n)}catch(r){console.error(t,r)}}),Pe(()=>{sa(),c.page&&location.hash!==`#${c.page}`&&history.replaceState(null,"",`#${c.page}`)}),fs(),gs(),l({designsStatus:"loading"}),await A.restore().catch(()=>null)?await oe():l({designs:R(),designsStatus:"ready"}),A.onAuthChange(async t=>{t?await oe():l({designs:R(),designsStatus:"ready"})}),await la(),sa()}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",na):na();export{ts as actions,hs as inputs,N as navigate,sa as render};
