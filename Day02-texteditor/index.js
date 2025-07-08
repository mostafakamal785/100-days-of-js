const boldButton = document.getElementById("bold");
const superscriptButton = document.getElementById("superscript");
const subscriptButton = document.getElementById("subscript");
const insertOrderedListButton = document.getElementById("insertOrderedList");
const insertUnorderedListButton = document.getElementById(
  "insertUnorderedList"
);
const undoButton = document.getElementById("undo");
const redoButton = document.getElementById("redo");
const createLinkButton = document.getElementById("createLink");
const unlinkButton = document.getElementById("unlink");
const justifyLeftButton = document.getElementById("justifyLeft");
const justifyCenterButton = document.getElementById("justifyCenter");
const justifyRightButton = document.getElementById("justifyRight");
const justifyFullButton = document.getElementById("justifyFull");
const indentButton = document.getElementById("indent");
const outdentButton = document.getElementById("outdent");
const formatSelect = document.getElementById("formatbtn");
const fontNameSelect = document.getElementById("fontname");
const fontSizeSelect = document.getElementById("fontsize");
const textColorInput = document.getElementById("textcolor");
const backgroundColorInput = document.getElementById("backcolor");
const textInputDiv = document.getElementById("textinput");
class HistorySystem {
  buffer;
  currentIndex = 0;
  startIndex = 0;
  endIndex = 0;
  recordIDCounter = 0;

  constructor(capacity, initialData) {
    validateNumber(capacity, "Capacity", {
      start: 1,
      end: 64,
      integerOnly: true,
    });
    capacity = Math.floor(capacity);
    this.buffer = new Array(capacity);
    this.buffer[this.startIndex] = {
      id: 0,
      data: initialData,
      timestamp: Date.now(),
    };
  }

  setRecord(data, keepFuture = false) {
    let atEnd = this.currentIndex === this.endIndex;
    if (this.count === this.capacity)
      this.startIndex = this.normalizedIndex(this.startIndex + 1);
    this.currentIndex = this.normalizedIndex(this.currentIndex + 1);
    if (!keepFuture || atEnd) this.endIndex = this.currentIndex;
    this.buffer[this.currentIndex] = {
      id: ++this.recordIDCounter,
      data: data,
    };
  }

  setRecordData(data) {
    if (this.currentIndex === -1) {
      throw new Error("No record to add to.");
    }
    this.buffer[this.currentIndex].data = data;
  }

  normalizedIndex(index) {
    return (index + this.capacity) % this.capacity;
  }

  getRecord(offset = 0) {
    validateNumber(offset, "Offset", { integerOnly: true });
    if (offset > 0) {
      let boundary = this.normalizedIndex(this.endIndex - this.currentIndex);
      offset = Math.min(boundary, offset);
      return this.buffer[this.normalizedIndex(this.currentIndex + offset)];
    } else if (offset < 0) {
      offset *= -1;
      let boundary = this.normalizedIndex(this.currentIndex - this.startIndex);
      offset = Math.min(boundary, offset);
      return this.buffer[this.normalizedIndex(this.currentIndex - offset)];
    } else {
      return this.buffer[this.currentIndex];
    }
  }

  getRecordID(offset = 0) {
    return this.getRecord(offset).id;
  }

  getRecordData(offset = 0) {
    return this.getRecord(offset).data;
  }

  getRecordOffset() {
    return this.currentIndex - this.endIndex;
  }

  undo() {
    if (this.currentIndex !== this.startIndex)
      this.currentIndex = this.normalizedIndex(this.currentIndex - 1);
    return {
      data: this.buffer[this.currentIndex].data,
      index: this.normalizedIndex(this.currentIndex - this.startIndex),
    };
  }

  redo() {
    if (this.currentIndex !== this.startIndex) {
      this.currentIndex = this.normalizedIndex(this.currentIndex + 1);
    }
    return {
      data: this.buffer[this.currentIndex].data,
      index: this.normalizedIndex(this.currentIndex - this.startIndex),
    };
  }

  jumpToRecord(id) {
    const index = this.buffer.findIndex((r) => r.id === id);
    if (index >= 0) this.currentIndex = index;
    return index >= 0;
  }

  reset(initialData) {
    this.buffer = new Array(this.capacity);
    this.currentIndex = 0;
    this.startIndex = 0;
    this.endIndex = 0;
    this.recordIDCounter = 0;
    this.buffer[this.startIndex] = {
      id: 0,
      data: initialData,
      timestamp: Date.now(),
    };
  }

  *[Symbol.iterator]() {
    let index = this.startIndex;
    while (index !== this.endIndex) {
      yield this.buffer[index];
      index = this.normalizedIndex(index + 1);
    }
    yield this.buffer[index];
  }

  get count() {
    return this.normalizedIndex(this.endIndex - this.startIndex) + 1;
  }

  get capacity() {
    return this.buffer.length;
  }

  get atEnd() {
    return this.currentIndex === this.endIndex;
  }

  get atStart() {
    return this.currentIndex === this.startIndex;
  }
}

