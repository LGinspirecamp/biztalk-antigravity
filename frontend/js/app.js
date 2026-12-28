const API_BASE = "http://localhost:8000"; // 배포 시 실제 백엔드 URL로 변경

const targetButtons = document.querySelectorAll(".target-btn");
const inputText = document.getElementById("inputText");
const outputText = document.getElementById("outputText");
const convertBtn = document.getElementById("convertBtn");
const copyBtn = document.getElementById("copyBtn");
const loadingIndicator = document.getElementById("loadingIndicator");
const errorMessage = document.getElementById("errorMessage");

function showError(message) {
  errorMessage.textContent = message;
  errorMessage.hidden = false;
}

function clearError() {
  errorMessage.textContent = "";
  errorMessage.hidden = true;
}

function setLoading(isLoading) {
  convertBtn.disabled = isLoading;
  loadingIndicator.hidden = !isLoading;
}

targetButtons.forEach((button) => {
  button.addEventListener("click", () => {
    targetButtons.forEach((btn) => {
      btn.classList.remove("active");
      btn.setAttribute("aria-pressed", "false");
    });
    button.classList.add("active");
    button.setAttribute("aria-pressed", "true");
  });
});

async function convertTone() {
  const text = inputText.value.trim();
  const activeBtn = document.querySelector(".target-btn.active");
  const target = activeBtn?.dataset.target;

  clearError();

  if (!text || !target) {
    showError("내용을 입력하고 수신 대상을 선택해주세요.");
    return;
  }

  setLoading(true);

  try {
    const response = await fetch(`${API_BASE}/api/convert`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, target_audience: target }),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    outputText.value = data.converted_text;
    copyBtn.disabled = !data.converted_text;
  } catch (error) {
    showError("변환 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.");
  } finally {
    setLoading(false);
  }
}

async function copyResult() {
  if (!outputText.value) {
    return;
  }

  try {
    await navigator.clipboard.writeText(outputText.value);
    const originalLabel = copyBtn.textContent;
    copyBtn.textContent = "복사됨";
    setTimeout(() => {
      copyBtn.textContent = originalLabel;
    }, 1500);
  } catch (error) {
    showError("클립보드 복사에 실패했습니다. 직접 선택해 복사해주세요.");
  }
}

convertBtn.addEventListener("click", convertTone);
copyBtn.addEventListener("click", copyResult);
