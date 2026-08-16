// ===== AuraAI App JS =====

// State
let conversations = JSON.parse(localStorage.getItem('aura_conversations') || '[]');
let currentConvId = null;
let currentMessages = [];
let pendingImage = null;
let isGenerating = false;
let recognition = null;
let isRecording = false;

// DOM Elements
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');
const messagesEl = document.getElementById('messages');
const messagesWrapper = document.getElementById('messagesWrapper');
const welcomeScreen = document.getElementById('welcomeScreen');
const chatArea = document.getElementById('chatArea');
const imageInput = document.getElementById('imageInput');
const imagePreviewArea = document.getElementById('imagePreviewArea');
const imagePreview = document.getElementById('imagePreview');
const removeImageBtn = document.getElementById('removeImageBtn');
const micBtn = document.getElementById('micBtn');
const clearBtn = document.getElementById('clearBtn');
const newChatBtn = document.getElementById('newChatBtn');
const chatHistory = document.getElementById('chatHistory');
const currentChatTitle = document.getElementById('currentChatTitle');
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const sidebar = document.getElementById('sidebar');

// ===== MARKED CONFIG =====
marked.setOptions({
  breaks: true,
  gfm: true,
  highlight: function(code, lang) {
    if (lang && hljs.getLanguage(lang)) {
      return hljs.highlight(code, { language: lang }).value;
    }
    return hljs.highlightAuto(code).value;
  }
});

// ===== CONVERSATION MANAGEMENT =====
function newConversation() {
  currentConvId = Date.now().toString();
  currentMessages = [];
  pendingImage = null;
  showWelcome();
  currentChatTitle.textContent = 'New Conversation';
  renderHistory();
  imagePreviewArea.style.display = 'none';
}

function loadConversation(id) {
  const conv = conversations.find(c => c.id === id);
  if (!conv) return;
  currentConvId = id;
  currentMessages = [...conv.messages];
  currentChatTitle.textContent = conv.title;
  showChat();
  renderMessages();
  renderHistory();
  scrollToBottom();
}

function saveCurrentConversation(title) {
  const existing = conversations.findIndex(c => c.id === currentConvId);
  const conv = {
    id: currentConvId,
    title: title || 'Conversation',
    messages: currentMessages,
    updatedAt: Date.now()
  };
  if (existing >= 0) {
    conversations[existing] = conv;
  } else {
    conversations.unshift(conv);
  }
  localStorage.setItem('aura_conversations', JSON.stringify(conversations.slice(0, 50)));
  renderHistory();
}

function renderHistory() {
  const historyLabel = chatHistory.querySelector('.history-label');
  // Clear items (keep label)
  [...chatHistory.querySelectorAll('.history-item')].forEach(el => el.remove());

  conversations.slice(0, 20).forEach(conv => {
    const item = document.createElement('div');
    item.className = 'history-item' + (conv.id === currentConvId ? ' active' : '');
    item.textContent = conv.title;
    item.title = conv.title;
    item.onclick = () => loadConversation(conv.id);
    chatHistory.appendChild(item);
  });
}

// ===== UI TOGGLE =====
function showWelcome() {
  welcomeScreen.style.display = 'flex';
  messagesWrapper.style.display = 'none';
  messagesEl.innerHTML = '';
}

function showChat() {
  welcomeScreen.style.display = 'none';
  messagesWrapper.style.display = 'block';
}

// ===== RENDER MESSAGES =====
function renderMessages() {
  messagesEl.innerHTML = '';
  currentMessages.forEach(msg => appendMessageDOM(msg.role, msg.content, msg.image));
}

function appendMessageDOM(role, content, imageData) {
  const div = document.createElement('div');
  div.className = `message ${role}`;

  const avatar = document.createElement('div');
  avatar.className = 'message-avatar';
  avatar.textContent = role === 'user' ? 'P' : 'A';

  const msgContent = document.createElement('div');
  msgContent.className = 'message-content';

  const sender = document.createElement('div');
  sender.className = 'message-sender';
  sender.textContent = role === 'user' ? 'You' : 'AuraAI';
  msgContent.appendChild(sender);

  if (imageData) {
    const img = document.createElement('img');
    img.src = imageData;
    img.className = 'message-image';
    msgContent.appendChild(img);
  }

  const textEl = document.createElement('div');
  textEl.className = 'message-text';

  if (role === 'assistant') {
    textEl.innerHTML = renderMarkdown(content);
    addCodeCopyButtons(textEl);
  } else {
    textEl.textContent = content;
  }

  msgContent.appendChild(textEl);
  div.appendChild(avatar);
  div.appendChild(msgContent);
  messagesEl.appendChild(div);
  return div;
}

function renderMarkdown(text) {
  return marked.parse(text);
}

function addCodeCopyButtons(container) {
  container.querySelectorAll('pre').forEach(pre => {
    const code = pre.querySelector('code');
    const lang = code?.className?.replace('language-', '') || 'code';

    const header = document.createElement('div');
    header.className = 'code-header';
    header.innerHTML = `<span>${lang}</span>`;

    const copyBtn = document.createElement('button');
    copyBtn.className = 'copy-btn';
    copyBtn.textContent = 'Copy';
    copyBtn.onclick = () => {
      navigator.clipboard.writeText(code.textContent).then(() => {
        copyBtn.textContent = 'Copied!';
        setTimeout(() => copyBtn.textContent = 'Copy', 2000);
      });
    };
    header.appendChild(copyBtn);
    pre.parentNode.insertBefore(header, pre);
    pre.style.borderRadius = '0 0 14px 14px';
    pre.style.marginTop = '0';
  });

  // Highlight
  container.querySelectorAll('pre code').forEach(el => {
    hljs.highlightElement(el);
  });
}

