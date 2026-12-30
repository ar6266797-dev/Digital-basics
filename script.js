// tab switching
var tabButtons = document.querySelectorAll(".tab-btn");
var panels = document.querySelectorAll(".panel");

for (var i = 0; i < tabButtons.length; i++) {
  tabButtons[i].addEventListener("click", function () {
    for (var j = 0; j < tabButtons.length; j++) {
      tabButtons[j].classList.remove("active");
      panels[j].classList.remove("active");
    }
    this.classList.add("active");
    var targetId = this.getAttribute("data-target");
    document.getElementById(targetId).classList.add("active");
  });
}

// number converter
var baseNames = {
  2: "Binary",
  8: "Octal",
  10: "Decimal",
  16: "Hexadecimal"
};

var baseRegex = {
  2: /^[01]+$/,
  8: /^[0-7]+$/,
  10: /^[0-9]+$/,
  16: /^[0-9A-F]+$/
};

function convertNumber() {
  var raw = document.getElementById("numInput").value.trim().toUpperCase();
  var fromBase = parseInt(document.getElementById("fromBase").value, 10);
  var toBase = parseInt(document.getElementById("toBase").value, 10);

  var errorBox = document.getElementById("convError");
  var resultBox = document.getElementById("convResult");
  var stepsBox = document.getElementById("convSteps");
  var allBasesBox = document.getElementById("allBases");

  errorBox.textContent = "";
  stepsBox.textContent = "";

  if (!raw) {
    errorBox.textContent = "Please enter a number first.";
    resultBox.textContent = "-";
    allBasesBox.style.display = "none";
    return;
  }

  if (!baseRegex[fromBase].test(raw)) {
    errorBox.textContent = "Invalid digits for " + baseNames[fromBase] + " (base " + fromBase + ").";
    resultBox.textContent = "-";
    allBasesBox.style.display = "none";
    return;
  }

  var dec = parseInt(raw, fromBase);
  if (isNaN(dec) || !Number.isSafeInteger(dec)) {
    errorBox.textContent = "Number is too large. Try a smaller integer.";
    resultBox.textContent = "-";
    allBasesBox.style.display = "none";
    return;
  }

  var finalAns = dec.toString(toBase).toUpperCase();
  resultBox.textContent = finalAns + " (base " + toBase + ")";

  document.getElementById("outBin").textContent = dec.toString(2);
  document.getElementById("outOct").textContent = dec.toString(8);
  document.getElementById("outDec").textContent = dec.toString(10);
  document.getElementById("outHex").textContent = dec.toString(16).toUpperCase();
  allBasesBox.style.display = "grid";

  var lines = [];

  if (fromBase === toBase) {
    lines.push("Input and output base are the same (" + fromBase + ").");
    lines.push("Answer: " + finalAns);
    stepsBox.textContent = lines.join("\n");
    return;
  }

  if (fromBase !== 10) {
    lines.push("Step 1: " + baseNames[fromBase] + " to Decimal");
    var digits = raw.split("");
    var exprParts = [];
    var termVals = [];

    for (var i = 0; i < digits.length; i++) {
      var dVal = parseInt(digits[i], fromBase);
      var pow = digits.length - 1 - i;
      var term = dVal * Math.pow(fromBase, pow);
      var label = /[A-F]/.test(digits[i]) ? digits[i] + "(" + dVal + ")" : digits[i];
      exprParts.push("(" + label + " x " + fromBase + "^" + pow + ")");
      termVals.push(term);
    }

    lines.push(raw + " = " + exprParts.join(" + "));
    lines.push("     = " + termVals.join(" + "));
    lines.push("     = " + dec + " (base 10)");
    lines.push("");
  }

  if (toBase !== 10) {
    var stepLabel = fromBase !== 10 ? "Step 2: " : "Step 1: ";
    lines.push(stepLabel + "Decimal (" + dec + ") to " + baseNames[toBase]);

    if (dec === 0) {
      lines.push("0 / " + toBase + " = 0  | rem = 0");
    } else {
      var temp = dec;
      while (temp > 0) {
        var q = Math.floor(temp / toBase);
        var rem = temp % toBase;
        var remNote = rem >= 10 ? " (" + rem.toString(16).toUpperCase() + ")" : "";
        lines.push(temp + " / " + toBase + " = " + q + "  | rem = " + rem + remNote);
        temp = q;
      }
      lines.push("Read remainders bottom to top -> " + finalAns);
    }
  }

  stepsBox.textContent = lines.join("\n");
}

