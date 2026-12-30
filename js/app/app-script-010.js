/* Embedded: js/app/app-script-010.js */
import { getApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getDatabase, ref, get } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";

(function(){
  let deTsTests=[];
  let deTsLoaded=false;
  let deTsLoading=false;

  const $=id=>document.getElementById(id);
  const esc=s=>String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#039;");

  function fillSelect(id, values){
    const el=$(id); if(!el) return;
    const old=el.value;
    const unique=[...new Set(values.filter(Boolean).map(String))].sort((a,b)=>a.localeCompare(b));
    const label=id==="deTsBranch"?"Branches":id==="deTsSemester"?"Semesters":"Subjects";
    el.innerHTML='<option value="">All '+label+'</option>'+unique.map(v=>`<option value="${esc(v)}">${esc(v)}</option>`).join("");
    if(unique.includes(old)) el.value=old;
  }

  function formatDate(v){
    if(!v) return "";
    const n=Number(v);
    const d=new Date(Number.isFinite(n)?n:v);
    return isNaN(d.getTime())?"":d.toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"});
  }

  let deTsPath=[];
  let deTsCourseFilter=null;
  let deTsBranchFilter="";
  const folderIcon=["fa-code-branch","fa-layer-group","fa-book-open","fa-folder-open"];
  function deTsNorm(v){return String(v??'').toLowerCase().replace(/[^a-z0-9]/g,'')}
  function deTsMatch(actual,wanted){if(!wanted||/^(all|allsemesters?)$/i.test(deTsNorm(wanted)))return true;const a=deTsNorm(actual),w=deTsNorm(wanted);if(w==='common'&&(/^(allbranches|allbranch|common|all)$/.test(a)||a.startsWith('allbranches')))return true;return !!a&&!!w&&(a===w||a.includes(w)||w.includes(a))}
  function renderTestCards(current){
    return current.map(t=>{const id=t.id||"",count=Number(t.questionCount||t.questions?.length||0),total=(Number(t.marksPerQuestion)||0)*count;return `<article class="de-ts-card"><div class="de-ts-badges"><span class="de-ts-badge green">PUBLISHED</span></div><h2>${esc(t.title||"Untitled Test")}</h2><div class="de-ts-meta">${esc(t.subject||"")} · ${esc(t.topic||t.folderName||"")} · ${esc(t.semester||"")}</div><div class="de-ts-desc">${esc(t.description||"Practice this test and check your score instantly.")}</div><div class="de-ts-info"><span><i class="fa-regular fa-circle-question"></i> ${count} Q</span><span><i class="fa-regular fa-clock"></i> ${Number(t.durationMinutes)||0} min</span><span><i class="fa-solid fa-star"></i> ${total} marks</span><span>Pass ${Number(t.passPercentage)||0}%</span></div><div class="de-ts-meta" style="margin-bottom:12px">Published ${esc(formatDate(t.publishedAt||t.createdAt))}</div><button type="button" class="de-ts-btn" data-test-id="${esc(id)}" onclick="openEmbeddedTest(this.dataset.testId)"><i class="fa-solid fa-play"></i> Start Test</button></article>`}).join("");
  }
  function fieldValue(t,key){
    if(key==="topic") return String(t.topic||t.unitName||t.unitTitle||t.unit||t.folderName||"Other Topics").trim();
    if(key==="branch") return String(t.branch||t.branchName||t.department||t.courseBranch||"").trim();
    if(key==="semester") return String(t.semester||t.semesterName||t.semesterNo||t.sem||"").trim();
    if(key==="subject") return String(t.subject||t.subjectName||t.paper||"").trim();
    return String(t[key]||"").trim();
  }
  function uniqueVals(items,key){
    return [...new Map(items.map(t=>fieldValue(t,key)).filter(Boolean).map(v=>[String(v).trim().toLocaleLowerCase(),String(v).trim()])).values()].sort((a,b)=>a.localeCompare(b));
  }
  function folderCard(label,level,count){
    const icons=["fa-code-branch","fa-layer-group","fa-book-open","fa-folder-open"];
    return `<button type="button" class="de-ts-folder-card" data-folder-level="${level}" data-folder-value="${esc(label)}">
      <span class="de-ts-folder-icon"><i class="fa-solid ${icons[level]||"fa-folder"}"></i></span>
      <span class="de-ts-folder-label">${esc(label)}</span>
      <span class="de-ts-folder-count">${count} ${count===1?"item":"items"}</span>
      <i class="fa-solid fa-chevron-right de-ts-folder-arrow"></i></button>`;
  }
  function render(){
    const q=($("deTsSearch")?.value||"").trim().toLowerCase();
    // The folder keys are declared once below, after the branch filter is applied.
    const filtered=deTsTests.filter(t=>{
      const text=[t.title,t.folderName,t.branch,t.semester,t.subject,t.topic,t.description].join(" ").toLowerCase();
      const rawSem=fieldValue(t,"semester");
      const semNo=(String(rawSem).match(/\d+/)||[])[0];
      const branchValue=fieldValue(t,"branch");
      const isCommonBranch=/^(common|common branch|all branches|all branch|all)$/i.test(String(branchValue).trim());
      const isCommonFirstYear=isCommonBranch&&(semNo==="1"||semNo==="2");
      const matchesSearch=!q||text.includes(q)||(!!deTsBranchFilter&&deTsMatch(deTsBranchFilter,q)&&isCommonFirstYear);
      const matchesBranch=!deTsBranchFilter||deTsMatch(branchValue,deTsBranchFilter)||isCommonFirstYear;
      return matchesSearch&&matchesBranch;
    });
    const list=$("deTsList"); if(!list)return;
    if(!deTsLoaded){list.innerHTML='';return;}
    if(deTsCourseFilter){
      const branchTests=filtered.filter(t=>deTsMatch(fieldValue(t,"branch"),deTsCourseFilter.branch)&&deTsMatch(fieldValue(t,"semester"),deTsCourseFilter.semester));
      const allSubjects=[...new Map([...(window.__deCourseLinkedContext?.subjects||[]),...branchTests.map(t=>fieldValue(t,'subject'))].filter(Boolean).map(v=>[String(v).trim().toLocaleLowerCase(),String(v).trim()])).values()].sort((a,b)=>a.localeCompare(b));
      const allMode=!deTsCourseFilter.subject||deTsNorm(deTsCourseFilter.subject)==='allsubjects';
      const matched=branchTests.filter(t=>allMode||deTsMatch(fieldValue(t,"subject"),deTsCourseFilter.subject));
      const topicOf=t=>String(t.topic||t.unitName||t.unitTitle||t.unit||t.folderName||'Other Units').trim()||'Other Units';
      const topics=[...new Set(matched.map(topicOf))].sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));
      const topicMode=!allMode&&!!deTsCourseFilter.topic;
      if($("deTsBack"))$("deTsBack").style.display='inline-flex';
      if($("deTsBreadcrumb"))$("deTsBreadcrumb").textContent=[deTsCourseFilter.branch,deTsCourseFilter.semester,allMode?'Subjects':deTsCourseFilter.subject,deTsCourseFilter.topic||(!allMode?'Units':'')].filter(Boolean).join('  /  ');
      if($("deTsStats"))$("deTsStats").innerHTML=`<div class="de-ts-stat"><b>${allMode?allSubjects.length:(topicMode?matched.filter(t=>topicOf(t)===deTsCourseFilter.topic).length:topics.length)}</b> ${allMode?'Course Subjects':(topicMode?'Published Tests':'Units / Topics')}</div><div class="de-ts-stat"><b>${deTsTests.length}</b> Total Published Tests</div>`;
      if(allMode){
        list.innerHTML=allSubjects.length?`<div class="de-ts-folder-grid">${allSubjects.map(subject=>folderCard(subject,2,branchTests.filter(t=>deTsMatch(t.subject,subject)).length)).join('')}</div>`:'<div class="de-ts-empty"><i class="fa-regular fa-folder-open" style="font-size:30px"></i><p>No subjects are listed in this course yet. Add subjects in Course Content.</p></div>';
        list.querySelectorAll('[data-folder-level="2"]').forEach(btn=>btn.addEventListener('click',()=>{
          deTsCourseFilter.subject=btn.dataset.folderValue;deTsCourseFilter.topic='';render();
          try{history.pushState({pageId:'testSeriesPage',__deTestCourseSubject:deTsCourseFilter.subject},'',location.href)}catch(e){}
        }));
      }else if(!topicMode){
        list.innerHTML=topics.length?`<div class="de-ts-folder-grid">${topics.map(topic=>folderCard(topic,3,matched.filter(t=>topicOf(t)===topic).length)).join('')}</div>`:'<div class="de-ts-empty"><i class="fa-regular fa-folder-open" style="font-size:30px"></i><p>No unit folders found for '+esc(deTsCourseFilter.subject)+'. Publish tests with Unit / Topic names in Admin Panel.</p></div>';
        list.querySelectorAll('[data-folder-level="3"]').forEach(btn=>btn.addEventListener('click',()=>{
          deTsCourseFilter.topic=btn.dataset.folderValue;render();
          try{history.pushState({pageId:'testSeriesPage',__deTestCourseUnit:deTsCourseFilter.topic},'',location.href)}catch(e){}
        }));
      }else{
        const unitTests=matched.filter(t=>topicOf(t)===deTsCourseFilter.topic);
        list.innerHTML=unitTests.length?`<div class="de-ts-grid">${renderTestCards(unitTests)}</div>`:'<div class="de-ts-empty"><i class="fa-regular fa-folder-open" style="font-size:30px"></i><p>No published tests found in this unit.</p></div>';
      }
      return;
    }
    const back=$("deTsBack"), crumb=$("deTsBreadcrumb");
    if(back) back.style.display=deTsPath.length?"inline-flex":"none";
    if(crumb) crumb.textContent=deTsPath.length?deTsPath.map(p=>p.value).join("  /  "):"All Branches";
    if($("deTsStats")) $("deTsStats").innerHTML=`<div class="de-ts-stat"><b>${deTsTests.length}</b> Published Tests</div><div class="de-ts-stat"><b>${filtered.length}</b> Matching Tests</div>`;
    const keys=deTsBranchFilter?["semester","subject","topic"]:["branch","semester","subject","topic"];
    const level=deTsPath.length, visualOffset=deTsBranchFilter?1:0;
    let current=filtered.filter(t=>deTsPath.every((p,i)=>deTsMatch(fieldValue(t,keys[i]),p.value)));
    if(level<keys.length){
      let vals=uniqueVals(current,keys[level]);
      if(q && level===0) vals=uniqueVals(filtered,keys[0]);
      if(!vals.length){list.innerHTML='<div class="de-ts-empty"><i class="fa-regular fa-folder-open" style="font-size:30px"></i><p>No folders found.</p></div>';return;}
      list.innerHTML=`<div class="de-ts-folder-grid">${vals.map(v=>{
        const subset=current.filter(t=>deTsMatch(fieldValue(t,keys[level]),v));
        const nextCount=level===keys.length-1?subset.length:uniqueVals(subset,keys[level+1]).length;
        return folderCard(v,level+visualOffset,nextCount);
      }).join("")}</div>`;
      list.querySelectorAll("[data-folder-level]").forEach(btn=>btn.addEventListener("click",()=>{
        const l=Number(btn.dataset.folderLevel)-visualOffset, value=btn.dataset.folderValue;
        if(l<0)return;
        deTsPath=deTsPath.slice(0,l);deTsPath.push({key:keys[l],value});render();
        try{history.pushState({pageId:"testSeriesPage",__deTestFolderLevel:deTsPath.length},'',location.href)}catch(e){}
      }));
      return;
    }
    if(!current.length){list.innerHTML='<div class="de-ts-empty"><i class="fa-regular fa-folder-open" style="font-size:30px"></i><p>No published tests found in this topic.</p></div>';return;}
    list.innerHTML=renderTestCards(current);
  }

  async function load(){
    if(deTsLoading) return;
    // Render the last successful list immediately; refresh from Firebase in background.
    // Keep this cache limited to the listing data and refresh it after each successful fetch.
    if(!deTsLoaded){
      try {
        const cached=localStorage.getItem("deTsPublishedListCacheV2");
        if(cached){
          const parsed=JSON.parse(cached);
          if(Array.isArray(parsed) && parsed.length){
            deTsTests=parsed; deTsLoaded=true;
            fillSelect("deTsBranch",deTsTests.map(t=>t.branch));
            fillSelect("deTsSemester",deTsTests.map(t=>t.semester));
            fillSelect("deTsSubject",deTsTests.map(t=>t.subject));
            render();
          }
        }
      } catch(cacheError) { console.warn("Test Series cache unavailable", cacheError); }
    }
    deTsLoading=true;
    try{
      /* Test Series is stored in the newsApp Firebase project. */
      let newsAppForTests;
      try { newsAppForTests = getApp("newsApp"); }
      catch (appError) { await new Promise(resolve => setTimeout(resolve, 250)); newsAppForTests = getApp("newsApp"); }
      const database=getDatabase(newsAppForTests);
      const snap=await get(ref(database,"testSeries"));
      const data=snap.val()||{};
      deTsTests=Object.entries(data)
        .map(([id,t])=>({...t,id}))
        .filter(t=>t.status==="published" && t.active!==false)
        .sort((a,b)=>(b.publishedAt||b.createdAt||0)-(a.publishedAt||a.createdAt||0));
      try { localStorage.setItem("deTsPublishedListCacheV2", JSON.stringify(deTsTests)); } catch(cacheError) { console.warn("Could not save Test Series cache",cacheError); }
      fillSelect("deTsBranch",deTsTests.map(t=>t.branch));
      fillSelect("deTsSemester",deTsTests.map(t=>t.semester));
      fillSelect("deTsSubject",deTsTests.map(t=>t.subject));
      deTsLoaded=true;
      render();
    }catch(e){
      console.error("Test Series load error:",e);
      const error=$("deTsErrorBox");
      if(error && !deTsLoaded){error.style.display="block";error.textContent="Test Series load नहीं हो सकी: "+(e.message||"Firebase error");}
      const list=$("deTsList");
      if(list && !deTsLoaded) list.innerHTML='<div class="de-ts-empty"><i class="fa-solid fa-triangle-exclamation"></i><p>Could not load data. Please check your connection and try again.</p><button type="button" class="de-ts-btn" onclick="window.initEmbeddedTestSeries&&window.initEmbeddedTestSeries()">Retry</button></div>';
    }finally{deTsLoading=false;}
  }

  function init(){
    const search=$("deTsSearch");
    if(search&&!search.dataset.tsBound){search.dataset.tsBound="1";search.addEventListener("input",render);}
    const back=$("deTsBack");
    if(back&&!back.dataset.tsBound){back.dataset.tsBound="1";back.addEventListener("click",()=>{window.deTsGoBack();});}
  }

  function loadWhenOpen(){
    init();
    const embedded=!!document.getElementById('deBranchInlineContent')?.contains(document.getElementById('testSeriesPage'));
    deTsBranchFilter=embedded?String(window.__deBranchQuickFilter||''):'';
    const search=$('deTsSearch');if(search)search.value='';
    load();render();
  }
  // Returns true when it handled a folder-level back action.
  window.__deTsPathHasFolder = function(){return deTsPath.length>0;};
  window.__deGetTestSeriesPath = function(){return deTsPath.map(p=>({key:String(p.key||''),value:String(p.value||'')}));};
  window.__deRestoreTestSeriesPath = async function(path){await load();deTsPath=Array.isArray(path)?path.map(p=>({key:String(p.key||''),value:String(p.value||'')})):[];render();return true;};
  window.deTsResetPath = function(){deTsPath.length=0;render();return true;};
  window.deTsResetEmbeddedRoot = function(){deTsCourseFilter=null;deTsPath.length=0;const search=$("deTsSearch");if(search)search.value="";render();return true;};
  window.deTsGoBack = function(){
    if(deTsCourseFilter){
       if(deTsCourseFilter.topic){deTsCourseFilter.topic='';render();return true;}
       if(deTsCourseFilter.subject&&deTsNorm(deTsCourseFilter.subject)!=='allsubjects'){deTsCourseFilter.subject='All Subjects';render();return true;}
       deTsCourseFilter=null;deTsPath.length=0;render();return true;
     }
    if(!deTsPath.length) return false;
    deTsPath.pop();
    render();
    const page=document.getElementById('testSeriesPage');
    if(page && page.classList.contains('active-page')) window.scrollTo({top:0,left:0,behavior:'smooth'});
    return true;
  };
  window.openCourseTestSeries=async function(branch,semester,subject,subjects){
    if(Array.isArray(subjects))window.__deCourseLinkedContext={...(window.__deCourseLinkedContext||{}),branch:String(branch||''),semester:String(semester||''),subjects:subjects.slice()};
    await load();deTsPath.length=0;deTsCourseFilter={branch:String(branch||''),semester:String(semester||''),subject:String(subject||'All Subjects'),topic:''};
    const search=$("deTsSearch");if(search)search.value='';render();
  };
  window.initEmbeddedTestSeries=loadWhenOpen;
  document.addEventListener("DOMContentLoaded",()=>{init();});
})();
