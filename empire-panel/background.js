// The toolbar icon opens the settings in the game's tab, also when the panel itself is switched off.
// It works only on tabs where the panel runs; elsewhere the icon is grey.
chrome.action.disable();
chrome.runtime.onMessage.addListener((m, from) => { if (m === 'empire-panel-here' && from.tab) chrome.action.enable(from.tab.id); });
chrome.action.onClicked.addListener((tab) => { chrome.tabs.sendMessage(tab.id, 'empire-panel-settings').catch(() => { /* the game was not reloaded after an update */ }); });
