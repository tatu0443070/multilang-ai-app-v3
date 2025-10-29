
const imageUpload = document.getElementById('imageUpload');
const preview = document.getElementById('preview');
const textInput = document.getElementById('textInput');
const detectBtn = document.getElementById('detectBtn');

let mobilenetModel = null;

// モデルロード
async function loadModel() {
  detectBtn.textContent = 'モデル読み込み中...';
  mobilenetModel = await mobilenet.load();
  detectBtn.textContent = '画像をアップロードしてください';
}
loadModel();

// プレビュー + 自動判定
imageUpload.addEventListener('change', async (event) => {
  const file = event.target.files[0];
  if (!file) return;

  const objectURL = URL.createObjectURL(file);
  preview.src = objectURL;
  preview.classList.remove('hidden');
  detectBtn.textContent = '画像を解析中...';

  const waitForModel = async () => {
    while (!mobilenetModel) {
      await new Promise(r => setTimeout(r, 200));
    }
  };
  await waitForModel();

  try {
    const predictions = await mobilenetModel.classify(preview);
    if (predictions && predictions.length > 0) {
      const rawLabel = predictions[0].className.split(',')[0].trim();
      translateToIndonesian(rawLabel);
    } else {
      detectBtn.textContent = '判定できませんでした。';
      textInput.value = '';
    }
  } catch (err) {
    console.error('AI判定エラー:', err);
    detectBtn.textContent = '解析に失敗しました';
  } finally {
    URL.revokeObjectURL(objectURL);
  }
});

// 翻訳
async function translateToIndonesian(englishText) {
  detectBtn.textContent = '翻訳中...';
  try {
    const endpoint = 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=id&dt=t&q=' + encodeURIComponent(englishText);
    const res = await fetch(endpoint);
    const data = await res.json();
    const translated = (data && data[0] && data[0][0] && data[0][0][0]) ? data[0][0][0] : englishText;
    textInput.value = translated;
  } catch (err) {
    console.error('翻訳エラー:', err);
    textInput.value = englishText;
  } finally {
    detectBtn.textContent = '画像をアップロードしてください';
  }
}

// Web Speech API でオフライン音声出力
function speak(langCode) {
  const text = textInput.value.trim();
  if (!text) {
    alert('テキストを入力してください');
    return;
  }
  if (!('speechSynthesis' in window)) {
    alert('このブラウザでは音声再生がサポートされていません。');
    return;
  }

  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = langCode;
  utter.rate = 1.0;
  utter.pitch = 1.0;
  window.speechSynthesis.speak(utter);
}
