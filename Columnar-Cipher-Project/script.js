
const messageInput = document.getElementById("messageInput");
const keywordInput = document.getElementById("keywordInput");
const resultOutput = document.getElementById("resultOutput");
const messageStatus = document.getElementById("messageStatus");

const encryptTab = document.getElementById("encryptTab");
const decryptTab = document.getElementById("decryptTab");

let currentMode = "encrypt";

// Remove spaces, numbers and punctuation
function cleanText(text) {
  return text.toUpperCase().replace(/[^A-Z]/g, "");
}

// Get alphabetical column order.
// Duplicate letters keep their original left-to-right order.
function getColumnOrder(key) {
  return [...key]
    .map((letter, index) => ({ letter, index }))
    .sort((a, b) =>
      a.letter.localeCompare(b.letter) || a.index - b.index
    )
    .map(item => item.index);
}

// Build a row-wise grid
function createGrid(text, columns) {
  const rows = Math.ceil(text.length / columns);
  const grid = [];

  for (let r = 0; r < rows; r++) {
    const row = [];

    for (let c = 0; c < columns; c++) {
      const position = r * columns + c;
      row.push(text[position] || "");
    }

    grid.push(row);
  }

  return grid;
}

// Encryption
function encryptColumnar(plainText, key) {
  const text = cleanText(plainText);
  const columns = key.length;

  if (!text) return "";

  const grid = createGrid(text, columns);
  const order = getColumnOrder(key);

  let cipherText = "";

  for (const column of order) {
    for (let row = 0; row < grid.length; row++) {
      if (grid[row][column]) {
        cipherText += grid[row][column];
      }
    }
  }

  return cipherText;
}

// Decryption
function decryptColumnar(cipherText, key) {
  const text = cleanText(cipherText);
  const columns = key.length;

  if (!text) return "";

  const rows = Math.ceil(text.length / columns);
  const remainder = text.length % columns;
  const order = getColumnOrder(key);

  const grid = Array.from(
    { length: rows },
    () => Array(columns).fill("")
  );

  let position = 0;

  // Fill columns in alphabetical keyword order
  for (const column of order) {
    const columnLength =
      remainder === 0 || column < remainder
        ? rows
        : rows - 1;

    for (let row = 0; row < columnLength; row++) {
      grid[row][column] = text[position++];
    }
  }

  // Read the grid row by row
  let plainText = "";

  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      plainText += grid[row][column];
    }
  }

  return plainText;
}

// Show grid on website
function displayGrid(grid, key) {
  const cipherGrid = document.getElementById("cipherGrid");
  const orderDisplay = document.getElementById("orderDisplay");
  const gridDescription = document.getElementById("gridDescription");

  const columns = key.length;
  const order = getColumnOrder(key);

  cipherGrid.innerHTML = "";
  cipherGrid.style.gridTemplateColumns =
    `repeat(${columns}, minmax(43px, 1fr))`;

  const ranks = Array(columns).fill(0);

  order.forEach((column, index) => {
    ranks[column] = index + 1;
  });

  orderDisplay.textContent =
    "Column reading order: " +
    order.map(index => key[index] + " (" + (index + 1) + ")").join(" → ");

  gridDescription.textContent =
    "The message is arranged row by row using the keyword.";

  // Keyword row
  for (let column = 0; column < columns; column++) {
    const cell = document.createElement("div");
    cell.className = "grid-cell key-cell";
    cell.textContent = key[column];
    cipherGrid.appendChild(cell);
  }

  // Reading rank row
  for (let column = 0; column < columns; column++) {
    const cell = document.createElement("div");
    cell.className = "grid-cell rank-cell";
    cell.textContent = ranks[column];
    cipherGrid.appendChild(cell);
  }

  // Message rows
  grid.forEach(row => {
    row.forEach(letter => {
      const cell = document.createElement("div");
      cell.className = "grid-cell";

      if (letter) {
        cell.textContent = letter;
      } else {
        cell.classList.add("empty-cell");
        cell.textContent = "–";
      }

      cipherGrid.appendChild(cell);
    });
  });
}

// Switch between modes
function setMode(mode) {
  currentMode = mode;

  encryptTab.classList.toggle("selected", mode === "encrypt");
  decryptTab.classList.toggle("selected", mode === "decrypt");

  messageInput.placeholder =
    mode === "encrypt"
      ? "Enter plaintext..."
      : "Enter ciphertext...";
      
  resultOutput.value = "";
  messageStatus.textContent = "";
}

// Run encryption or decryption
function processCipher() {
  const message = messageInput.value;
  const key = cleanText(keywordInput.value);

  if (!cleanText(message)) {
    messageStatus.textContent = "Please enter a message first.";
    return;
  }

  if (!key) {
    messageStatus.textContent = "Please enter a valid keyword.";
    return;
  }

  let result;

  if (currentMode === "encrypt") {
    result = encryptColumnar(message, key);
  } else {
    result = decryptColumnar(message, key);
  }

  resultOutput.value = result;

  // Show a grid based on the message being processed
  const grid = createGrid(cleanText(message), key.length);
  displayGrid(grid, key);

  messageStatus.textContent =
    currentMode === "encrypt"
      ? "Encryption completed successfully."
      : "Decryption completed successfully.";
}

