/* Embedded: js/app/app-script-033.js */
function showComingSoonBranch(branchName){const modal=document.getElementById('comingSoonBranchModal');const label=document.getElementById('deComingSoonBranchName');if(label)label.textContent=branchName+' — Coming Soon';if(modal){modal.classList.add('show');document.body.style.overflow='hidden';}}
function closeComingSoonBranch(){const modal=document.getElementById('comingSoonBranchModal');if(modal)modal.classList.remove('show');document.body.style.overflow='';}
document.addEventListener('keydown',function(e){if(e.key==='Escape')closeComingSoonBranch();});