// ===== TYPING INDICATOR =====
function showTyping() {
  const div = document.createElement('div');
  div.className = 'message assistant';
  div.id = 'typingMsg';

  div.innerHTML = `
    <div class="message-avatar">A</div>
    <div class="message-content">
      <div class="message-sender">AuraAI</div>
      <div class="typing-indicator">
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
      </div>
    </div>`;

  messagesEl.appendChild(div);
  scrollToBottom();
  return div;
}

function removeTyping() {
  document.getElementById('typingMsg')?.remove();
}

// ===== SEND MESSAGE =====
async function sendMessage(text) {
  if (!text && !pendingImage) return;
  if (isGenerating) return;

  const msg = text || (pendingImage ? 'What do you see in this image?' : '');
  const imgData = pendingImage;

  // Show chat if welcome is visible
  if (welcomeScreen.style.display !== 'none') {
    if (!currentConvId) currentConvId = Date.now().toString();
    showChat();
  }

  // Add user message
  currentMessages.push({ role: 'user', content: msg, image: imgData });
  appendMessageDOM('user', msg, imgData);

  // Clear inputs
  userInput.value = '';
  resizeInput();
  pendingImage = null;
  imagePreviewArea.style.display = 'none';

  // Set generating state
  isGenerating = true;
  sendBtn.disabled = true;
  scrollToBottom();

  const typingDiv = showTyping();

  try {
    const response = await fetch('/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: currentMessages.map(m => ({ role: m.role, content: m.content })),
        image: imgData || null
      })
    });

    const data = await response.json();
    removeTyping();

    if (data.status === 'ok') {
      const reply = data.response;
      currentMessages.push({ role: 'assistant', content: reply });
      appendMessageDOM('assistant', reply);

      // Save conversation
      const title = msg.slice(0, 50) + (msg.length > 50 ? '…' : '');
      currentChatTitle.textContent = title;
      saveCurrentConversation(title);
    } else {
      appendError(data.error || 'Something went wrong.');
    }
  } catch (err) {
    removeTyping();
    appendError('Network error. Please check your connection and API key.');
  }

  isGenerating = false;
  sendBtn.disabled = false;
  scrollToBottom();
}

function appendError(msg) {
  const errDiv = document.createElement('div');
  errDiv.className = 'error-toast';
  errDiv.textContent = '⚠️ ' + msg;
  messagesEl.appendChild(errDiv);
}

function scrollToBottom() {
  setTimeout(() => {
    chatArea.scrollTop = chatArea.scrollHeight;
  }, 50);
}

// ===== SUGGESTIONS =====
function useSuggestion(text) {
  userInput.value = text;
  resizeInput();
  sendMessage(text);
}
window.useSuggestion = useSuggestion;

// ===== IMAGE UPLOAD =====
imageInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (ev) => {
    pendingImage = ev.target.result;
    imagePreview.src = pendingImage;
    imagePreviewArea.style.display = 'block';
  };
  reader.readAsDataURL(file);
  imageInput.value = '';
});

removeImageBtn.addEventListener('click', () => {
  pendingImage = null;
  imagePreviewArea.style.display = 'none';
});

// ===== VOICE INPUT =====
if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.lang = 'en-US';

  recognition.onresult = (e) => {
    const transcript = Array.from(e.results).map(r => r[0].transcript).join('');
    userInput.value = transcript;
    resizeInput();
  };

  recognition.onend = () => {
    isRecording = false;
    micBtn.classList.remove('recording');
  };

  micBtn.addEventListener('click', () => {
    if (isRecording) {
      recognition.stop();
    } else {
      recognition.start();
      isRecording = true;
      micBtn.classList.add('recording');
    }
  });
} else {
  micBtn.style.display = 'none';
}

// ===== INPUT EVENTS =====
userInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage(userInput.value.trim());
  }
});

sendBtn.addEventListener('click', () => sendMessage(userInput.value.trim()));

function resizeInput() {
  userInput.style.height = 'auto';
  userInput.style.height = Math.min(userInput.scrollHeight, 200) + 'px';
}
userInput.addEventListener('input', resizeInput);

// ===== CLEAR =====
clearBtn.addEventListener('click', () => {
  if (currentMessages.length === 0) return;
  if (confirm('Clear this conversation?')) {
    currentMessages = [];
    messagesEl.innerHTML = '';
    showWelcome();
    currentChatTitle.textContent = 'New Conversation';
    currentConvId = null;
  }
});

// ===== NEW CHAT =====
newChatBtn.addEventListener('click', newConversation);

// ===== MOBILE SIDEBAR =====
mobileMenuBtn.addEventListener('click', () => {
  sidebar.classList.toggle('mobile-open');
});
document.addEventListener('click', (e) => {
  if (!sidebar.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
    sidebar.classList.remove('mobile-open');
  }
});

// ===== SIDEBAR TOGGLE (desktop) =====
document.getElementById('sidebarToggle').addEventListener('click', () => {
  sidebar.classList.toggle('collapsed');
});

// ===== INIT =====
function init() {
  currentConvId = Date.now().toString();
  renderHistory();
  showWelcome();

  // Load last conversation if any
  if (conversations.length > 0) {
    loadConversation(conversations[0].id);
  }
}

init();
