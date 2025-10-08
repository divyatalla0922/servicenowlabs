const PASSWORD = "MySecurePass123"; // 🔑 Change this later!
let notes = [];
let editingId = null;

// ---------- LOGIN ----------
function Login() {
const input = document.getElementById("password").value;
if (input === PASSWORD) {
document.getElementById("login-screen").classList.add("hidden");
document.getElementById("app").classList.remove("hidden");
loadNotes();
} else {
document.getElementById("login-error").innerText = "Incorrect password.";
}
}

// ---------- SAVE NOTE ----------
function saveNote() {
const title = document.getElementById("title").value.trim();
const tags = document.getElementById("tags").value.trim();
const content = document.getElementById("content").value.trim();
if (!title || !content) return alert("Title and content are required.");

if (editingId) {
// Update existing note
const note = notes.find(n => n.id === editingId);
note.title = title;
note.tags = tags;
note.content = content;
editingId = null;
} else {
// Create new note
const note = { id: Date.now(), title, tags, content };
notes.push(note);
}

persistNotes();
renderNotes();
clearForm();
}

// ---------- CLEAR FORM ----------
function clearForm() {
document.getElementById("title").value = "";
document.getElementById("tags").value = "";
document.getElementById("content").value = "";
document.querySelector("#note-form button").innerText = "💾 Save Note";
}

// ---------- PERSIST NOTES ----------
function persistNotes() {
const encrypted = CryptoJS.AES.encrypt(JSON.stringify(notes), PASSWORD).toString();
localStorage.setItem("secureNotes", encrypted);
}

// ---------- LOAD NOTES ----------
function loadNotes() {
const encrypted = localStorage.getItem("secureNotes");
if (encrypted) {
try {
const bytes = CryptoJS.AES.decrypt(encrypted, PASSWORD);
notes = JSON.parse(bytes.toString(CryptoJS.enc.Utf8)) || [];
} catch {
notes = [];
}
}
renderNotes();
}

// ---------- RENDER NOTES ----------
function renderNotes(filtered = notes) {
const container = document.getElementById("notes-list");
container.innerHTML = "";

filtered.forEach(note => {
const div = document.createElement("div");
div.className = "note";
div.innerHTML = `
<div class="note-title">${note.title}</div>
<div class="note-tags">${note.tags}</div>
<pre><code class="language-javascript">${note.content.replace(/</g, "&lt;")}</code></pre>
<button onclick="editNote(${note.id})">✏️ Edit</button>
<button onclick="deleteNote(${note.id})">🗑 Delete</button>
`;
container.appendChild(div);
hljs.highlightAll();
});
}

// ---------- EDIT ----------
function editNote(id) {
const note = notes.find(n => n.id === id);
if (!note) return;
document.getElementById("title").value = note.title;
document.getElementById("tags").value = note.tags;
document.getElementById("content").value = note.content;
document.querySelector("#note-form button").innerText = "✅ Update Note";
editingId = id;
window.scrollTo({ top: 0, behavior: "smooth" });
}

// ---------- DELETE ----------
function deleteNote(id) {
if (!confirm("Delete this note?")) return;
notes = notes.filter(n => n.id !== id);
persistNotes();
renderNotes();
}

// ---------- SEARCH ----------
document.getElementById("search").addEventListener("input", e => {
const term = e.target.value.toLowerCase();
const filtered = notes.filter(
n =>
n.title.toLowerCase().includes(term) ||
n.content.toLowerCase().includes(term) ||
n.tags.toLowerCase().includes(term)
);
renderNotes(filtered);
});

