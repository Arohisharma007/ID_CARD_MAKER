// Wait for DOM
document.addEventListener("DOMContentLoaded", () => {
  // inputs
  const nameInput = document.getElementById("name");
  const companyInput = document.getElementById("company");
  const purposeInput = document.getElementById("purpose");
  const dateInput = document.getElementById("date");
  const photoInput = document.getElementById("photo");

  // preview elements
  const displayName = document.getElementById("displayName");
  const displayCompany = document.getElementById("displayCompany");
  const displayPurpose = document.getElementById("displayPurpose");
  const displayDate = document.getElementById("displayDate");
  const visitorPhoto = document.getElementById("visitorPhoto");
  const qrCode = document.getElementById("qrCode");

  // buttons
  const saveBtn = document.getElementById("saveBtn");
  const downloadBtn = document.getElementById("downloadBtn");
  const printBtn = document.getElementById("printBtn");
  const resetBtn = document.getElementById("resetBtn");

  // helper: update preview & QR
  function updatePreview() {
    displayName.textContent = nameInput.value || "---";
    displayCompany.textContent = companyInput.value || "---";
    displayPurpose.textContent = purposeInput.value || "---";
    displayDate.textContent = dateInput.value || "---";

    const qrText = `Name: ${nameInput.value}\nCompany: ${companyInput.value}\nPurpose: ${purposeInput.value}\nDate: ${dateInput.value}`;
    qrCode.src = `https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(qrText)}`;
  }

  // live updates
  [nameInput, companyInput, purposeInput, dateInput].forEach(i => i.addEventListener("input", updatePreview));

  // photo preview
  photoInput.addEventListener("change", e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      visitorPhoto.src = ev.target.result;
      // keep preview updated
      updatePreview();
    };
    reader.readAsDataURL(file);
  });

  // SAVE: push visitor into array in localStorage under "visitorData"
  saveBtn.addEventListener("click", () => {
    const visitor = {
      name: nameInput.value.trim(),
      company: companyInput.value.trim(),
      purpose: purposeInput.value.trim(),
      date: dateInput.value
    };

    if (!visitor.name || !visitor.company || !visitor.purpose || !visitor.date) {
      alert("Please fill all fields before saving.");
      return;
    }

    // read existing
    let list = [];
    try {
      list = JSON.parse(localStorage.getItem("visitorData")) || [];
      if (!Array.isArray(list)) list = [];
    } catch (err) {
      console.warn("Corrupt localStorage visitorData - resetting.", err);
      list = [];
    }

    list.push(visitor);
    localStorage.setItem("visitorData", JSON.stringify(list));
    console.log("Saved visitorData length:", list.length);
    alert("Visitor saved ✔");
  });

  // DOWNLOAD: export all saved visitors to Excel
  downloadBtn.addEventListener("click", () => {
    let saved = [];
    try {
      saved = JSON.parse(localStorage.getItem("visitorData")) || [];
    } catch (err) {
      saved = [];
    }

    if (!saved || saved.length === 0) {
      alert("No saved data found. Save at least one visitor first.");
      return;
    }

    // prepare rows: header + each visitor as a row
    const rows = [
      ["Name", "Company", "Purpose", "Date of Visit"],
      ...saved.map(v => [v.name || "", v.company || "", v.purpose || "", v.date || ""])
    ];

    // build workbook and download (SheetJS)
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(rows);
    XLSX.utils.book_append_sheet(wb, ws, "Visitors");
    XLSX.writeFile(wb, "visitor_records.xlsx");
  });

  // PRINT: print only the idCard (CSS @media print handles visibility)
  printBtn.addEventListener("click", () => {
    window.print();
  });

  // RESET form and preview (does not clear saved data)
  resetBtn.addEventListener("click", () => {
    nameInput.value = "";
    companyInput.value = "";
    purposeInput.value = "";
    dateInput.value = "";
    photoInput.value = "";
    visitorPhoto.src = "";
    qrCode.src = "";
    updatePreview();
  });

  // initial preview update
  updatePreview();
});
