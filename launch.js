// Only consider our own extension pages. Works without access to browsing history.
chrome.action.onClicked.addListener(async () => {
  const url = chrome.runtime.getURL('index.html');
  const contexts = chrome.runtime.getContexts
    ? await chrome.runtime.getContexts({contextTypes:['TAB'],documentUrls:[url]}) : [];
  const tab = contexts.find(c => c.tabId >= 0);
  if(tab){
    try {
      await chrome.tabs.update(tab.tabId,{active:true});
      await chrome.windows.update(tab.windowId,{focused:true});
      return;
    } catch { /* The tab may have closed since the query. */ }
  }
  await chrome.tabs.create({url});
});
