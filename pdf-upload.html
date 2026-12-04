<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="theme-color" content="#0d1b2a">
<title>PDF Upload | Diploma Engineers</title>
<meta name="description" content="Upload Diploma Engineers study PDFs by branch, year and semester.">

<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">

<style>
:root {
    --navy:#0d1b2a;
    --blue:#1d3557;
    --orange:#ff7b00;
    --text:#172033;
    --muted:#667085;
    --line:#e5eaf1;
    --bg:#f5f7fb;
    --success:#16834a;
    --danger:#c62828;
}
*{box-sizing:border-box}
body{
    margin:0;
    color:var(--text);
    background:var(--bg);
    font-family:"Poppins",Arial,sans-serif;
    min-height:100vh;
}
.topbar{
    background:var(--navy);
    color:white;
    padding:16px 20px;
}
.topbar-inner{
    width:min(100%,1080px);
    margin:auto;
    display:flex;
    align-items:center;
    justify-content:space-between;
    gap:16px;
}
.brand{
    color:white;
    text-decoration:none;
    font-size:20px;
    font-weight:700;
}
.brand span{color:#ffbf47}
.back-link{
    color:white;
    text-decoration:none;
    border:1px solid #ffffff55;
    border-radius:9px;
    padding:9px 13px;
    font-size:13px;
    white-space:nowrap;
}
main{
    width:min(100% - 32px,760px);
    margin:34px auto 48px;
}
.intro{text-align:center;margin-bottom:24px}
.intro-icon{
    width:58px;
    height:58px;
    margin:0 auto 12px;
    display:grid;
    place-items:center;
    border-radius:17px;
    background:#fff0e2;
    color:var(--orange);
    font-size:25px;
}
h1{
    margin:0 0 8px;
    color:var(--navy);
    font-size:clamp(23px,4vw,30px);
}
.intro p{margin:0;color:var(--muted);font-size:14px}
.upload-card{
    background:white;
    border:1px solid var(--line);
    border-radius:18px;
    padding:clamp(20px,4vw,32px);
    box-shadow:0 10px 35px rgba(13,27,42,.06);
}
.grid{
    display:grid;
    grid-template-columns:repeat(2,minmax(0,1fr));
    gap:18px;
}
.field{min-width:0}
label{
    display:block;
    margin:0 0 8px;
    color:#273449;
    font-size:13px;
    font-weight:600;
}
select,input[type="text"]{
    width:100%;
    min-height:48px;
    border:1px solid #d8dee8;
    border-radius:10px;
    padding:11px 13px;
    background:white;
    color:var(--text);
    font:inherit;
    font-size:14px;
    outline:none;
}
select:focus,input:focus,.dropzone:focus-within{
    border-color:var(--orange);
    box-shadow:0 0 0 3px #ff7b001c;
}
.file-field{margin-top:20px}
.dropzone{
    display:block;
    padding:25px 16px;
    border:2px dashed #cbd5e1;
    border-radius:13px;
    background:#fbfcfe;
    text-align:center;
    cursor:pointer;
}
.dropzone:hover{border-color:var(--orange);background:#fffaf5}
.dropzone i{
    color:var(--orange);
    font-size:29px;
    margin-bottom:10px;
}
.dropzone strong{
    display:block;
    font-size:14px;
    color:var(--navy);
}
.dropzone small{
    display:block;
    color:var(--muted);
    margin-top:5px;
    font-size:12px;
}
#pdfFile{
    position:absolute;
    width:1px;
    height:1px;
    opacity:0;
    overflow:hidden;
}
.file-info{
    display:none;
    margin-top:12px;
    padding:11px 13px;
    border-radius:10px;
    background:#f3f6fa;
    font-size:12px;
    overflow-wrap:anywhere;
}
.file-info.show{display:block}
.file-info i{color:var(--success);margin-right:7px}
.hint{color:var(--muted);font-size:11px;margin:8px 0 0}
.progress-container{
    display:none;
    margin-top:18px;
}
.progress-container.show{display:block}
.progress-info{
    display:flex;
    justify-content:space-between;
    gap:10px;
    font-size:12px;
    margin-bottom:8px;
}
.progress-track{
    height:10px;
    background:#e9edf3;
    border-radius:20px;
    overflow:hidden;
}
.progress-bar{
    width:0%;
    height:100%;
    background:var(--orange);
    border-radius:20px;
    transition:width .2s;
}
.submit-btn{
    width:100%;
    min-height:50px;
    margin-top:22px;
    border:0;
    border-radius:10px;
    background:var(--orange);
    color:white;
    font:inherit;
    font-weight:600;
    font-size:15px;
    cursor:pointer;
    display:flex;
    justify-content:center;
    align-items:center;
    gap:9px;
}
.submit-btn:hover{background:#e96d00}
.submit-btn:disabled{opacity:.65;cursor:not-allowed}
.status{
    display:none;
    margin-top:16px;
    padding:13px 15px;
    border-radius:10px;
    font-size:13px;
    overflow-wrap:anywhere;
}
.status.show{display:block}
.status.success{color:#11643a;background:#eaf8f0;border:1px solid #bde7ce}
.status.error{color:#a51f1f;background:#fff0f0;border:1px solid #f3c4c4}
.status.info{color:#1d4e89;background:#eef6ff;border:1px solid #c9def8}
.privacy-note{
    margin:18px 0 0;
    color:var(--muted);
    font-size:11px;
    line-height:1.7;
    text-align:center;
}
footer{
    padding:20px 16px;
    text-align:center;
    color:#7a8494;
    font-size:12px;
}
@media(max-width:560px){
    main{margin-top:24px}
    .grid{grid-template-columns:1fr;gap:14px}
    .topbar{padding:13px 15px}
    .brand{font-size:17px}
    .back-link{padding:8px 10px;font-size:12px}
}
</style>
</head>

<body>

<header class="topbar">
    <div class="topbar-inner">
        <a class="brand" href="/">Diploma <span>Engineers</span></a>
        <a class="back-link" href="/" aria-label="Back to home">
            <i class="fa-solid fa-arrow-left"></i> Back to Home
        </a>
    </div>
</header>

<main>

<section class="intro">
    <div class="intro-icon">
        <i class="fa-solid fa-file-pdf"></i>
    </div>
    <h1>Upload Study PDF</h1>
    <p>Select your branch, year and semester, then upload your PDF.</p>
</section>

<section class="upload-card">

<form id="pdfUploadForm">

<div class="grid">

    <div class="field">
        <label for="branch">Branch</label>
        <select id="branch" required>
            <option value="">Select Branch</option>
            <option value="Agricultural Engineering">Agricultural Engineering</option>
            <option value="Civil Engineering">Civil Engineering</option>
            <option value="Computer Science and Engineering">Computer Science and Engineering</option>
            <option value="Electrical Engineering">Electrical Engineering</option>
            <option value="Electronics Engineering">Electronics Engineering</option>
            <option value="Information Technology">Information Technology</option>
            <option value="Mechanical Engineering">Mechanical Engineering</option>
            <option value="Other">Other</option>
        </select>
    </div>

    <div class="field">
        <label for="year">Year</label>
        <select id="year" required>
            <option value="">Select Year</option>
            <option value="First Year">First Year</option>
            <option value="Second Year">Second Year</option>
            <option value="Third Year">Third Year</option>
        </select>
    </div>

    <div class="field">
        <label for="semester">Semester</label>
        <select id="semester" required>
            <option value="">Select Semester</option>
            <option value="1st Semester">1st Semester</option>
            <option value="2nd Semester">2nd Semester</option>
            <option value="3rd Semester">3rd Semester</option>
            <option value="4th Semester">4th Semester</option>
            <option value="5th Semester">5th Semester</option>
            <option value="6th Semester">6th Semester</option>
        </select>
    </div>

    <div class="field">
        <label for="documentTitle">PDF Title (optional)</label>
        <input id="documentTitle" type="text" maxlength="90"
        placeholder="e.g. Engineering Mechanics Notes">
    </div>

</div>

<div class="file-field">

    <label for="pdfFile">Select PDF File</label>

    <label class="dropzone" for="pdfFile">
        <i class="fa-solid fa-cloud-arrow-up"></i>
        <strong>Choose a PDF or tap here</strong>
        <small>PDF only · Maximum file size: 5 GB</small>
    </label>

    <input id="pdfFile" type="file"
    accept=".pdf,application/pdf" required>

    <div class="file-info" id="fileInfo" aria-live="polite"></div>

    <p class="hint">
        Only genuine PDF files are accepted.
    </p>

</div>

<div class="progress-container" id="progressContainer">
    <div class="progress-info">
        <span id="progressText">Uploading PDF...</span>
        <strong id="progressPercent">0%</strong>
    </div>

    <div class="progress-track">
        <div class="progress-bar" id="progressBar"></div>
    </div>
</div>

<button class="submit-btn" id="uploadButton" type="submit">
    <i class="fa-solid fa-upload"></i>
    <span>Upload PDF</span>
</button>

<div class="status" id="statusMessage" role="status" aria-live="polite"></div>

</form>

<p class="privacy-note">
Your selected PDF will be uploaded directly to the configured
Diploma Engineers Google Drive folder.
</p>

</section>
</main>

<footer>
© 2026 Diploma Engineers · Your learning partner for exams, notes and results.
</footer>

<script>
(() => {

    const form = document.getElementById("pdfUploadForm");
    const branch = document.getElementById("branch");
    const year = document.getElementById("year");
    const semester = document.getElementById("semester");
    const title = document.getElementById("documentTitle");
    const fileInput = document.getElementById("pdfFile");
    const fileInfo = document.getElementById("fileInfo");
    const button = document.getElementById("uploadButton");
    const status = document.getElementById("statusMessage");

    const progressContainer = document.getElementById("progressContainer");
    const progressBar = document.getElementById("progressBar");
    const progressText = document.getElementById("progressText");
    const progressPercent = document.getElementById("progressPercent");

    const MAX_SIZE = 5 * 1024 * 1024 * 1024;
    const CHUNK_SIZE = 8 * 1024 * 1024;

    const semesterByYear = {
        "First Year": ["1st Semester", "2nd Semester"],
        "Second Year": ["3rd Semester", "4th Semester"],
        "Third Year": ["5th Semester", "6th Semester"]
    };

    year.addEventListener("change", () => {

        const allowed = semesterByYear[year.value] || [];

        semester.value = "";

        Array.from(semester.options).forEach((option, index) => {

            if (index === 0) return;

            option.hidden = !allowed.includes(option.value);
            option.disabled = !allowed.includes(option.value);

        });

    });

    function showStatus(message, type) {
        status.textContent = message;
        status.className = "status show " + type;
    }

    function formatSize(bytes) {

        if (bytes >= 1024 * 1024 * 1024) {
            return (bytes / (1024 * 1024 * 1024)).toFixed(2) + " GB";
        }

        if (bytes >= 1024 * 1024) {
            return (bytes / (1024 * 1024)).toFixed(2) + " MB";
        }

        return (bytes / 1024).toFixed(1) + " KB";
    }

    function updateProgress(percent) {

        percent = Math.max(0, Math.min(100, percent));

        progressBar.style.width = percent + "%";
        progressPercent.textContent = Math.round(percent) + "%";

    }

    function clean(value) {
        return value
            .replace(/[^\w-]+/g, "-")
            .replace(/-+/g, "-")
            .replace(/^-|-$/g, "");
    }

    fileInput.addEventListener("change", () => {

        const file = fileInput.files && fileInput.files[0];

        fileInfo.classList.remove("show");

        if (!file) return;

        if (!file.name.toLowerCase().endsWith(".pdf")) {

            fileInput.value = "";

            showStatus("Please select a valid PDF file.", "error");

            return;
        }

        if (file.size <= 0 || file.size > MAX_SIZE) {

            fileInput.value = "";

            showStatus("PDF must be between 1 byte and 5 GB.", "error");

            return;
        }

        fileInfo.textContent =
            file.name + " · " + formatSize(file.size);

        fileInfo.classList.add("show");

        status.className = "status";

    });

    // Verify PDF signature
    async function verifyPDF(file) {

        const bytes = await file.slice(0, 5).arrayBuffer();

        const signature = new TextDecoder().decode(bytes);

        return signature === "%PDF-";

    }

    // Upload one chunk directly to Google Drive
    function uploadChunk(uploadUrl, chunk, start, end, total) {

        return new Promise((resolve, reject) => {

            const xhr = new XMLHttpRequest();

            xhr.open("PUT", uploadUrl, true);

            xhr.setRequestHeader(
                "Content-Type",
                "application/pdf"
            );

            xhr.setRequestHeader(
                "Content-Range",
                "bytes " + start + "-" + (end - 1) + "/" + total
            );

            xhr.onload = () => {

                // Google Drive returns 308 for accepted intermediate chunks.
                if (xhr.status === 308) {
                    resolve({
                        complete: false
                    });
                    return;
                }

                // Final chunk successfully uploaded.
                if (xhr.status === 200 || xhr.status === 201) {

                    let result = {};

                    try {
                        result = JSON.parse(xhr.responseText || "{}");
                    } catch (_) {}

                    resolve({
                        complete: true,
                        file: result
                    });

                    return;
                }

                reject(
                    new Error(
                        "Google Drive upload failed. HTTP " + xhr.status +
                        (xhr.responseText ? ": " + xhr.responseText : "")
                    )
                );

            };

            xhr.onerror = () => {
                reject(new Error(
                    "Network or CORS error while uploading to Google Drive."
                ));
            };

            xhr.onabort = () => {
                reject(new Error("Upload was cancelled."));
            };

            xhr.send(chunk);

        });

    }

    // Direct chunk upload
    async function uploadToDrive(uploadUrl, file) {

        let offset = 0;
        let finalResult = null;

        while (offset < file.size) {

            const end = Math.min(
                offset + CHUNK_SIZE,
                file.size
            );

            const chunk = file.slice(offset, end);

            const result = await uploadChunk(
                uploadUrl,
                chunk,
                offset,
                end,
                file.size
            );

            offset = end;

            const percent = (offset / file.size) * 100;

            updateProgress(percent);

            progressText.textContent =
                "Uploaded " + formatSize(offset) +
                " of " + formatSize(file.size);

            if (result.complete) {
                finalResult = result.file;
                break;
            }

        }

        if (!finalResult) {
            throw new Error(
                "Upload did not finish. Google Drive did not confirm the final file."
            );
        }

        return finalResult;

    }

    form.addEventListener("submit", async (event) => {

        event.preventDefault();

        const file = fileInput.files && fileInput.files[0];

        if (!branch.value || !year.value || !semester.value || !file) {

            showStatus(
                "Please select Branch, Year, Semester and a PDF file.",
                "error"
            );

            return;
        }

        if (!semesterByYear[year.value].includes(semester.value)) {

            showStatus(
                "Please select a semester matching the selected year.",
                "error"
            );

            return;
        }

        if (file.size <= 0 || file.size > MAX_SIZE) {

            showStatus(
                "Please select a PDF up to 5 GB.",
                "error"
            );

            return;
        }

        button.disabled = true;

        progressContainer.classList.add("show");

        updateProgress(0);

        button.innerHTML =
            '<i class="fa-solid fa-spinner fa-spin"></i><span>Preparing Upload...</span>';

        try {

            // Check actual PDF file signature
            showStatus("Checking PDF file...", "info");

            const isPDF = await verifyPDF(file);

            if (!isPDF) {
                throw new Error("The selected file is not a valid PDF.");
            }

            const baseName = (
                title.value.trim() ||
                file.name.replace(/\.pdf$/i, "")
            ).replace(/\.pdf$/i, "");

            const storedName = [
                clean(branch.value),
                clean(year.value),
                clean(semester.value),
                clean(baseName)
            ].filter(Boolean).join("_") + ".pdf";

            // Create Google Drive upload session
            button.innerHTML =
                '<i class="fa-solid fa-spinner fa-spin"></i><span>Creating Upload Session...</span>';

            showStatus(
                "Connecting to Google Drive...",
                "info"
            );

            const response = await fetch("/api/upload", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    fileName: storedName,

                    size: file.size,

                    branch: branch.value,

                    year: year.value,

                    semester: semester.value,

                    title: baseName

                })

            });

            const responseText = await response.text();

            let result;

            try {
                result = JSON.parse(responseText);
            } catch (_) {
                throw new Error(
                    "Server returned an unreadable response. Check Vercel Runtime Logs."
                );
            }

            if (!response.ok || !result.success) {

                throw new Error(
                    result.message || "Could not create Google Drive upload session."
                );

            }

            if (!result.uploadUrl) {
                throw new Error(
                    "Google Drive upload URL was not received."
                );
            }

            // Upload PDF directly to Google Drive
            button.innerHTML =
                '<i class="fa-solid fa-spinner fa-spin"></i><span>Uploading PDF...</span>';

            showStatus(
                "Uploading PDF directly to Google Drive. Please keep this page open.",
                "info"
            );

            const driveFile = await uploadToDrive(
                result.uploadUrl,
                file
            );

            showStatus(
                "PDF uploaded successfully! Saved file: " +
                (driveFile.name || storedName),
                "success"
            );

            progressText.textContent = "Upload completed successfully.";

            updateProgress(100);

            form.reset();

            fileInfo.classList.remove("show");

            year.dispatchEvent(new Event("change"));

        } catch (error) {

            console.error("PDF Upload Error:", error);

            showStatus(
                error.message || "Upload failed. Please try again.",
                "error"
            );

        } finally {

            button.disabled = false;

            button.innerHTML =
                '<i class="fa-solid fa-upload"></i><span>Upload PDF</span>';

        }

    });

    year.dispatchEvent(new Event("change"));

})();
</script>

</body>
</html>
