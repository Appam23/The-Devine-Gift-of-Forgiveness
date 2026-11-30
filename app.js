const storageKey = 'divine-gift-reading-journal';
const form = document.querySelector('#journal-form');
const dateInput = document.querySelector('#note-date');
const passageInput = document.querySelector('#note-passage');
const reflectionInput = document.querySelector('#note-reflection');
const journalList = document.querySelector('#journal-list');
const emptyMessage = document.querySelector('#journal-empty');
const statusMessage = document.querySelector('#journal-status');

function todayAsInputDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDate(value) {
  const date = new Date(`${value}T12:00:00`);
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  }).format(date);
}

function readNotes() {
  try {
    const saved = localStorage.getItem(storageKey);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) throw new TypeError('Saved notes must be a list.');
    return parsed.filter(note =>
      note
      && typeof note.id === 'string'
      && typeof note.date === 'string'
      && typeof note.passage === 'string'
      && typeof note.reflection === 'string'
    );
  } catch (error) {
    console.error('Unable to load your saved notes.', error);
    statusMessage.textContent = 'Saved notes could not be loaded from this browser.';
    return [];
  }
}

function writeNotes(notes) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(notes));
    return true;
  } catch (error) {
    console.error('Unable to save your note.', error);
    statusMessage.textContent = 'Could not save your note. Check your browser storage settings.';
    return false;
  }
}

function renderNotes() {
  journalList.replaceChildren();
  emptyMessage.hidden = notes.length > 0;

  for (const note of notes) {
    const item = document.createElement('li');
    item.className = 'journal-card';

    const header = document.createElement('div');
    header.className = 'journal-card-header';

    const date = document.createElement('time');
    date.dateTime = note.date;
    date.textContent = formatDate(note.date);

    const deleteButton = document.createElement('button');
    deleteButton.className = 'delete-note';
    deleteButton.type = 'button';
    deleteButton.textContent = 'Delete';
    deleteButton.setAttribute('aria-label', `Delete note for ${date.textContent}`);
    deleteButton.addEventListener('click', () => deleteNote(note.id));

    const passage = document.createElement('p');
    passage.className = 'journal-passage';
    passage.textContent = note.passage;

    const reflection = document.createElement('p');
    reflection.className = 'journal-reflection';
    reflection.textContent = note.reflection;

    header.append(date, deleteButton);
    item.append(header, passage, reflection);
    journalList.append(item);
  }
}

function deleteNote(id) {
  const updatedNotes = notes.filter(note => note.id !== id);
  if (!writeNotes(updatedNotes)) return;
  notes = updatedNotes;
  renderNotes();
  statusMessage.textContent = 'Note deleted.';
}

let notes = readNotes();
dateInput.value = todayAsInputDate();
renderNotes();

form.addEventListener('submit', event => {
  event.preventDefault();
  const passage = passageInput.value.trim();
  const reflection = reflectionInput.value.trim();

  if (!passage || !reflection) {
    statusMessage.textContent = 'Add a chapter or passage and what inspired you.';
    return;
  }

  const note = {
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`,
    date: dateInput.value,
    passage,
    reflection
  };
  const updatedNotes = [...notes, note].sort((a, b) => b.date.localeCompare(a.date));
  if (!writeNotes(updatedNotes)) return;

  notes = updatedNotes;
  renderNotes();
  passageInput.value = '';
  reflectionInput.value = '';
  dateInput.value = todayAsInputDate();
  statusMessage.textContent = 'Your note has been saved in this browser.';
});
