import { useEffect, useRef, useState } from 'react';

function App() {
  const [output, setOutput] = useState("");
  const [isError, setIsError] = useState(false);
  // Create a state to hold the code the user types
  const [inputCode, setInputCode] = useState("print('Hello World')");
  const workerRef = useRef(null);

  useEffect(() => {
    const worker = new Worker(new URL('./worker/pyWorker.js', import.meta.url));

    worker.onmessage = (event) => {
      const { result, error } = event.data;
      
      if (error) {
        setIsError(true);
        setOutput(error);
      } else {
        setIsError(false);
        setOutput(result);
      }
    };

    workerRef.current = worker;
    return () => worker.terminate();
  }, []);

  const runCode = () => {
    if (workerRef.current) {
      setOutput("Running...");
      // Send the current state value to the worker
      workerRef.current.postMessage({ code: inputCode });
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'monospace' }}>
      <h1>Wasm Worker Runner</h1>
      
      <div style={{ marginBottom: '10px' }}>
        {/* Use a textarea for multi-line code, and bind it to state */}
        <textarea 
          style={{ width: '100%', height: '150px', padding: '10px', background: '#222', color: '#fff' }}
          value={inputCode}
          onChange={(e) => setInputCode(e.target.value)} 
          placeholder="Type your Python code here..."
        />
      </div>

      <button onClick={runCode} style={{ padding: '10px 20px', cursor: 'pointer' }}>
        Execute Python
      </button>

      <div style={{ marginTop: '20px' }}>
        <strong>Console Output:</strong>
      <pre style={{ 
          background: '#000', 
          color: isError ? '#ff5555' : '#0f0', // Red for errors, Green for success
          padding: '15px' 
        }}>
          {output}
      </pre>
      </div>
    </div>
  );
}

export default App;