"use strict";
/* Ekrani veterinara: Danas, karton, pitanja. Izgled je po modelu koji je Jovan odobrio 1. 1. 2027.
   Sve dolazi iz dnevnika. Ništa se ne računa, ne dopunjuje i ne ocenjuje: gde podatka nema, piše „nije upisano“. */
const VIK={tim:"M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM2.500 19c0-3 2.500-5 5.500-5s5.500 2 5.500 5M15 14c3.500-.5 6.500 1.500 6.500 5",danas:"M4 11 12 4l8 7M6 10v10h12V10M10 20v-5h4v5",karton:"M12 11.5c-2.8 0-5 2.4-5 4.8 0 2.7 2.8 3 5 2.2 2.2.8 5 .5 5-2.2 0-2.4-2.2-4.8-5-4.8ZM5 13a1.5 2 0 1 0 0-4 1.5 2 0 0 0 0 4ZM9.300 8.500a1.5 2 0 1 0 0-4 1.5 2 0 0 0 0 4ZM14.700 8.500a1.5 2 0 1 0 0-4 1.5 2 0 0 0 0 4ZM19 13a1.5 2 0 1 0 0-4 1.5 2 0 0 0 0 4Z",pitanja:"M4 5h16v11H10l-4 4v-4H4ZM8 9h8M8 12h5",jos:"M5 7h14M5 12h14M5 17h14",zvono:"M6 16V11a6 6 0 0 1 12 0v5l2 2H4ZM10 21h4",trazi:"M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13ZM15.5 15.5 20 20",sat:"M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM12 8v4l3 2",stop:"M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM6 6l12 12",papir:"M6 3h8l4 4v14H6ZM14 3v4h4M9 12h6M9 16h6"};
const vik=n=>{const s=document.createElementNS("http://www.w3.org/2000/svg","svg");s.setAttribute("viewBox","0 0 24 24");s.setAttribute("aria-hidden","true");s.setAttribute("class","vik");s.innerHTML=`<path d="${VIK[n]}"/>`;return s};
const NEMA="nije upisano",jeVet=()=>vodi()||uTimu();
const zn=(r,t,c)=>el("span",r,t,"v-zn "+c),vd=(r,x,f,p)=>dug(r,x,f,"v-dug"+(p?" p":"")),kart=(r,c,n,mali)=>{const k=el("section",r,null,"k v-k "+(c||""));if(n){const h=el("h3",k,n);if(mali)el("small",h,mali)}return k};
const vlasnici=()=>S.clanovi.filter(c=>c.uloga==="VLASNIK").map(c=>c.ime).join(", "),vetIme=()=>(uTimu()?S.tim.moje_ime:S.clanovi.find(c=>c.id===S.ja)?.ime)||"Veterinar";
const otvorena=()=>S.pitanja.filter(q=>!q.istorija_odgovora.length).sort((a,b)=>b.hitno-a.hitno||a.redosled-b.redosled);
const koliko=(n,a,b,c)=>n+" "+(n%10===1&&n%100!==11?a:n%10>1&&n%10<5&&(n%100<12||n%100>14)?b:c);
/* „Ne davati“ na vrhu zavisi od stanja leka, pa nestaje tek kad veterinar odgovori. */
const zabrane=()=>S.terapije.filter(t=>t.stanje==="CEKA_ODGOVOR"&&/NE DAVATI/.test(t.upozorenje||""));
const kadV=s=>{const d=new Date(s),D=lokDan(d);return(D===S.danas?"danas":`${d.getDate()}. ${d.getMonth()+1}.`)+" u "+sat(d)};
const izvorV=i=>[].concat(i||[]).filter(x=>x.ko).map(x=>`${x.ko==="nejasno"?"nije jasno ko":x.ko}, ${x.odakle}`).join("; ");
/* Više starih termina upisanih u istom minutu: to je sat upisa, a pravi sat davanja se ne zna. */
const satNepoznat=d=>{const t=new Date(d.dato_u);return!!d.termin&&Math.abs(uMin(d.termin)-uMin(sat(t)))>180&&S.davanja.filter(x=>!x.ponisteno&&x.datum===d.datum&&Math.abs(new Date(x.dato_u)-t)<=6e4).length>2};
/* Datum usred rečenice, bez završne tačke. Ako dan nije poznat, mesec piše slovima. */
const MES=["januar","februar","mart","april","maj","jun","jul","avgust","septembar","oktobar","novembar","decembar"],danS=s=>{const m=/^(\d{4})-(\d\d)$/.exec(s||"");return m?MES[m[2]-1]+" "+m[1]:dan(s).replace(/\.$/,"")},spoji=(...x)=>x.filter(Boolean).map(t=>t.replace(/\.$/,"")).join(". ");
const danImaDan=s=>/^\d{4}-\d\d-\d\d$/.test(s||"");
function operacija(){const o=S.istorija.filter(h=>h.vrsta==="operacija"&&h.datum).sort((a,b)=>a.datum.localeCompare(b.datum)),z=o.at(-1);if(!z)return"operacija: "+NEMA;const n=o.find(h=>!danImaDan(h.datum)&&h.datum>=z.datum.slice(0,7));return n||!danImaDan(z.datum)?"datum poslednje operacije nije upisan":"poslednja operacija: "+dan(z.datum)}
const gdeJe=()=>S.davanja.filter(d=>!d.ponisteno).at(-1)?.mesto==="KLINIKA"?"U klinici":"Kod kuće";
function stanjeRed(r){const f=el("div",r,null,"v-fz");el("b",f,gdeJe());f.append(" · "+operacija()+(vlasnici()?" · vlasnik: "+vlasnici():""))}
const vrstaPac=p=>[p.vrsta,p.rasa,p.pol].filter(Boolean).join(", ");

