document.addEventListener("DOMContentLoaded", () => {
  
  const nameInput = document.getElementById("name");
  const companyInput = document.getElementById("company");
  const purposeInput = document.getElementById("purpose");
  const startInput = document.getElementById("startDate");
  const endInput = document.getElementById("endDate");
  const photoInput = document.getElementById("photo");

  const displayName = document.getElementById("displayName");
  const displayCompany = document.getElementById("displayCompany");
  const displayPurpose = document.getElementById("displayPurpose");
  const displayStart = document.getElementById("displayStart");
  const displayEnd = document.getElementById("displayEnd");
  const visitorPhoto = document.getElementById("visitorPhoto");
  const qrCode = document.getElementById("qrCode");

  const saveBtn = document.getElementById("saveBtn");
  const downloadBtn = document.getElementById("downloadBtn");
  const printBtn = document.getElementById("printBtn");
  const resetBtn = document.getElementById("resetBtn");

  function updatePreview() {
    displayName.textContent = nameInput.value || "---";
    displayCompany.textContent = companyInput.value || "---";
    displayPurpose.textContent = purposeInput.value || "---";
    displayStart.textContent = startInput.value || "---";
    displayEnd.textContent = endInput.value || "---";

    const qrData = `
Name: ${nameInput.value}
Company: ${companyInput.value}
Purpose: ${purposeInput.value}
From: ${startInput.value}
To: ${endInput.value}
`;

    qrCode.src = `https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(qrData)}`;
  }

  [nameInput, companyInput, purposeInput, startInput, endInput].forEach(input =>
    input.addEventListener("input", updatePreview)
  );

  photoInput.addEventListener("change", e => {
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onload = ev => {
      visitorPhoto.src = ev.target.result;
      updatePreview();
    };
    reader.readAsDataURL(file);
  });

  saveBtn.addEventListener("click", () => {
    const entry = {
      name: nameInput.value,
      company: companyInput.value,
      purpose: purposeInput.value,
      start: startInput.value,
      end: endInput.value
    };

    let list = JSON.parse(localStorage.getItem("multiVisitor")) || [];
    list.push(entry);
    localStorage.setItem("multiVisitor", JSON.stringify(list));

    alert("Saved ✔");
  });

  downloadBtn.addEventListener("click", () => {
    const saved = JSON.parse(localStorage.getItem("multiVisitor")) || [];

    if (saved.length === 0) {
      alert("No saved data!");
      return;
    }

    const rows = [
      ["Name", "Company", "Purpose", "Start Date", "End Date"],
      ...saved.map(v => [v.name, v.company, v.purpose, v.start, v.end])
    ];

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(rows);
    XLSX.utils.book_append_sheet(wb, ws, "Multi-Day Visitors");

    XLSX.writeFile(wb, "multi_day_visitors.xlsx");
  });

  printBtn.addEventListener("click", () => window.print());

  resetBtn.addEventListener("click", () => {
    nameInput.value = "";
    companyInput.value = "";
    purposeInput.value = "";
    startInput.value = "";
    endInput.value = "";
    photoInput.value = "";
    visitorPhoto.src = "";
    qrCode.src = "";
    updatePreview();
  });

  updatePreview();
});
