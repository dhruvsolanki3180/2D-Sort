// UI Elements
const container = document.getElementById('visualization-container');
const algoSelect = document.getElementById('algorithm');
const sizeSlider = document.getElementById('array-size');
const speedSlider = document.getElementById('speed');
const generateBtn = document.getElementById('generate-btn');

const runBtn = document.getElementById('run-btn');
const pauseBtn = document.getElementById('pause-btn');
const stopBtn = document.getElementById('stop-btn');

const currentAlgoDisplay = document.getElementById('current-algo');
const currentComplexityDisplay = document.getElementById('current-complexity');
const currentSizeDisplay = document.getElementById('current-size');
const speedValBox = document.getElementById('speed-val');
const sizeValBox = document.getElementById('size-val');

// State
let array = [];
let bars = [];
let isSorting = false;
let delay = 50;
let isPaused = false;
let isStopped = false;
let resolvePause = null;

// Time Complexities mapping
const algoInfo = {
    none: { name: 'None', complexity: 'N/A' },
    bubble: { name: 'Bubble Sort', complexity: 'O(n²)' },
    insertion: { name: 'Insertion Sort', complexity: 'O(n²)' },
    merge: { name: 'Merge Sort', complexity: 'O(n log n)' },
    quick: { name: 'Quick Sort', complexity: 'O(n log n)' }
};

// Initialization
function init() {
    updateSpeed();
    updateSize();
    updateAlgorithm();
    generateArray();

    // Event Listeners
    sizeSlider.addEventListener('input', () => {
        updateSize();
        generateArray();
    });
    speedSlider.addEventListener('input', updateSpeed);
    algoSelect.addEventListener('change', updateAlgorithm);
    
    generateBtn.addEventListener('click', generateArray);
    
    runBtn.addEventListener('click', () => {
        const val = algoSelect.value;
        if (val !== 'none') {
            startSorting(val);
        } else {
            alert('Please select a sorting method first!');
        }
    });

    pauseBtn.addEventListener('click', togglePause);
    stopBtn.addEventListener('click', stopSorting);
}

function updateSpeed() {
    const val = parseInt(speedSlider.value);
    speedValBox.textContent = val;
    // Delay calculation (1 to 100 range)
    delay = 101 - val;
}

function updateSize() {
    const val = sizeSlider.value;
    sizeValBox.textContent = val;
    currentSizeDisplay.textContent = val;
}

function updateAlgorithm() {
    const val = algoSelect.value;
    currentAlgoDisplay.textContent = algoInfo[val].name;
    currentComplexityDisplay.textContent = algoInfo[val].complexity;
}

// We don't need getColor or updateBarPosition anymore for vertical bars
// Generate new random array
function generateArray() {
    if (isSorting) return;
    
    container.innerHTML = '';
    array = [];
    bars = [];
    const size = parseInt(sizeSlider.value);
    
    for (let i = 0; i < size; i++) {
        // Random value for height (10 to 100)
        const val = Math.floor(Math.random() * 90) + 10;
        array.push(val);
        
        const bar = document.createElement('div');
        bar.classList.add('bar');
        
        bar.style.height = `${val}%`;
        
        container.appendChild(bar);
        bars.push(bar);
    }
}

// Control UI State
function toggleControls(disabled) {
    algoSelect.disabled = disabled;
    sizeSlider.disabled = disabled;
    generateBtn.disabled = disabled;
    runBtn.disabled = disabled;
    pauseBtn.disabled = !disabled;
    stopBtn.disabled = !disabled;
}

function togglePause() {
    if (!isSorting) return;
    isPaused = !isPaused;
    if (isPaused) {
        pauseBtn.textContent = 'Resume';
        pauseBtn.style.backgroundColor = '#fbbf24'; // Yellow
        pauseBtn.style.color = '#000';
    } else {
        pauseBtn.textContent = 'Pause';
        pauseBtn.style.backgroundColor = ''; 
        pauseBtn.style.color = '';
        if (resolvePause) resolvePause();
    }
}

function stopSorting() {
    isStopped = true;
    if (isPaused) {
        isPaused = false;
        if (resolvePause) resolvePause();
    }
}

// Utility: Sleep for animation
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms)).then(async () => {
        if (isStopped) throw new Error('Stopped');
        if (isPaused) {
            await new Promise(r => resolvePause = r);
        }
        if (isStopped) throw new Error('Stopped');
    });
}