/* ---- Novo od poslednjeg pregleda. Oznaka stoji na ovom telefonu i pomera se samo dugmetom „Pregledano“. ---- */
const kljPreg=()=>pac+"|"+ses?.id,pregledanoDo=()=>mem.g("vd_preg")?.[kljPreg()]||null;
function novosti(){const od=new Date(pregledanoDo()||new Date(S.sada)-864e5),L=[],D=(t,uneo,tekst,ko,v,f)=>{if(t&&uneo&&uneo!==S.ja&&new Date(t)>od)L.push({t,tekst,ko,v,f})};
for(const d of S.davanja)if(!d.ponisteno)D(d.upisano,d.uneo,`${d.naziv}: ${d.status==="DATO"?"dato "+(satNepoznat(d)?d.datum===S.danas?"danas, sat nije poznat":danS(d.datum)+", sat nije poznat":kadV(d.dato_u)):"nije dato. "+(d.napomena||"")}`,d.uneo_ime,d.status!=="DATO"||d.sukob);
for(const z of S.zapazanja)if(!z.ponisteno)D(z.upisano,z.uneo,`${VRSTE[z.vrsta][0]}: ${opisZ(z)}`.replace(/^Drugo: /,""),z.uneo_ime,z.vazno);
for(const s of S.slike)if(!s.ponisteno)D(s.upisano,s.uneo,"Nova slika: "+s.sta+(s.opis?". "+s.opis:""),s.uneo_ime,s.vazno,()=>gledaj(s));
for(const h of S.istorija)if(h.uneo)D(h.upisano,h.uneo,h.tekst,h.uneo_ime);
for(const q of S.pitanja){if(q.dodao)D(q.dodato,q.dodao,"Novo pitanje: "+q.pitanje,q.dodao_ime,q.hitno,()=>idi("pitanja"));const a=q.istorija_odgovora[0];if(a)D(a.kad,a.uneo,`Upisan odgovor: ${q.pitanje} ${odgovorTekst(q,a)}`,a.uneo_ime,false,()=>idi("pitanja"))}
for(const z of zapisiTima())if(z.odluka!=="POVUCENO"){D(z.kad,z.uneo,`${VZ[z.vrsta]}: ${tekstZapisa(z)}`,z.uneo_ime,z.vrsta==="PREDLOG"&&!z.odluka&&vodi(),()=>idi("tim"));if(z.odluka&&z.uneo===S.ja)D(z.odluka_kad,"x",`Vaš predlog, ${ODL[z.odluka][0]}${z.odluka_napomena?": "+z.odluka_napomena:""}`,z.odluka_ime,false,()=>idi("tim"))}
for(const t of S.terapije)if(t.nalog_kad&&t.nalog_uneo!==vetIme())D(t.nalog_kad,"x",`Nalog: ${t.naziv}`,t.nalog_uneo);
return L.sort((a,b)=>new Date(b.t)-new Date(a.t))}
let sveNovo=false;
function crtajNovo(g){const L=novosti(),od=pregledanoDo(),c=kart(g,"v-nv","Novo od vašeg poslednjeg pregleda",od?kadV(od):"prvi put, poslednja 24 sata");c.id="novo";if(!L.length){el("p",c,"Nema novih upisa.");return}
/* Važno ide na vrh, ostalo po vremenu. */
const R=[...L.filter(x=>x.v),...L.filter(x=>!x.v)],n=sveNovo?R.length:6;for(const x of R.slice(0,n)){const l=el("div",c,null,"v-l v-vr");el("b",l,lokDan(new Date(x.t))===S.danas?sat(new Date(x.t)):dan(lokDan(new Date(x.t))).replace(/ \d{4}\.$/,""));const t=el("div",l);if(x.v)zn(t,"važno","crv");el("span",t,x.tekst);el("small",t,"Upis: "+x.ko);if(x.f)dug(t,"Otvori",x.f,"v-tx")}
const r=el("div",c,null,"v-tb");if(R.length>n)vd(r,`Prikaži sve: ${R.length}`,()=>{sveNovo=true;crtaj()});
vd(r,"Pregledano",()=>{if(kaoVet)return obavesti(SAMO_PREGLED);mem.s("vd_preg",{...mem.g("vd_preg"),[kljPreg()]:S.sada});sveNovo=false;crtaj();tost("Zapamćeno. Sledeći put vidite samo ono posle ovoga.")})}

