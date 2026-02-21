import React from "react";

const VaultForm: React.FC = () => {

  const saveToExtension = () => {

    const data = {
      name: "Harsha",
      email: "harsha@gmail.com",
      phone: "9876543210"
    };

    if (typeof chrome !== "undefined" && chrome.runtime) {

      chrome.runtime.sendMessage(
        "llejnkifbccomhjahkdlokellphgldba",
        {
          type: "SAVE_VAULT",
          data: data
        },
        (response) => {
          alert("Saved to Extension!");
        }
      );

    } else {
      alert("Extension not installed");
    }
  };

  return (
    <div style={{ marginTop: "20px" }}>
      <button onClick={saveToExtension}>
        Save to SmartKYC Extension
      </button>
    </div>
  );
};

export default VaultForm;