// Clear all fields
function clearAll() {
  messageInput.value = "";
  keywordInput.value = "";
  resultOutput.value = "";
  messageStatus.textContent = "";

  document.getElementById("cipherGrid").innerHTML = "";
  document.getElementById("orderDisplay").textContent = "";
  document.getElementById("gridDescription").textContent =
    "Your columnar transposition grid will appear here.";
}

// Copy result
async function copyOutput() {
  if (!resultOutput.value) {
    messageStatus.textContent = "There is no result to copy.";
    return;
  }

  try {
    await navigator.clipboard.writeText(resultOutput.value);
    messageStatus.textContent = "Result copied successfully.";
  } catch {
    resultOutput.select();
    document.execCommand("copy");
    messageStatus.textContent = "Result copied.";
  }
}

// Create A-Z alphabet reference with numbers
function createAlphabet() {
  const alphabetGrid = document.getElementById("alphabetGrid");

  alphabetGrid.innerHTML = "";

  for (let i = 65; i <= 90; i++) {
    const cell = document.createElement("div");
    cell.className = "alphabet-cell";

    const letter = document.createElement("strong");
    letter.textContent = String.fromCharCode(i);

    const number = document.createElement("span");
    number.textContent = i - 65;

    cell.appendChild(letter);
    cell.appendChild(number);

    alphabetGrid.appendChild(cell);
  }
}

// Highlight navigation item when clicked
document.querySelectorAll(".nav-link").forEach(link => {
  link.addEventListener("click", () => {
    document.querySelectorAll(".nav-link").forEach(item => {
      item.classList.remove("active");
    });

    link.classList.add("active");
  });
});

// Button events
encryptTab.addEventListener("click", () => setMode("encrypt"));
decryptTab.addEventListener("click", () => setMode("decrypt"));

document.getElementById("runCipher").addEventListener("click", processCipher);
document.getElementById("clearTool").addEventListener("click", clearAll);
document.getElementById("copyResult").addEventListener("click", copyOutput);

// Start website
createAlphabet();

// Educational Brute Force Attack Simulator

function generatePermutations(items) {
  if (items.length <= 1) return [items];

  const results = [];

  for (let i = 0; i < items.length; i++) {
    const current = items[i];

    const remaining = items.filter((_, index) => index !== i);

    for (const permutation of generatePermutations(remaining)) {
      results.push([current, ...permutation]);
    }
  }

  return results;
}

// Decrypt using a possible column reading order
function decryptWithOrder(cipherText, columns, order) {
  const rows = Math.ceil(cipherText.length / columns);
  const remainder = cipherText.length % columns;

  const grid = Array.from(
    { length: rows },
    () => Array(columns).fill("")
  );

  let position = 0;

  for (const column of order) {
    const columnLength =
      remainder === 0 || column < remainder
        ? rows
        : rows - 1;

    for (let row = 0; row < columnLength; row++) {
      grid[row][column] = cipherText[position++];
    }
  }

  return grid.map(row => row.join("")).join("");
}

// Simple English text scoring for demonstration
function scoreCandidate(text) {
  const commonWords = [
    "THE", "AND", "HELLO", "WORLD",
    "THIS", "THAT", "HAVE", "YOU",
    "INFORMATION", "SECURITY", "MESSAGE"
  ];

  let score = 0;

  for (const word of commonWords) {
    if (text.includes(word)) {
      score += word.length * 2;
    }
  }

  const vowels = (text.match(/[AEIOU]/g) || []).length;
  const ratio = vowels / Math.max(text.length, 1);

  if (ratio >= 0.25 && ratio <= 0.50) {
    score += 3;
  }

  return score;
}

function runAttackSimulation() {
  const cipherText = cleanText(
    document.getElementById("attackCipherInput").value
  );

  const columns = Number(
    document.getElementById("attackColumns").value
  );

  const status = document.getElementById("attackStatus");
  const results = document.getElementById("attackResults");

  results.innerHTML = "";
  status.textContent = "";

  if (!cipherText) {
    status.textContent = "Please enter an encrypted message.";
    return;
  }

  if (!Number.isInteger(columns) || columns < 2 || columns > 7) {
    status.textContent = "Please enter columns between 2 and 7.";
    return;
  }

  if (columns > cipherText.length) {
    status.textContent = "Columns cannot exceed message length.";
    return;
  }

  const arrangements = generatePermutations(
    Array.from({ length: columns }, (_, index) => index)
  );

  const candidates = arrangements.map(order => {
    const plaintext = decryptWithOrder(cipherText, columns, order);

    return {
      plaintext,
      order,
      score: scoreCandidate(plaintext)
    };
  });

  candidates.sort((a, b) => b.score - a.score);

  status.textContent =
    `${arrangements.length} possible column arrangements tested.`;

  candidates.slice(0, 5).forEach((candidate, index) => {
    const card = document.createElement("div");
    card.className = "attack-candidate";

    const heading = document.createElement("strong");
    heading.textContent = `Candidate ${index + 1}`;

    const message = document.createElement("p");
    message.textContent = candidate.plaintext;

    const order = document.createElement("p");
    order.className = "attack-note";
    order.textContent =
      "Column order: " + candidate.order.map(n => n + 1).join(", ");

    card.append(heading, message, order);
    results.appendChild(card);
  });

  const note = document.createElement("p");
  note.className = "attack-note";
  note.textContent =
    "These are possible results ranked using a simple English-text scoring method. " +
    "The simulator does not guarantee that the original message is identified.";

  results.appendChild(note);
}

document.getElementById("runAttack")
  .addEventListener("click", runAttackSimulation);