/* ---- Danas ---- */
function vDanas(g){const q=otvorena(),h=q.filter(x=>x.hitno).length,p=S.pacijent,Z=zabrane();el("h1",g,!vodi()?`${p.ime}: vodi ${koVodi()}`:q.length?`${p.ime}: čeka vaš odgovor`:"Ništa ne čeka vaš odgovor");const dv=el("div",g,null,"v-dv"),A=el("div",dv),B=el("div",dv);
const c=kart(A,"v-iv"+(q.length&&vodi()?" v-ceka":"")),r=el("div",c,null,"v-red"),n=el("button",r,null,"v-ime");n.type="button";n.onclick=()=>idi("karton");el("b",n,p.ime);el("span",n," "+(p.vrsta||""));if(q.length)zn(r,h?koliko(h,"hitno","hitna","hitnih"):"čeka","zut");stanjeRed(c);
el("p",c,!vodi()?q.length?`Na odgovor čeka: ${koliko(q.length,"pitanje","pitanja","pitanja")}.`:"Nema pitanja na čekanju.":q.length?`${koliko(q.length,"otvoreno pitanje","otvorena pitanja","otvorenih pitanja")} za vas. Prvo: ${q[0].pitanje}`:"Na sva pitanja je odgovoreno.");
for(const t of Z){const x=el("div",c,null,"v-kx");x.append(vik("stop"));el("span",x,`${kratko(t)} se ne daje dok ${vodi()?"ne odgovorite":"ne odgovori "+koVodi()}`)}
const d=el("div",c,null,"v-tb");const pr=predlozi().length;if(vodi()){if(q.length)vd(d,"Odgovorite",()=>idi("pitanja"),1);if(pr)vd(d,"Predlozi kolega: "+pr,()=>idi("tim"));vd(d,"Otvori karton",()=>idi("karton"),!q.length)}else{if(S.uloga==="TIM"){vd(d,"Daj terapiju",()=>idi("raspored"),1);vd(d,"Dolazak u kliniku",dolazak)}vd(d,"Otvori karton",()=>idi("karton"))}
crtajInfuzije(A);crtajNovo(A);
const L=termini(),M=L.filter(([x,,st])=>x&&!st),P=podeli(L),dt=M.filter(l=>vaze(uTerminu(l[0],l[1])).some(v=>v.status==="DATO")).length,ne=M.filter(l=>vaze(uTerminu(l[0],l[1])).some(v=>v.status!=="DATO")),ks=P.G.filter(x=>x.st==="kasni"||x.st==="pre"),sl=P.G.find(x=>x.st==="ceka");
const e=kart(B,"","Davanja danas",M.length?`upisano kao dato: ${dt} od ${M.length}`:""),red=(a,b,cl)=>{const l=el("div",e,null,"v-l v-vr");el("b",l,a);el("span",l,b,cl||"")},im=x=>x.l.filter(l=>!gotovo(l)).map(l=>kratko(l[1])).join(", ");
if(!M.length)el("p",e,"Za danas nema termina sa upisanim satom.");for(const x of ks)red(x.x,im(x)+": nije upisano","v-zs");for(const l of ne)red(l[0],kratko(l[1])+": nije dato","v-ks");if(sl)red(sl.x,"Sledeće: "+im(sl));
vd(el("div",e,null,"v-tb"),"Raspored i upis",()=>idi("raspored"));
const u=uDanu(S.danas);kartDan(B,"Danas upisano",S.danas,u,"Danas još nema upisa.")}