const fontlist = [
  "Arial",
  "Times New Roman",
  "Garamond",
  "Georgia",
  "Courier New",
  "Impact",
  "Lucida Console",
  "Tahoma",
  "Trebuchet MS",
  "Verdana",
  "Comic Sans MS",
  "Lucida Sans Unicode",
  "Palatino Linotype",
  "Book Antiqua",
  "MS Serif",
  "New York",
  "Century Gothic",
  "Franklin Gothic Medium",
  "Arial Black",
  "Impact",
  "Wingdings",
  "Copperplate Gothic Light",
  "Lucida Sans Unicode",
  "Palatino",
  "Brush Script MT",
];

const initializer = () => {
  fontlist.map((value) => {
    let option = document.createElement("option");
    option.value = value;
    option.innerHTML = value;
    fontNameSelect.appendChild(option);
  });

  for (let i = 1; i <= 7; i++) {
    let option = document.createElement("option");
    option.value = i;
    option.innerHTML = i;
    fontSizeSelect.appendChild(option);
  }

  fontSizeSelect.value = 3;
};

// const modifyText = (command, defaultValue, value) => {
//   document.execCommand(command, defaultValue, value);
// };

const optionButtons = [
  boldButton,
  superscriptButton,
  subscriptButton,
  insertOrderedListButton,
  insertUnorderedListButton,
  undoButton,
  redoButton,
  justifyLeftButton,
  justifyCenterButton,
  justifyRightButton,
  justifyFullButton,
  indentButton,
  outdentButton,
];

// Function to wrap selected text with a given HTML tag
const wrapSelection = (tagName, attributes = {}) => {
  const selection = window.getSelection();
  if (!selection.rangeCount) return;

  const range = selection.getRangeAt(0);
  const selectedText = range.toString();
  if (!selectedText.trim()) return;

  const element = document.createElement(tagName);
  Object.entries(attributes).forEach(([key, value]) => {
    element.setAttribute(key, value);
  });
  element.textContent = selectedText;

  range.deleteContents();
  range.insertNode(element);
};

superscriptButton.addEventListener("click", () => {
  wrapSelection("sup");
});

subscriptButton.addEventListener("click", () => {
  wrapSelection("sub");
});

insertOrderedListButton.addEventListener("click", () => {
  wrapSelection("ol");
});

insertUnorderedListButton.addEventListener("click", () => {
  wrapSelection("ul");
});

justifyLeftButton.addEventListener("click", () => {
  textInputDiv.style.textAlign = "left";
});

justifyCenterButton.addEventListener("click", () => {
  textInputDiv.style.textAlign = "center";
});

justifyRightButton.addEventListener("click", () => {
  textInputDiv.style.textAlign = "right";
});

justifyFullButton.addEventListener("click", () => {
  textInputDiv.style.textAlign = "justify";
});

indentButton.addEventListener("click", () => {
  const selection = window.getSelection();
  if (!selection.rangeCount) return;
  const range = selection.getRangeAt(0);
  const selectedText = range.toString();
  if (!selectedText.trim()) return;
  const div = document.createElement("div");
  div.style.marginLeft = "40px";
  div.textContent = selectedText;
  range.deleteContents();
  range.insertNode(div);
});

outdentButton.addEventListener("click", () => {
  const selection = window.getSelection();
  if (!selection.rangeCount) return;
  const range = selection.getRangeAt(0);
  const node = range.startContainer.parentNode;
  if (node.style && node.style.marginLeft) {
    node.style.marginLeft = "";
  }
});

undoButton.addEventListener("click", () => {
  const { data } = historySystem.undo();
  textInputDiv.innerHTML = data;
});

redoButton.addEventListener("click", () => {
  const { data } = historySystem.redo();
  textInputDiv.innerHTML = data;
});

// Keep track of every change in the content
textInputDiv.addEventListener("input", () => {
  historySystem.setRecord(textInputDiv.innerHTML);
});

// Initialize the history system with current content
const historySystem = new HistorySystem(20, textInputDiv.innerHTML);

// [
//   formatSelect,
//   fontNameSelect,
//   fontSizeSelect,
//   textColorInput,
//   backgroundColorInput,
// ].forEach((input) => {
//   input.addEventListener("change", () => {
//     modifyText(input.id, false, input.value);
//   });
// });

// createLinkButton.addEventListener("click", () => {
//   let userLink = prompt("Enter a URL");
//   if (/http/i.test(userLink)) {
//     modifyText("createLink", false, userLink);
//   } else {
//     userLink = "http://" + userLink;
//     modifyText("createLink", false, userLink);
//   }
// });

// unlinkButton.addEventListener("click", () => {
//   modifyText("unlink", false, null);
// });

const highlighter = (elements, needsRemoval) => {
  elements.forEach((button) => {
    button.addEventListener("click", () => {
      if (needsRemoval) {
        let alreadyActive = button.classList.contains("active");
        highlighterRemover(elements);
        if (!alreadyActive) {
          button.classList.add("active");
          button.style.backgroundColor = "blue";
        }
      } else {
        button.classList.toggle("active");
        button.style.backgroundColor = "blue";
      }
    });
  });
};

const highlighterRemover = (elements) => {
  elements.forEach((button) => {
    button.classList.remove("active");
  });
};

window.onload = initializer;