// Utility to swap two elements in DOM and array
async function swap(i, j) {
    bars[i].className = 'bar swap';
    bars[j].className = 'bar swap';
    
    await sleep(delay);
    
    // Swap array values
    let temp = array[i];
    array[i] = array[j];
    array[j] = temp;
    
    // Swap heights visually
    bars[i].style.height = `${array[i]}%`;
    bars[j].style.height = `${array[j]}%`;
    
    await sleep(delay);
    
    bars[i].className = 'bar';
    bars[j].className = 'bar';
}

// Sorting Control
async function startSorting(algo) {
    if (isSorting) return;
    isSorting = true;
    isStopped = false;
    isPaused = false;
    pauseBtn.textContent = 'Pause';
    pauseBtn.style.backgroundColor = '';
    pauseBtn.style.color = '';
    
    toggleControls(true);
    
    try {
        if (algo === 'bubble') await bubbleSort();
        else if (algo === 'quick') await quickSort(0, array.length - 1);
        else if (algo === 'insertion') await insertionSort();
        else if (algo === 'merge') await mergeSort(0, array.length - 1);
        
        if (!isStopped) {
            // Flash success state
            for (let i = 0; i < bars.length; i++) {
                if (isStopped) throw new Error('Stopped');
                bars[i].style.backgroundColor = '#10b981'; // Green
                await sleep(5);
            }
        }
    } catch (e) {
        if (e.message !== 'Stopped') {
            console.error(e);
        } else {
            console.log('Sorting stopped');
            // reset classes
            for (let i = 0; i < bars.length; i++) {
                bars[i].className = 'bar';
                bars[i].style.backgroundColor = '';
            }
        }
    }
    
    isSorting = false;
    isStopped = false;
    isPaused = false;
    toggleControls(false);
}

// --- ALGORITHMS ---

// 1. Bubble Sort
async function bubbleSort() {
    const n = array.length;
    for (let i = 0; i < n - 1; i++) {
        for (let j = 0; j < n - i - 1; j++) {
            bars[j].className = 'bar compare';
            bars[j+1].className = 'bar compare';
            
            await sleep(delay);
            
            if (array[j] > array[j+1]) {
                await swap(j, j+1);
            } else {
                bars[j].className = 'bar';
                bars[j+1].className = 'bar';
            }
        }
    }
}

// 2. Insertion Sort
async function insertionSort() {
    const n = array.length;
    for (let i = 1; i < n; i++) {
        let j = i;
        while (j > 0 && array[j - 1] > array[j]) {
            bars[j].className = 'bar compare';
            bars[j-1].className = 'bar compare';
            await sleep(delay);
            await swap(j, j - 1);
            j--;
        }
    }
}

// 3. Merge Sort
async function mergeSort(l, r) {
    if (l >= r) return;
    const m = l + Math.floor((r - l) / 2);
    await mergeSort(l, m);
    await mergeSort(m + 1, r);
    await merge(l, m, r);
}

async function merge(l, m, r) {
    // For visualizer scatter plot, an in-place merge is necessary to animate swaps
    // Standard merge sort allocates new arrays which breaks DOM tracking easily
    // We'll use a simple in-place merge for visualization purposes
    let i = l;
    let j = m + 1;
    
    while (i <= m && j <= r) {
        bars[i].className = 'bar compare';
        bars[j].className = 'bar compare';
        await sleep(delay);
        
        if (array[i] <= array[j]) {
            bars[i].className = 'bar';
            bars[j].className = 'bar';
            i++;
        } else {
            // Shift everything right
            for (let k = j; k > i; k--) {
                await swap(k, k - 1);
            }
            // Update pointers
            i++;
            m++;
            j++;
        }
    }
}

// 4. Quick Sort
async function quickSort(low, high) {
    if (low < high) {
        let pi = await partition(low, high);
        await quickSort(low, pi - 1);
        await quickSort(pi + 1, high);
    }
}

async function partition(low, high) {
    let pivot = array[high];
    bars[high].className = 'bar compare';
    
    let i = (low - 1);
    
    for (let j = low; j <= high - 1; j++) {
        bars[j].className = 'bar compare';
        await sleep(delay);
        
        if (array[j] < pivot) {
            i++;
            await swap(i, j);
        } else {
            bars[j].className = 'bar';
        }
    }
    
    bars[high].className = 'bar';
    if (i + 1 !== high) {
        await swap(i + 1, high);
    }
    
    return (i + 1);
}

// Start app
init();