/* ---- Šta je upisano tog dana ---- */
const uDanu=k=>{const o=dani().find(([x])=>x===k)?.[1];return o?tokDana(o).filter(({z,d,s})=>vz([z||d||s]).length).reverse():[]};
function kartDan(g,naziv,k,U,prazno){const c=kart(g,"v-nv",naziv);if(!U.length){el("p",c,prazno);return c}
for(const{t,z,d,s}of U){const l=el("div",c,null,"v-l v-vr"),e=z||d||s,ns=d&&satNepoznat(d);el("b",l,ns?"?":sat(new Date(t)));const x=el("div",l);if(e.vazno)zn(x,"važno","crv");
if(s){mala(x,s);el("span",x,["Slika: "+s.sta,s.opis].filter(Boolean).join(". "))}else if(z)el("span",x,(z.vrsta==="DRUGO"?"":VRSTE[z.vrsta][0]+": ")+opisZ(z));else{el("span",x,d.naziv+(d.status==="DATO"?": dato":": nije dato"),d.status==="DATO"?"":"v-ks");if(d.sukob)el("small",x,"Sukob: upisano je više puta nego što treba.");el("small",x,[d.status!=="DATO"?"":d.kolicina?"dato "+d.kolicina:d.doza?"doza po nalogu: "+d.doza:"količina nije upisana",d.napomena].filter(Boolean).join(". ").replace(/\.\. /g,". "))}
el("small",x,(ns?`Upisano u ${sat(new Date(t))}, tačan sat nije poznat. `:"")+"Upis: "+e.uneo_ime+(e.ceka?", čeka slanje":""))}return c}

