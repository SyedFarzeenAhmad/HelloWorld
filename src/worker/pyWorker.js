// Load the script (This makes 'loadPyodide' available in global scope)
self.importScripts("https://cdn.jsdelivr.net/pyodide/v0.25.0/full/pyodide.js");

let pyodide;

async function loadPyodideAndPackages() {
    // Capture the instance returned by loadPyodide
    pyodide = await self.loadPyodide();

    // Prepare the stdout redirection once at the start
    await pyodide.runPythonAsync(`
    import sys, io
    sys.stdout = io.StringIO()
  `);
}

// Store the promise so we can wait for it later
let pyodideReadyPromise = loadPyodideAndPackages();

self.onmessage = async (event) => {
    await pyodideReadyPromise;

    const { code } = event.data;

    try {
        // Clear the previous output buffer
        await pyodide.runPythonAsync("sys.stdout.truncate(0); sys.stdout.seek(0)");

        // Run the user's code
        await pyodide.runPythonAsync(code);

        // Grab the printed output from the buffer
        const stdout = pyodide.runPython("sys.stdout.getvalue()");

        // Send the "letter" back to the main thread
        self.postMessage({ result: stdout });
        // Inside your self.onmessage catch block:
    } catch (error) {
        const rawError = error.message;
        const lines = rawError.split('\n');

        // We use .findIndex() and .includes() because we are looking for a partial match
        const tracebackIndex = lines.findIndex(line => line.includes(`File "<exec>"`));

        // If `File "<exec>"` isn't found (index is -1), we just show the last 3 lines as a fallback
        const cleanedError = tracebackIndex !== -1
            ? lines.slice(tracebackIndex).join('\n')
            : lines.slice(-3).join('\n');

        self.postMessage({ error: cleanedError });
    }
}
