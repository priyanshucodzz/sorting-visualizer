const n = 20;
const array = [];
let audioCtx = null;
let isSorting = false;

init();

function playNote(freq) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    if (audioCtx === null) {
        audioCtx = new AudioContextClass();
    }

    const duration = 0.1;
    const oscillator = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    oscillator.frequency.value = freq;
    gain.gain.value = 0.1;
    gain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + duration);

    oscillator.connect(gain);
    gain.connect(audioCtx.destination);

    oscillator.start();
    oscillator.stop(audioCtx.currentTime + duration);
}

function init() {
    if (isSorting) return;

    for (let i = 0; i < n; i++) {
        array[i] = Math.random();
    }
    showBars();
}

function play(algorithm) {
    if (isSorting) return;

    const copy = [...array];
    const moves = algorithm(copy);
    isSorting = true;
    animate(moves);
}

function animate(moves) {
    if (moves.length === 0) {
        isSorting = false;
        showBars();
        return;
    }

    const move = moves.shift();
    const [i, j] = move.indices;

    if (move.type === "swap") {
        [array[i], array[j]] = [array[j], array[i]];
    } else if (move.type === "overwrite") {
        array[i] = move.value;
    }

    playNote(200 + array[i] * 500);
    if (j !== undefined) {
        playNote(200 + array[j] * 500);
    }

    showBars(move);
    setTimeout(() => animate(moves), 100);
}

function bubbleSort(arr) {
    const moves = [];
    let swapped;

    do {
        swapped = false;
        for (let i = 1; i < arr.length; i++) {
            if (arr[i - 1] > arr[i]) {
                moves.push({ indices: [i - 1, i], type: "swap" });
                [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]];
                swapped = true;
            }
        }
    } while (swapped);

    return moves;
}

function selectionSort(arr) {
    const moves = [];

    for (let i = 0; i < arr.length; i++) {
        let minIdx = i;

        for (let j = i + 1; j < arr.length; j++) {
            if (arr[j] < arr[minIdx]) {
                minIdx = j;
            }
        }

        if (minIdx !== i) {
            moves.push({ indices: [i, minIdx], type: "swap" });
            [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
        }
    }

    return moves;
}

function insertionSort(arr) {
    const moves = [];

    for (let i = 1; i < arr.length; i++) {
        let j = i;

        while (j > 0 && arr[j - 1] > arr[j]) {
            moves.push({ indices: [j - 1, j], type: "swap" });
            [arr[j - 1], arr[j]] = [arr[j], arr[j - 1]];
            j--;
        }
    }

    return moves;
}

// Merge Sort: records each value written back into the array.
function mergeSort(arr) {
    const moves = [];

    function merge(left, mid, right) {
        const leftPart = arr.slice(left, mid + 1);
        const rightPart = arr.slice(mid + 1, right + 1);

        let i = 0;
        let j = 0;
        let k = left;

        while (i < leftPart.length && j < rightPart.length) {
            if (leftPart[i] <= rightPart[j]) {
                arr[k] = leftPart[i++];
            } else {
                arr[k] = rightPart[j++];
            }

            moves.push({ indices: [k], type: "overwrite", value: arr[k] });
            k++;
        }

        while (i < leftPart.length) {
            arr[k] = leftPart[i++];
            moves.push({ indices: [k], type: "overwrite", value: arr[k] });
            k++;
        }

        while (j < rightPart.length) {
            arr[k] = rightPart[j++];
            moves.push({ indices: [k], type: "overwrite", value: arr[k] });
            k++;
        }
    }

    function divide(left, right) {
        if (left >= right) return;

        const mid = Math.floor((left + right) / 2);
        divide(left, mid);
        divide(mid + 1, right);
        merge(left, mid, right);
    }

    divide(0, arr.length - 1);
    return moves;
}

// Quick Sort: uses the last element as the pivot.
function quickSort(arr) {
    const moves = [];

    function swap(i, j) {
        if (i === j) return;
        moves.push({ indices: [i, j], type: "swap" });
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }

    function partition(low, high) {
        const pivot = arr[high];
        let i = low - 1;

        for (let j = low; j < high; j++) {
            if (arr[j] <= pivot) {
                i++;
                swap(i, j);
            }
        }

        swap(i + 1, high);
        return i + 1;
    }

    function sort(low, high) {
        if (low < high) {
            const pivotIndex = partition(low, high);
            sort(low, pivotIndex - 1);
            sort(pivotIndex + 1, high);
        }
    }

    sort(0, arr.length - 1);
    return moves;
}

function showBars(move) {
    const container = document.getElementById("container");
    container.innerHTML = "";

    for (let i = 0; i < array.length; i++) {
        const bar = document.createElement("div");
        bar.classList.add("bar");
        bar.style.height = (array[i] * 100) + "%";

        if (move && move.indices.includes(i)) {
            bar.style.backgroundColor = move.type === "swap" ? "red" : "blue";
        }

        container.appendChild(bar);
    }
}

document.getElementById("initBtn").addEventListener("click", init);
document.getElementById("bubbleSortBtn").addEventListener("click", () => play(bubbleSort));
document.getElementById("selectionSortBtn").addEventListener("click", () => play(selectionSort));
document.getElementById("insertionSortBtn").addEventListener("click", () => play(insertionSort));
document.getElementById("mergeSortBtn").addEventListener("click", () => play(mergeSort));
document.getElementById("quickSortBtn").addEventListener("click", () => play(quickSort));