/* ---- Karton ---- */
/* Infuziji bez količine ili bez brzine i trajanja nalog nije potpun. To vidi veterinar, a vlasnik i dalje vidi lek. */
const fali=t=>t.stanje==="UKINUTA"||!tece(t)?[]:[!t.doza&&"količina",infuz(t)&&!t.brzina&&"brzina ili trajanje"].filter(Boolean);
const blokada=t=>t.stanje==="CEKA_ODGOVOR"&&otvorena().find(q=>JSON.stringify(q.odgovori).includes(t.id));
function poslednje(t){const d=S.davanja.filter(d=>d.kljuc===t.kljuc&&!d.ponisteno&&d.status==="DATO").sort((a,b)=>new Date(b.dato_u)-new Date(a.dato_u))[0];if(d)return"poslednje upisano davanje: "+(satNepoznat(d)?`${dan(d.datum)} Upisano u ${sat(new Date(d.dato_u))}, tačan sat nije poznat`:kadV(d.dato_u));
const inf=S.zapazanja.filter(z=>!z.ponisteno&&/^Infuzija/.test(z.napomena||""));if(infuz(t)&&inf.length){const R=reci(t.naziv).filter(w=>w.length>4&&!/^(infuzij|rastvor)/.test(w)),z=inf.filter(z=>reci(z.napomena).some(w=>R.includes(w))).at(-1);return z?`beleška o infuziji: ${kadV(z.kad)}`:"nije upisano kao davanje, pogledajte i beleške o infuzijama"}
const k=/Dato u klinici (\d\d?\.\s?\d\d?\.\s?\d{4})/.exec(t.napomena||"");return k?`dato u klinici ${k[1]}, kod kuće nema upisanog davanja`:"nema upisanog davanja u dnevniku"}
function lekV(r,t){const d=el("details",r,null,"v-lek"),s=el("summary",d),f=el("div",s);el("b",f,t.naziv);if(t.jacina)el("small",f,"jačina: "+t.jacina);el("div",f,`doza: ${t.doza||NEMA}${t.koliko_puta_dnevno?", "+koliko(t.koliko_puta_dnevno,"put","puta","puta")+" dnevno":""}`,t.doza?"v-m":"v-zs");if(fali(t).length)el("div",f,"Nalog nije potpun, nedostaje: "+fali(t).join(" i "),"v-zs");
if(t.upozorenje)el("div",f,t.upozorenje,/NE DAVATI/.test(t.upozorenje)?"v-ks":"v-zs");el("small",f,poslednje(t));el("i",s);
const p=(a,b)=>{const l=el("div",d,null,"v-l v-q");el("span",l,a);el("div",l,String(b))};p("Način",t.nacin||NEMA);p("Koliko puta dnevno",t.koliko_puta_dnevno||NEMA);p("Sati",t.sati.length?t.sati.join(", ")+`, potvrdio ${ULOGE[t.sati_potvrdio]||NEMA}`:t.sati_predlog.length?`predlog ${t.sati_predlog.join(", ")}, nije potvrđeno`:NEMA);p("Važi",t.vazi_od||t.vazi_do?`od: ${dan(t.vazi_od)||NEMA}, do: ${dan(t.vazi_do)||NEMA}`:NEMA);p("Trajanje",t.trajanje_dana?koliko(t.trajanje_dana,"dan","dana","dana"):NEMA);if(tece(t))p("Brzina ili trajanje",t.brzina||NEMA);if(t.doza_napomena)p("Uz dozu",t.doza_napomena);if(t.napomena)p("Napomena",t.napomena);if(t.nalog_kad)p("Nalog",potpis1(t));p("Izvor",izvorV(t.izvor)||NEMA);
if(t.stanje==="UKINUTA")return;const q=blokada(t),b=el("div",d,null,"v-tb");if(q)b.before(el("small",null,"Prvo treba odgovor na pitanje: "+q.pitanje));if(!vodi()){if(S.uloga==="TIM"&&!kaoVet)vd(b,"Predloži izmenu",()=>predlog(t));else b.remove();return}if(q)vd(b,"Odgovorite",()=>odgV(q),1);else vd(b,t.nalog_kad?"Promeni nalog":"Upiši nalog",()=>nalog(t),t.stanje==="CEKA_ODGOVOR");vd(b,"Ukini",()=>ukini(t))}
function vKarton(g){const p=S.pacijent,Q=otvorena(),Z=zabrane();if(moji.length>1){const r=el("div",g,null,"v-jz");for(const m of moji)dug(r,m.ime,()=>{pac=m.id;mem.s("vd_pac",pac);potpis="";return povuci()}).setAttribute("aria-pressed",String(m.id===pac))}
const T=el("div",g,null,"v-traka");el("h1",T,p.ime);el("small",T,[vrstaPac(p),p.datum_rodjenja&&"rođen "+danS(p.datum_rodjenja),p.kastriran&&"kastriran "+danS(p.kastriran)].filter(Boolean).join(", "));
if(Z.length||p.ne_davati.length){const x=el("div",T,null,"v-nd");x.append(vik("stop"));const s=el("span",x);if(Z.length){el("b",s,"Ne davati: "+Z.map(kratko).join(", "));s.append((vodi()?", dok ne odgovorite na pitanje.":`, dok ne odgovori ${koVodi()}.`)+(p.ne_davati.length?` Još ${koliko(p.ne_davati.length,"stavka je","stavke su","stavki je")} niže u kartonu.`:""))}else el("b",s,"Ne davati bez odobrenja: "+koliko(p.ne_davati.length,"stavka","stavke","stavki")+", niže u kartonu")}stanjeRed(T);
const iz=el("div",g,null,"v-izvor");iz.append(vik("papir"));const it=el("div",iz);el("b",it,"Uneto po evidenciji vlasnika"+(vlasnici()?": "+vlasnici():""));el("small",it,`${mreza?"Osveženo":"Nema veze, prikaz je"} ${mreza?"u":"od"} ${osvezeno}. Gde piše „nije upisano“, podatak u dnevniku ne postoji.`);
const tb=el("div",g,null,"v-tb");if(Q.length)vd(tb,(vodi()?"Pitanja za vas: ":"Otvorena pitanja: ")+Q.length,()=>idi("pitanja"),vodi());if(vodi())vd(tb,"Nov lek",()=>nalog(null));if(S.tim?.otvoren||zapisiTima().length)vd(tb,"Tim"+(zapisiTima().length?": "+zapisiTima().length:""),()=>idi("tim"));vd(tb,"Ceo dnevnik",()=>idi("stanje"));
const dv=el("div",g,null,"v-dv"),A=el("div",dv),B=el("div",dv);crtajInfuzije(A);
const ist=(...v)=>S.istorija.filter(h=>v.includes(h.vrsta)),redI=(c,h)=>{const l=el("div",c,null,"v-l"),f=el("div",l);el("b",f,(h.datum?danImaDan(h.datum)?h.sat?danS(h.datum):dan(h.datum):danS(h.datum)+", tačan dan nije upisan":"Datum nije upisan")+(h.sat?" u "+h.sat:""));el("div",f,h.tekst);el("small",f,h.uneo_ime?`Upis: ${h.uneo_ime}`:izvorV(h.izvor)?"Izvor: "+izvorV(h.izvor):"Izvor nije upisan")};
const nap=ist("napomena").reverse();if(nap.length){const c=kart(A,"","Napomene uz karton");for(const h of nap.slice(0,8))redI(c,h);if(nap.length>8)dug(c,"Starije napomene",()=>idi("istorija"),"v-tx")}
kartDan(A,"Danas upisano",S.danas,uDanu(S.danas),"Danas još nema upisa.");
for(const[s,n,b]of[["AKTIVNA","Aktivne terapije","zel"],["PROPISANA","Propisano, početak nije upisan","pla"],["CEKA_ODGOVOR",vodi()?"Čeka vaš odgovor":"Čeka odgovor veterinara","zut"],["UKINUTA","Ukinuto","bel"]]){const l=S.terapije.filter(t=>t.stanje===s);if(!l.length)continue;const c=kart(A),h=el("div",c,null,"v-red");el("h3",h,n);zn(h,String(l.length),b);for(const t of l)lekV(c,t)}
const pre=dani().map(([k])=>k).find(k=>k<S.danas&&uDanu(k).length);if(pre)kartDan(A,"Upisano "+dan(pre),pre,uDanu(pre),"");
const C=(n,f,prazno)=>{const c=kart(B,"",n),k=c.childElementCount;f(c);if(c.childElementCount===k)el("p",c,prazno||"Nije upisano.");return c};
C("Ne davati",c=>{for(const t of Z){const l=el("div",c,null,"v-l"),f=el("div",l);el("b",f,t.naziv,"v-ks");el("small",f,t.upozorenje)}for(const x of p.ne_davati){const l=el("div",c,null,"v-l"),f=el("div",l);el("b",f,x.naziv,"v-ks");el("small",f,x.razlog)}});
C("Alergije i reakcije",c=>{for(const a of p.alergije){const l=el("div",c,null,"v-l"),f=el("div",l);el("div",f,a.tekst);el("small",f,"Izvor: "+(izvorV(a.izvor)||NEMA))}for(const h of ist("reakcija"))redI(c,h);const l=el("div",c,null,"v-l v-q");el("span",l,"Alergije na lekove");el("div",l,p.alergije_na_lekove||NEMA)});
C("Težina",c=>{for(const z of S.zapazanja.filter(z=>z.vrsta==="TEZINA"&&!z.ponisteno).reverse()){const l=el("div",c,null,"v-l v-red"),f=el("div",l);el("b",f,opisZ(z));el("small",f,"Upis: "+z.uneo_ime);zn(l,kadV(z.kad),"bel")}for(const m of S.merenja){const l=el("div",c,null,"v-l v-red"),f=el("div",l);el("b",f,[m.vrsta==="težina"?"":m.vrsta+": ",m.vrednost??NEMA," ",m.jedinica].join(""));el("small",f,spoji(m.napomena,izvorV(m.izvor)&&"Izvor: "+izvorV(m.izvor)));zn(l,m.datum?dan(m.datum):"bez datuma","bel")}});
C("Operacije",c=>ist("operacija").forEach(h=>redI(c,h)));C("Nalazi",c=>ist("nalaz").forEach(h=>redI(c,h)));
C("Rana i slike, po datumu",c=>{const l=zive().reverse();if(!l.length)return;const r=el("div",c,null,"traka");for(const s of l){const x=el("div",r);mala(x,s);el("small",x,s.sta);el("small",x,kadV(s.kad))}},"Nema upisanih slika.");
C("Kako je",c=>{const z=S.zapazanja.filter(z=>!z.ponisteno&&!["TEZINA","DRUGO"].includes(z.vrsta)).slice(-12).reverse();for(const x of z){const l=el("div",c,null,"v-l"),f=el("div",l);el("b",f,kadV(x.kad)+" · "+VRSTE[x.vrsta][0]);el("div",f,opisZ(x));el("small",f,"Upis: "+x.uneo_ime)}for(const h of ist("stanje").reverse())redI(c,h)});
if(ist("uput").length)C("Uputstva, kako su zapisana",c=>ist("uput").forEach(h=>redI(c,h)));
const o=S.istorija.filter(h=>!["napomena","reakcija","operacija","nalaz","stanje","uput"].includes(h.vrsta));if(o.length){const c=kart(B),d=el("details",c,null,"v-lek"),s=el("summary",d),f=el("div",s);el("b",f,"Ostala istorija");el("small",f,koliko(o.length,"zapis","zapisa","zapisa"));el("i",s);for(const h of o)redI(d,h)}
dovuciMale()}