document.getElementById("convertBtn").addEventListener("click", convertNumber);
document.getElementById("numInput").addEventListener("keydown", function (e) {
  if (e.key === "Enter") {
    convertNumber();
  }
});

document.getElementById("swapBtn").addEventListener("click", function () {
  var fromEl = document.getElementById("fromBase");
  var toEl = document.getElementById("toBase");
  var oldFrom = fromEl.value;
  fromEl.value = toEl.value;
  toEl.value = oldFrom;
});

// logic gates
var gateInfo = {
  AND: { expr: "Y = A . B", ic: "IC 7408", desc: "Output is 1 only when both A and B are 1." },
  OR: { expr: "Y = A + B", ic: "IC 7432", desc: "Output is 1 if any one input (or both) is 1." },
  NOT: { expr: "Y = A'", ic: "IC 7404", desc: "Inverts input A (0 becomes 1, 1 becomes 0)." },
  NAND: { expr: "Y = (A . B)'", ic: "IC 7400", desc: "Opposite of AND. Universal gate." },
  NOR: { expr: "Y = (A + B)'", ic: "IC 7402", desc: "Opposite of OR. Universal gate." },
  XOR: { expr: "Y = A ⊕ B", ic: "IC 7486", desc: "Output is 1 when both inputs are different." },
  XNOR: { expr: "Y = (A ⊕ B)'", ic: "IC 74266", desc: "Output is 1 when both inputs are same." }
};

var inputA = 0;
var inputB = 0;

function calcGate(name, a, b) {
  if (name === "AND") return (a && b) ? 1 : 0;
  if (name === "OR") return (a || b) ? 1 : 0;
  if (name === "NOT") return a ? 0 : 1;
  if (name === "NAND") return (a && b) ? 0 : 1;
  if (name === "NOR") return (a || b) ? 0 : 1;
  if (name === "XOR") return (a !== b) ? 1 : 0;
  if (name === "XNOR") return (a === b) ? 1 : 0;
  return 0;
}

function updateGateUI() {
  var gate = document.getElementById("gateSelect").value;
  var info = gateInfo[gate];
  var isNot = gate === "NOT";

  document.getElementById("gateExpr").textContent = info.expr;
  document.getElementById("gateIC").textContent = info.ic;
  document.getElementById("gateDesc").textContent = info.desc;

  var btnA = document.getElementById("btnA");
  var btnB = document.getElementById("btnB");
  var wrapB = document.getElementById("wrapB");

  btnA.textContent = "A = " + inputA;
  btnA.className = inputA ? "switch-btn on" : "switch-btn";

  btnB.textContent = "B = " + inputB;
  btnB.className = inputB ? "switch-btn on" : "switch-btn";
  wrapB.style.opacity = isNot ? "0.35" : "1";
  btnB.disabled = isNot;

  var out = calcGate(gate, inputA, inputB);
  document.getElementById("led").className = out ? "led on" : "led";
  document.getElementById("outLabel").textContent = out ? "Y = 1 (HIGH)" : "Y = 0 (LOW)";

  var head = document.getElementById("ttHead");
  var body = document.getElementById("ttBody");
  head.innerHTML = isNot
    ? "<tr><th>A</th><th>Y</th></tr>"
    : "<tr><th>A</th><th>B</th><th>Y</th></tr>";
  body.innerHTML = "";

  var rows = isNot ? [[0], [1]] : [[0, 0], [0, 1], [1, 0], [1, 1]];
  for (var i = 0; i < rows.length; i++) {
    var a = rows[i][0];
    var b = isNot ? 0 : rows[i][1];
    var y = calcGate(gate, a, b);

    var tr = document.createElement("tr");
    var isCurrent = isNot ? (a === inputA) : (a === inputA && b === inputB);
    if (isCurrent) {
      tr.className = "active-row";
    }

    if (isNot) {
      tr.innerHTML = "<td>" + a + "</td><td>" + y + "</td>";
    } else {
      tr.innerHTML = "<td>" + a + "</td><td>" + b + "</td><td>" + y + "</td>";
    }
    body.appendChild(tr);
  }
}

document.getElementById("gateSelect").addEventListener("change", updateGateUI);
document.getElementById("btnA").addEventListener("click", function () {
  inputA = inputA ? 0 : 1;
  updateGateUI();
});
document.getElementById("btnB").addEventListener("click", function () {
  inputB = inputB ? 0 : 1;
  updateGateUI();
});

convertNumber();
updateGateUI();
