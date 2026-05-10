// ==================== MOCK AI RESPONSES ====================

const aiResponses = [
    "That's a great question! Let me think about that...",
    "Interesting! From my perspective, I think...",
    "I appreciate that query. Here's what I believe...",
    "That's definitely worth exploring. Consider this...",
    "Great point! Let me elaborate on that...",
    "Absolutely! This is how I see it...",
    "That's a thoughtful question. In my analysis...",
    "Exactly! This connects to several important aspects...",
    "I completely understand where you're coming from...",
    "This is a nuanced topic. Let me break it down...",
];

const technicalResponses = [
    "In terms of technical implementation, I'd recommend...",
    "From a development perspective, consider using...",
    "The best approach for this would be to...",
    "For optimal performance, I suggest...",
    "Here's the technical breakdown...",
    "Using modern best practices, you should...",
];

const businessResponses = [
    "From a business strategy standpoint...",
    "This aligns well with market trends...",
    "In terms of ROI and business impact...",
    "Considering your business goals...",
    "For scalability and growth...",
];

const creativeResponses = [
    "That's a creative angle! Let me explore that...",
    "I love where you're going with this...",
    "That's innovative thinking! Consider...",
    "Building on that creative idea...",
    "That sparks an interesting thought...",
];

// Function to get a random AI response
function getRandomAIResponse() {
    const allResponses = [...aiResponses, ...technicalResponses, ...businessResponses, ...creativeResponses];
    return allResponses[Math.floor(Math.random() * allResponses.length)];
}

// ==================== DOM ELEMENTS ====================

const messageForm = document.getElementById('messageForm');
const messageInput = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');
const messagesContainer = document.getElementById('messagesContainer');
const newChatBtn = document.getElementById('newChatBtn');
const clearChatBtn = document.getElementById('clearChatBtn');
const conversationsList = document.getElementById('conversationsList');

// ==================== STORAGE KEYS ====================

const STORAGE_KEY = 'hamarAI_conversations';
const CURRENT_CHAT_KEY = 'hamarAI_currentChat';

// ==================== STATE MANAGEMENT ====================

let currentChatId = null;
let conversations = [];
let currentMessages = [];

// ==================== INITIALIZATION ====================

function init() {
    loadConversations();
    startNewChat();
    attachEventListeners();
    renderConversationsList();
}

function attachEventListeners() {
    messageForm.addEventListener('submit', handleSendMessage);
    newChatBtn.addEventListener('click', startNewChat);
    clearChatBtn.addEventListener('click', clearCurrentChat);
    messageInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage(e);
        }
    });
}

// ==================== CONVERSATION MANAGEMENT ====================

function loadConversations() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
        conversations = JSON.parse(stored);
    }
}

function saveConversations() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
}

function startNewChat() {
    currentChatId = Date.now().toString();
    currentMessages = [];
    clearMessages();
    saveCurrentChat();
    renderConversationsList();
    messageInput.focus();
}

function clearCurrentChat() {
    if (confirm('Are you sure you want to clear this chat?')) {
        startNewChat();
    }
}

function saveCurrentChat() {
    if (currentMessages.length > 0) {
        const existingIndex = conversations.findIndex(c => c.id === currentChatId);
        const summary = currentMessages[0].text.substring(0, 50) + '...';
        const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        if (existingIndex !== -1) {
            conversations[existingIndex] = {
                id: currentChatId,
                messages: currentMessages,
                summary: summary,
                timestamp: timestamp
            };
        } else {
            conversations.unshift({
                id: currentChatId,
                messages: currentMessages,
                summary: summary,
                timestamp: timestamp
            });
        }

        // Keep only last 20 conversations
        if (conversations.length > 20) {
            conversations = conversations.slice(0, 20);
        }

        saveConversations();
    }
}

function loadChat(chatId) {
    const chat = conversations.find(c => c.id === chatId);
    if (chat) {
        currentChatId = chatId;
        currentMessages = [...chat.messages];
        clearMessages();
        currentMessages.forEach(msg => addMessageToDOM(msg));
        renderConversationsList();
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }
}

// ==================== MESSAGE HANDLING ====================

async function handleSendMessage(e) {
    e.preventDefault();

    const userMessage = messageInput.value.trim();
    if (!userMessage) return;

    // Clear input
    messageInput.value = '';
    messageInput.focus();

    // Add user message to DOM and state
    const userMessageObj = {
        type: 'user',
        text: userMessage,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    currentMessages.push(userMessageObj);
    addMessageToDOM(userMessageObj);

    // Remove welcome message if it exists
    const welcomeMsg = messagesContainer.querySelector('.welcome-message');
    if (welcomeMsg) {
        welcomeMsg.remove();
    }

    // Show typing indicator
    showTypingIndicator();

    // Simulate AI thinking time (1-2 seconds)
    await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 700));

    // Remove typing indicator
    removeTypingIndicator();

    // Add AI response
    const aiMessage = {
        type: 'ai',
        text: getRandomAIResponse(),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    currentMessages.push(aiMessage);
    addMessageToDOM(aiMessage);

    // Save chat
    saveCurrentChat();
    renderConversationsList();

    // Auto-scroll to latest message
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function addMessageToDOM(message) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${message.type}`;

    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    contentDiv.textContent = message.text;

    messageDiv.appendChild(contentDiv);
    messagesContainer.appendChild(messageDiv);
}

function showTypingIndicator() {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message ai';
    messageDiv.id = 'typingIndicator';

    const typingDiv = document.createElement('div');
    typingDiv.className = 'typing-indicator';
    typingDiv.innerHTML = '<div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div>';

    messageDiv.appendChild(typingDiv);
    messagesContainer.appendChild(messageDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function removeTypingIndicator() {
    const typingIndicator = document.getElementById('typingIndicator');
    if (typingIndicator) {
        typingIndicator.remove();
    }
}

function clearMessages() {
    messagesContainer.innerHTML = '';
}

// ==================== CONVERSATIONS LIST ====================

function renderConversationsList() {
    conversationsList.innerHTML = '';

    if (conversations.length === 0) {
        const emptyMsg = document.createElement('p');
        emptyMsg.style.color = 'var(--text-tertiary)';
        emptyMsg.style.fontSize = '12px';
        emptyMsg.style.textAlign = 'center';
        emptyMsg.textContent = 'No conversations yet';
        conversationsList.appendChild(emptyMsg);
        return;
    }

    conversations.forEach(chat => {
        const item = document.createElement('div');
        item.className = `conversation-item ${chat.id === currentChatId ? 'active' : ''}`;
        item.textContent = `${chat.timestamp} - ${chat.summary}`;
        item.addEventListener('click', () => loadChat(chat.id));
        conversationsList.appendChild(item);
    });
}

// ==================== INITIALIZE APP ====================

document.addEventListener('DOMContentLoaded', init);