/* ---- Pitanja ---- */
function odgV(q){if(q.tip!=="izbor")return odgovori(q,null);const r=el("div");for(const o of q.odgovori)dug(r,o.tekst,()=>odgovori(q,o),"izbor");prozor(q.pitanje,[],[["Nazad",null]],[...(q.zasto?[q.zasto]:[]),"Izaberite odgovor. Pre čuvanja vidite šta se njime menja.",r])}
function vPitanja(g){const q=otvorena(),od=S.pitanja.filter(x=>x.istorija_odgovora.length);el("h1",g,S.pacijent.ime+(vodi()?": pitanja za vas":": pitanja"));el("p",g,q.length?`Čeka odgovor: ${q.length} od ${S.pitanja.length}. ${vodi()?"Odgovor se čuva pod vašim imenom i vlasnik ga odmah vidi.":"Odgovara "+koVodi()+"."}`:"Na sva pitanja je odgovoreno.");
const L=el("div",g,null,"v-lista");for(const x of q){const c=kart(L,"v-iv"+(x.hitno?"":" v-mir")),r=el("div",c,null,"v-red");el("b",r,x.pitanje);zn(r,x.hitno?"hitno":"čeka",x.hitno?"zut":"bel");if(x.zasto)el("p",c,x.zasto,"v-m");const d=el("div",c,null,"v-red");el("small",d,"pita: "+(x.dodao_ime||"vlasnik, "+vlasnici()));if(vodi())vd(d,"Odgovori",()=>odgV(x),1)}
if(od.length){el("h2",g,"Odgovoreno");const L=el("div",g,null,"v-lista");for(const x of od){const c=kart(L,"v-iv v-mir"),[a,...st]=x.istorija_odgovora,r=el("div",c,null,"v-red");el("b",r,x.pitanje);zn(r,a.preneo?"odgovor prenet":"odgovoreno",a.preneo?"bel":"zel");if(x.zasto)el("p",c,x.zasto,"v-m");el("p",c,odgovorTekst(x,a));
el("small",c,a.preneo?`Preneo/la ${a.uneo_ime} (${a.preneo}), ${kadV(a.kad)}.${vodi()?" Niste ga upisali vi. Ako nije tačno, promenite odgovor.":""}`:`${a.uneo_ime}, ${kadV(a.kad)}`);for(const s of st)el("small",c,`Ranije: ${odgovorTekst(x,s)} (${s.uneo_ime}, ${kadV(s.kad)})`);if(vodi())vd(el("div",c,null,"v-tb"),"Promeni odgovor",()=>odgV(x))}}
if(vodi())vd(el("div",g,null,"v-tb"),"Dodaj pitanje",novoPitanje)}

