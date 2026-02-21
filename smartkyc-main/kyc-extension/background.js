chrome.runtime.onMessageExternal.addListener(
  (request, sender, sendResponse) => {

    if (request.type === "SAVE_VAULT") {

      chrome.storage.local.set({ userVault: request.data }, () => {
        console.log("Vault Saved!");
        sendResponse({ status: "saved" });
      });

      return true;
    }
  }
);