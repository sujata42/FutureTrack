import React, { useState, useRef } from "react";

export default function InterviewPractice() {
  const [mode, setMode] = useState("record");
  const [recording, setRecording] = useState(false);
  const [mediaBlobUrl, setMediaBlobUrl] = useState(null);
  const [file, setFile] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const streamRef = useRef(null);

  // --- UI/STATE MANAGEMENT ---

  const startRecording = async () => {
    setAnalysis(null);
    setMediaBlobUrl(null);
    setRecording(true);
    chunksRef.current = [];

    try {
      // We are deliberately suppressing the default window.alert here as per instructions
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        console.error("Browser does not support recording.");
        return;
      }

      // Request media stream with audio and video
      // Note: Video capture is included for visual feedback, but only audio is processed by the backend.
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
        video: true
      });

      // Attach stream to a preview element (if one were present, currently we just record it)
      // For this single-file React component, we'll keep the video display logic simple.
      streamRef.current = stream;

      if (typeof MediaRecorder === 'undefined') {
        console.error("MediaRecorder not supported in this browser.");
        stream.getTracks().forEach(track => track.stop());
        setRecording(false);
        return;
      }

      // Record as webm for compatibility
      const mr = new MediaRecorder(stream, {
        mimeType: "video/webm;codecs=vp8,opus"
      });

      mr.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };

      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "video/webm" });
        const url = URL.createObjectURL(blob);
        setMediaBlobUrl(url);
        // Create a File object from the Blob for sending to the backend
        setFile(new File([blob], `recording-${Date.now()}.webm`, { type: "video/webm" }));
        stream.getTracks().forEach(track => track.stop());
      };

      mr.start();
      mediaRecorderRef.current = mr;
    } catch (err) {
      console.error("Error accessing media devices:", err);
      setRecording(false);
      if (streamRef.current) streamRef.current.getTracks().forEach(track => track.stop());
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current = null;
    }
    setRecording(false);
  };

  const handleUploadFile = (e) => {
    clearState();
    const f = e.target.files[0];
    setFile(f);
  };

  const clearState = () => {
    setFile(null);
    setMediaBlobUrl(null);
    setAnalysis(null);
    setLoading(false);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  };

  // --- AI ANALYSIS LOGIC ---

  const analyzeRecording = async () => {
    if (!file) {
      console.error("No file recorded or chosen.");
      return;
    }

    setLoading(true);
    setAnalysis(null);

    // --- STEP 1: Upload file to Backend for Transcription, Grammar (LanguageTool), and Analysis (Gemini) ---
    
    const formData = new FormData();
    formData.append("file", file); // Send the video/audio file

    try {
      // NOTE: Using localhost:5000 as defined in the original code. Ensure the Flask server is running.
      const response = await fetch("https://1v85h740-5000.inc1.devtunnels.ms/api/interview/analyze", {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Backend analysis failed with status: ${response.status}`);
      }

      const data = await response.json();
      
      // The backend (Flask/Python) should return the full analysis structure including Gemini's output
      if (data && data.status === "ok" && data.analysis) {
          setAnalysis(data.analysis);
      } else {
          // If the backend failed to return structured data, display the raw error if possible
          const errorMsg = data.error || "Invalid or empty response from backend.";
          throw new Error(errorMsg);
      }
    } catch (err) {
      console.error('Backend Communication Error:', err);
      // Display error message clearly on the screen (using console.error instead of alert as per instructions)
      alert(`Analysis failed. Please ensure your backend server (Flask/Python) is running at http://localhost:5000 and check the browser console for details: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // --- UI RENDERING ---

  const renderRecordingUI = () => (
    <div className="card-content">
      <div className="status-area">
        {recording && <p className="status-text recording-status">🔴 Recording... Click Stop when finished.</p>}
        <div className="button-area">
          {!recording ? (
            <button className="action-button-start" onClick={startRecording} disabled={loading}>
              Start Recording
            </button>
          ) : (
            <button className="action-button-stop" onClick={stopRecording} disabled={loading}>
              Stop Recording
            </button>
          )}
          <button className="btn-clear" onClick={clearState} disabled={loading}>
            Clear
          </button>
        </div>
      </div>
      
      {/* Video Preview */}
      {mediaBlobUrl && (
        <div className="video-preview">
          <h4>Video Preview:</h4>
          {/* Using a key prop to force re-render when the URL changes ensures proper media loading */}
          <video key={mediaBlobUrl} src={mediaBlobUrl} controls className="recording-video" /> 

          <button className="action-button-analyze" onClick={analyzeRecording} disabled={loading || !file}>
            {loading ? "Analyzing..." : "Analyze Recording"}
          </button>
        </div>
      )}
      {file && !mediaBlobUrl && <div className="file-info">File recorded: <strong>{file.name}</strong></div>}
    </div>
  );

  const renderUploadUI = () => (
    <div className="card-content">
      <h4>Upload Video or Audio</h4>
      <input 
        type="file" 
        accept="video/*,audio/*" 
        onChange={handleUploadFile} 
        className="file-input" 
      />
      
      <div className="button-area" style={{ marginTop: '1rem' }}>
        <button className="action-button-analyze" onClick={analyzeRecording} disabled={loading || !file}>
          {loading ? "Analyzing..." : "Analyze Upload"}
        </button>
        <button className="btn-clear" onClick={clearState} disabled={loading}>
            Clear
        </button>
      </div>
      {file && <div className="file-info">File selected: <strong>{file.name}</strong></div>}
    </div>
  );

  const renderAnalysisResults = () => (
    <div className="analysis-card">
      <h3 className="analysis-title">✨ AI Analysis Report</h3>
      
      {/* Summary Stats */}
      <div className="stats-grid">
        <div className="stat-item primary">Score: <strong>{analysis.fluency_score ?? 'N/A'}/100</strong></div>
        <div className="stat-item secondary">WPM: <strong>{analysis.wpm ?? 'N/A'}</strong></div>
        <div className="stat-item secondary">Duration: <strong>{analysis.duration_sec ?? 'N/A'}s</strong></div>
      </div>

      {/* Structural and Tonal Feedback from Gemini (New Focus) */}
      <h4 className="section-heading primary">🧠 Content & Structural Feedback (Gemini)</h4>
      <div className="transcript-box" style={{ backgroundColor: '#e0f2fe', border: '1px solid #93c5fd', color: '#0c4a6e' }}>
        <p className="font-bold mb-2"><strong>Overall Tone:</strong> {analysis.gemini_analysis?.tone_feedback || 'N/A'}</p>
        <p className="font-bold mb-2"><strong>Content Suggestions:</strong> {analysis.gemini_analysis?.content_suggestions || 'N/A'}</p>
        
        <p className="font-bold mt-4 mb-1"><strong>Structural Weaknesses:</strong></p>
        {(analysis.gemini_analysis?.structural_weaknesses && analysis.gemini_analysis.structural_weaknesses.length > 0) ? (
            <ul className="list-disc ml-5 space-y-1">
                {analysis.gemini_analysis.structural_weaknesses.map((w, i) => (
                    <li key={i}>{w}</li>
                ))}
            </ul>
        ) : (
            <p>No major structural weaknesses detected by Gemini.</p>
        )}
      </div>

      {/* Transcript */}
      <h4 className="section-heading">📝 Transcript</h4>
      <div className="transcript-box">{analysis.transcript ?? 'Transcription failed.'}</div>

      {/* Grammar & Structural Corrections (LanguageTool) */}
      <h4 className="section-heading grammar-heading">🚨 Grammar & Formatting Mistakes (LanguageTool)</h4>
      {(analysis.grammar_matches && analysis.grammar_matches.length > 0) ? (
        <ul className="corrections-list">
          {analysis.grammar_matches.map((g, i) => (
            <li key={i} className="correction-item">
              <p><strong>Original:</strong> <span className="original-text">"{g.snippet}"</span></p>
              <p>
                <strong>Correction:</strong> 
                <span className="suggestion-text">
                  "{g.replacements?.slice(0,1).join(", ") || 'N/A'}"
                </span>
                <small style={{display:'block', color:'#991b1b'}}>Reason: {g.message}</small>
              </p>
            </li>
          ))}
        </ul>
      ) : <div className="no-issue-message">No specific grammatical errors detected. Great job!</div>}
      
      {/* Fluency & Filler Tips */}
      <h4 className="section-heading">💡 Fluency & Filler Tips</h4>
      <ul className="tips-list">
        {analysis.filler_counts && analysis.filler_counts.total > 0 && <li>**Filler Words:** Detected **{analysis.filler_counts.total}** fillers (e.g., *um, uh, like*).</li>}
        {analysis.avg_pause_sec !== 0 && <li>**Avg Pause:** {analysis.avg_pause_sec} seconds. Aim for natural rhythm, avoiding long silences.</li>}
        {analysis.synonym_suggestions && analysis.synonym_suggestions.length > 0 && analysis.synonym_suggestions.map((s,i)=> <li key={`syn-${i}`}>{s}</li>)}
        {analysis.wpm && (analysis.wpm < 90 || analysis.wpm > 160) && <li><small>Your WPM ({analysis.wpm}) is outside the ideal range (110-140). Focus on a moderate pace for clarity.</small></li>}
        <li><small>General Tip: Focus on replacing filler words with strategic pauses to enhance confidence.</small></li>
      </ul>
      
      <p className="ai-disclaimer">*Analysis uses Faster Whisper (Transcription), LanguageTool (Grammar), and **Gemini 2.5 Flash (Structural/Tonal Feedback).**</p>
    </div>
  );

  return (
    <>
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;700;900&display=swap');
          
          .interview-page {
            font-family: 'Inter', sans-serif;
            background-color: #ffffff;
            color: #1f2937;
            padding: 2rem 1rem;
            min-height: 100vh;
            max-width: 900px;
            margin: 0 auto;
          }
          .main-heading {
            font-weight: 900;
            font-size: 2.5rem;
            color: #3b82f6;
            text-align: center;
            margin-bottom: 2rem;
          }
          .mode-selector {
            display: flex;
            gap: 1rem;
            justify-content: center;
            margin-bottom: 1.5rem;
          }
          .mode-selector button {
            padding: 0.75rem 1.5rem;
            font-weight: 600;
            border: 2px solid #3b82f6;
            border-radius: 0.5rem;
            background-color: #fff;
            color: #3b82f6;
            transition: all 0.2s ease;
            cursor: pointer;
          }
          .mode-selector button.active {
            background-color: #3b82f6;
            color: #ffffff;
            box-shadow: 0 4px 8px rgba(59, 130, 246, 0.3);
          }
          .mode-selector button:hover:not(.active) {
            background-color: #e0f2fe;
          }

          .main-card {
            background-color: #f9fafb;
            border: 1px solid #e5e7eb;
            border-radius: 1rem;
            padding: 2rem;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
            margin-bottom: 2rem;
          }
          .card-content h4 {
            font-size: 1.25rem;
            font-weight: 700;
            color: #1f2937;
            margin-bottom: 1rem;
          }

          /* Recording/Action Area */
          .status-area {
            text-align: center;
            margin-bottom: 1.5rem;
          }
          .status-text {
            font-weight: 600;
            margin-bottom: 1rem;
          }
          .recording-status {
            color: #ef4444;
            animation: pulse 1s infinite;
          }
          @keyframes pulse {
            0% { opacity: 1; }
            50% { opacity: 0.5; }
            100% { opacity: 1; }
          }
          .button-area {
            display: flex;
            justify-content: center;
            gap: 1rem;
          }
          .action-button-start, .action-button-stop, .action-button-analyze, .btn-clear {
            padding: 0.75rem 2rem;
            font-weight: 700;
            border: none;
            border-radius: 0.5rem;
            cursor: pointer;
            transition: all 0.2s ease;
          }
          .action-button-start { background-color: #10b981; color: #fff; }
          .action-button-start:hover { background-color: #059669; }
          .action-button-stop { background-color: #ef4444; color: #fff; }
          .action-button-stop:hover { background-color: #dc2626; }
          .action-button-analyze { background-color: #facc15; color: #1f2937; }
          .action-button-analyze:hover { background-color: #eab308; }
          .btn-clear { background-color: #d1d5db; color: #4b5563; }
          .btn-clear:hover { background-color: #9ca3af; color: #1f2937; }

          /* Video/File Upload */
          .video-preview {
            text-align: center;
            margin-top: 1.5rem;
          }
          .recording-video {
            width: 100%;
            max-width: 600px;
            border-radius: 0.75rem;
            box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
          }
          .file-input {
            width: 100%;
            padding: 0.75rem;
            border: 1px solid #d1d5db;
            border-radius: 0.5rem;
            font-size: 1rem;
          }
          .file-info {
            margin-top: 0.5rem;
            color: #4b5563;
            text-align: center;
          }

          /* Analysis Card */
          .analysis-card {
            background-color: #ffffff;
            border: 2px solid #3b82f6;
            border-radius: 1rem;
            padding: 2.5rem;
            box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
          }
          .analysis-title {
            color: #3b82f6;
            border-bottom: 2px solid #e0f2fe;
            padding-bottom: 0.75rem;
            margin-bottom: 1.5rem;
            font-weight: 800;
          }
          .stats-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 1rem;
            margin-bottom: 2rem;
          }
          .stat-item {
            padding: 0.75rem;
            border-radius: 0.5rem;
            text-align: center;
            font-weight: 500;
          }
          .stat-item.primary {
            background-color: #10b981;
            color: #fff;
            font-weight: 700;
            box-shadow: 0 4px #059669;
          }
          .stat-item.secondary {
            background-color: #facc15;
            color: #1f2937;
            box-shadow: 0 4px #eab308;
          }
          .section-heading {
            font-size: 1.3rem;
            font-weight: 700;
            color: #3b82f6;
            border-bottom: 1px solid #d1d5db;
            padding-bottom: 0.4rem;
            margin-top: 2rem;
            margin-bottom: 1rem;
          }
          .transcript-box {
            background-color: #f9fafb;
            padding: 1rem;
            border-radius: 0.5rem;
            white-space: pre-wrap;
            color: #4b5563;
            border: 1px solid #e5e7eb;
          }
          .grammar-heading {
            color: #ef4444;
          }
          .corrections-list {
            list-style: none;
            padding-left: 0;
          }
          .correction-item {
            background-color: #fee2e2;
            border-left: 5px solid #ef4444;
            padding: 1rem;
            margin-bottom: 1rem;
            border-radius: 0.5rem;
            font-size: 0.95rem;
          }
          .correction-item p {
            margin-bottom: 0.25rem;
          }
          .original-text {
            color: #991b1b;
            text-decoration: line-through;
            font-style: italic;
          }
          .suggestion-text {
            color: #10b981;
            font-weight: 600;
          }
          .tips-list {
            padding-left: 20px;
            color: #4b5563;
          }
          .ai-disclaimer {
            text-align: center;
            font-size: 0.8rem;
            color: #9ca3af;
            margin-top: 2rem;
          }
          .no-issue-message {
            color: #10b981;
            font-weight: 500;
            padding: 0.5rem 0;
          }
          @media (max-width: 600px) {
            .stats-grid {
                grid-template-columns: 1fr;
            }
            .analysis-card {
                padding: 1.5rem;
            }
          }
        `}
      </style>
      
      <div className="interview-page">
        <h2 className="main-heading">🎙️ AI Interview Practice & Analysis</h2>

        <div className="main-card">
          {/* Mode Selector */}
          <div className="mode-selector">
            <button className={mode === "record" ? "active" : ""} onClick={() => setMode("record")}>
              Record New Answer
            </button>
            <button className={mode === "upload" ? "active" : ""} onClick={() => setMode("upload")}>
              Upload Existing File
            </button>
          </div>

          {/* Record UI */}
          {mode === "record" && renderRecordingUI()}

          {/* Upload UI */}
          {mode === "upload" && renderUploadUI()}
        </div>

        {/* Loading/Error Messages */}
        {loading && <div className="message info text-center text-blue-600 font-semibold p-4 rounded-lg bg-blue-50">Analyzing your speech with Whisper, LanguageTool, and Gemini...</div>}
        {analysis && !loading && renderAnalysisResults()}
      </div>
    </>
  );
}
