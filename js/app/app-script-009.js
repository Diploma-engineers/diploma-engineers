/* Embedded: js/app/app-script-009.js */
/* Open the test runner inside this same app.html file. */
window.__pendingTestId = "";
window.openEmbeddedTest = function(testId){
  if(!testId) return;
  window.__pendingTestId = String(testId);
  if(typeof window.navigateTo === "function") window.navigateTo("testRunnerPage");
};