/* ---- Pretraga kartona ---- */
function vTrazi(g){const u=$("trazi").value.trim(),W=reci(u);if(!u)return false;g.textContent="";g.className="";el("h1",g,"Pretraga: "+u);const ima=x=>{const r=reci(x);return W.length&&W.every(w=>r.some(y=>y.startsWith(w)))};let n=0;const G=(naz,l,f)=>{if(!l.length)return;n+=l.length;const c=kart(g,"",naz,String(l.length));for(const x of l.slice(0,15))f(c,x)},red=(c,b,t,m)=>{const l=el("div",c,null,"v-l"),f=el("div",l);el("b",f,b);if(t)el("div",f,t);if(m)el("small",f,m)};
G("Terapije",S.terapije.filter(t=>ima([t.naziv,t.jacina,t.napomena,t.upozorenje].join(" "))),(c,t)=>lekV(c,t));G("Ne davati",S.pacijent.ne_davati.filter(x=>ima(x.naziv+" "+x.razlog)),(c,x)=>red(c,x.naziv,x.razlog));
G("Pitanja",S.pitanja.filter(q=>ima([q.pitanje,q.zasto].join(" "))),(c,q)=>{red(c,q.pitanje,q.zasto,q.istorija_odgovora[0]?"Odgovor: "+odgovorTekst(q,q.istorija_odgovora[0]):"čeka odgovor")});
G("Dnevnik",S.zapazanja.filter(z=>!z.ponisteno&&ima(VRSTE[z.vrsta][0]+" "+opisZ(z))).reverse(),(c,z)=>red(c,`${kadV(z.kad)} · ${VRSTE[z.vrsta][0]}`,opisZ(z),"Upis: "+z.uneo_ime));
G("Davanja",S.davanja.filter(d=>!d.ponisteno&&ima(d.naziv)).reverse(),(c,d)=>red(c,d.naziv,(d.status==="DATO"?"dato ":"nije dato, ")+(satNepoznat(d)?danS(d.datum)+", sat nije poznat":kadV(d.dato_u)),"Upis: "+d.uneo_ime));
G("Istorija",S.istorija.filter(h=>ima(h.tekst)),(c,h)=>red(c,[dan(h.datum),h.sat].filter(Boolean).join(" u ")||"Datum nije upisan",h.tekst));if(!n)el("p",g,W.length?"U kartonu nema te reči.":"Upišite bar tri slova.");return true}

/* ---- Zaglavlje i donja traka ---- */
const VNAV=[["danas","Danas"],["karton","Karton"],["+",""],["pitanja","Pitanja"],["jos","Još"]],TNAV=[VNAV[0],VNAV[1],VNAV[2],["tim","Tim"],VNAV[4]],VNAZAD={stanje:["karton","Karton"],terapija:["karton","Karton"],istorija:["karton","Karton"],raspored:["danas","Danas"],ljudi:["jos","Još"]};
const VTAB={danas:vDanas,karton:vKarton,pitanja:vPitanja,tim:g=>vTim(g),raspored:g=>crtajDanas(g)};
function vOkvir(da){const r=document.documentElement;if(r.classList.contains("vet")!==da){r.classList.toggle("vet",da);bojeIzgleda();if(!da)$("trazi").value=""}r.classList.toggle("vpreg",da&&kaoVet);$("tr").hidden=$("zvono").hidden=!da;$("paleta").hidden=da}
function vGlava(){const n=vetIme(),b=$("lik");$("ime").textContent=n;$("uloga").textContent=uTimu()?S.tim.moja_uloga||"":n.toLowerCase()==="veterinar"?"":"veterinar";b.textContent=n.replace(/^dr\.?\s+/i,"").slice(0,1).toUpperCase();b.setAttribute("aria-label","Nalog: "+n);b.onclick=()=>idi("jos");const k=novosti().length,z=$("zvono");z.textContent="";z.append(vik("zvono"));if(k)el("span",z,k>99?"99+":k,"v-br");z.setAttribute("aria-label","Novo: "+k)}
function vNav(n){const c=otvorena().length,u=VNAZAD[tab]?.[0]==="karton"?"karton":tab==="ljudi"?"jos":tab==="raspored"?"danas":uTimu()&&tab==="pitanja"?"karton":!uTimu()&&tab==="tim"?"karton":tab;for(const[k,l]of uTimu()?TNAV:VNAV){if(k==="+"){if(S.uloga==="TIM_VIDI")continue;const b=dug(n,"",upisi);b.id="plus";const p=el("span",b,null,"plus");p.append(ikona("plus"));el("span",b,"Upiši");continue}const b=dug(n,"",()=>idi(k));b.append(vik(k));el("span",b,l);if(k==="pitanja"&&c)el("span",b,c,"broj").title="bez odgovora";if(k===u)b.setAttribute("aria-current","page")}}
{const D=i=>document.getElementById(i);D("tr").prepend(vik("trazi"));D("trazi").oninput=()=>{if(S&&!vTrazi($("glavno")))crtaj()};D("zvono").onclick=()=>{idi("danas");D("novo")?.scrollIntoView({block:"start"})}}
