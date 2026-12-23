import React, { useState, useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';
import {
  Play,
  CheckSquare,
  Save,
  RotateCcw,
  Terminal,
  Maximize2,
  Minimize2,
  HelpCircle,
  FileCode2,
  BookOpen,
  Star,
  X,
  ChevronRight,
  ChevronDown,
  PanelRightClose,
  PanelRightOpen,
} from 'lucide-react';
import { PROBLEMS } from './data/problems';
import { registerPythonIntelliSense } from './utils/pythonCompletions';

const STORAGE_KEY = 'vpl_practice_code_v1';

export default function App() {
  const [selectedProblemId, setSelectedProblemId] = useState(PROBLEMS[0].id);
  const problem = PROBLEMS.find((p) => p.id === selectedProblemId) || PROBLEMS[0];

  const [activeFileName, setActiveFileName] = useState(problem.files[0].name);
  const [leftTabMode, setLeftTabMode] = useState('editor'); // 'editor' | 'description'
  const [language, setLanguage] = useState('python');
  const [codeMap, setCodeMap] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    const init = {};
    for (const p of PROBLEMS) {
      init[p.id] = {};
      for (const f of p.files) {
        init[p.id][f.name] = f.starterCode;
      }
    }
    return init;
  });

  const [cursorPos, setCursorPos] = useState({ lineNumber: 1, column: 1 });
  const [testResults, setTestResults] = useState({}); // { [problemId]: { [testId]: resultObj } }
  const [isRunningTests, setIsRunningTests] = useState(false);
  const [runningTestId, setRunningTestId] = useState(null);
  const [consoleOutput, setConsoleOutput] = useState(null);
  const [showConsole, setShowConsole] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showGradeDetails, setShowGradeDetails] = useState(false);
  const [showComments, setShowComments] = useState(true);
  const [showRightPane, setShowRightPane] = useState(true);
  const [rightPaneWidth, setRightPaneWidth] = useState(38); // percentage
  const [collapsedTests, setCollapsedTests] = useState({}); // { [testId]: boolean }
  const [showHelp, setShowHelp] = useState(false);
  const [saveToast, setSaveToast] = useState('');

  const testBlockRefs = useRef({});
  const workspaceRef = useRef(null);
  const isResizingRef = useRef(false);

  useEffect(() => {
    const firstFile = problem.files.find((f) => f.isMain) || problem.files[0];
    setActiveFileName(firstFile.name);
    setLeftTabMode('editor');
  }, [problem.id]);

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isResizingRef.current || !workspaceRef.current) return;
      const rect = workspaceRef.current.getBoundingClientRect();
      const relX = e.clientX - rect.left;
      const rightPct = ((rect.width - relX) / rect.width) * 100;
      setRightPaneWidth(Math.min(60, Math.max(20, rightPct)));
    };
    const handleMouseUp = () => {
      if (isResizingRef.current) {
        isResizingRef.current = false;
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
      }
    };
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  const toggleTestCollapse = (testId) => {
    setCollapsedTests((prev) => ({
      ...prev,
      [testId]: !prev[testId],
    }));
  };

  const setAllTestsCollapsed = (collapsed) => {
    const next = {};
    for (const tc of problem.testCases) {
      next[tc.id] = collapsed;
    }
    setCollapsedTests(next);
  };

  const startResize = (e) => {
    e.preventDefault();
    isResizingRef.current = true;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  };

  const currentFiles = codeMap[problem.id] || {};
  const activeCode = currentFiles[activeFileName] ?? '';

  const handleCodeChange = (newValue) => {
    setCodeMap((prev) => ({
      ...prev,
      [problem.id]: {
        ...(prev[problem.id] || {}),
        [activeFileName]: newValue ?? '',
      },
    }));
  };

  const handleSave = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(codeMap));
      setSaveToast('Đã lưu bài làm');
      setTimeout(() => setSaveToast(''), 2000);
    } catch {
      setSaveToast('Không thể lưu vào trình duyệt');
    }
  };

  const handleResetCode = () => {
    if (!window.confirm(`Khôi phục mã nguồn gốc cho ${problem.title}?`)) return;
    const resetFiles = {};
    for (const f of problem.files) {
      resetFiles[f.name] = f.starterCode;
    }
    setCodeMap((prev) => ({
      ...prev,
      [problem.id]: resetFiles,
    }));
    setTestResults((prev) => ({
      ...prev,
      [problem.id]: {},
    }));
  };

  const runTests = async (targetTestIds = null) => {
    setIsRunningTests(true);
    setRunningTestId(targetTestIds && targetTestIds.length === 1 ? targetTestIds[0] : 'all');
    try {
      const testsToRun = targetTestIds
        ? problem.testCases.filter((tc) => targetTestIds.includes(tc.id))
        : problem.testCases;

      const res = await fetch('/api/run-tests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          problemId: problem.id,
          files: currentFiles,
          tests: testsToRun,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Lỗi chạy test');
      }
      setTestResults((prev) => {
        const nextForProblem = { ...(prev[problem.id] || {}) };
        for (const r of data.results) {
          nextForProblem[r.id] = r;
        }
        return { ...prev, [problem.id]: nextForProblem };
      });
      setShowRightPane(true);
    } catch (err) {
      setConsoleOutput(`Lỗi kết nối backend: ${err.message}`);
      setShowConsole(true);
    } finally {
      setIsRunningTests(false);
      setRunningTestId(null);
    }
  };

  const handleRunConsole = async () => {
    setShowConsole(true);
    setConsoleOutput('Đang thực thi...');
    try {
      const res = await fetch('/api/run-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          files: currentFiles,
          entryFile: activeFileName,
        }),
      });
      const data = await res.json();
      const out = [data.stdout, data.stderr].filter(Boolean).join('\n');
      setConsoleOutput(
        out ? `${out}\n\n[Exit code: ${data.exitCode} | ${data.durationMs}ms]` : `[Chương trình kết thúc không có output | Exit code: ${data.exitCode} | ${data.durationMs}ms]`
      );
    } catch (err) {
      setConsoleOutput(`Lỗi: ${err.message}`);
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  };

  const problemResults = testResults[problem.id] || {};
  const allTests = problem.testCases;
  const evaluatedTests = allTests.filter((t) => problemResults[t.id]);
  const passedCount = evaluatedTests.filter((t) => problemResults[t.id]?.status === 'passed').length;
  const failedTestsList = allTests.filter(
    (t) => problemResults[t.id] && (problemResults[t.id].status === 'failed' || problemResults[t.id].status === 'error')
  );
  const passedTestsList = allTests.filter((t) => problemResults[t.id]?.status === 'passed');

  const totalRunCount = evaluatedTests.length > 0 ? evaluatedTests.length : allTests.length;
  const proposedGrade =
    evaluatedTests.length > 0 ? Math.round((passedCount / evaluatedTests.length) * 100) : 0;

  const summaryLine = `| ${String(totalRunCount).padStart(2, ' ')} tests run/ ${String(passedCount).padStart(2, ' ')} tests passed |`;
  const summaryBorder = `+${'-'.repeat(summaryLine.length - 2)}+`;

  return (
    <div className="vpl-shell">
      {/* Top Exercise Navigation */}
      <header className="vpl-header">
        <div className="vpl-brand">
          <span className="vpl-logo">VPL</span>
          <div className="vpl-problem-tabs">
            {PROBLEMS.map((p) => (
              <button
                key={p.id}
                className={`vpl-problem-tab ${p.id === problem.id ? 'active' : ''}`}
                onClick={() => setSelectedProblemId(p.id)}
              >
                {p.code}: {p.id === 'base-py' ? 'Base.py' : 'Student & StudentManager'}
              </button>
            ))}
          </div>
        </div>
        <div className="vpl-header-controls">
          <label htmlFor="lang-select">Ngôn ngữ:</label>
          <select
            id="lang-select"
            className="vpl-lang-select"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
          >
            <option value="python">Python 3 (NumPy, Pandas)</option>
          </select>
        </div>
      </header>

      {/* Moodle VPL Toolbar (recreating 44a44fe5.jpg icons) */}
      <div className="vpl-toolbar">
        <div className="vpl-toolbar-left">
          <button className="vpl-tool-btn" onClick={handleSave} title="Lưu bài làm (Ctrl+S)">
            <Save size={14} />
            <span>Lưu</span>
          </button>
          <button
            className="vpl-tool-btn primary"
            onClick={() => runTests(null)}
            disabled={isRunningTests}
            title="Chạy & Chấm toàn bộ test case"
          >
            <CheckSquare size={14} />
            <span>{runningTestId === 'all' ? 'Đang chạy...' : 'Chạy toàn bộ test'}</span>
          </button>
          <button
            className="vpl-tool-btn"
            onClick={handleRunConsole}
            title="Chạy file hiện tại (Console >_)"
          >
            <Terminal size={14} />
            <span>Chạy file</span>
          </button>
          <button
            className="vpl-tool-btn"
            onClick={handleResetCode}
            title="Khôi phục code ban đầu"
          >
            <RotateCcw size={14} />
            <span>Làm lại</span>
          </button>
          <button
            className="vpl-tool-btn"
            onClick={() => setLeftTabMode((m) => (m === 'editor' ? 'description' : 'editor'))}
            title="Xem đề bài & ràng buộc"
          >
            <BookOpen size={14} />
            <span>{leftTabMode === 'editor' ? 'Đề bài' : 'Quay lại Code'}</span>
          </button>
          <button
            className="vpl-tool-btn"
            onClick={() => setShowRightPane((v) => !v)}
            title={showRightPane ? 'Ẩn khung điểm & test case' : 'Hiện khung điểm & test case'}
          >
            {showRightPane ? <PanelRightClose size={14} /> : <PanelRightOpen size={14} />}
            <span>{showRightPane ? 'Ẩn Test' : `Hiện Test (${passedCount}/${allTests.length})`}</span>
          </button>
          <button className="vpl-tool-btn" onClick={toggleFullscreen} title="Toàn màn hình">
            {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>
          <button
            className="vpl-tool-btn"
            onClick={() => setShowHelp((h) => !h)}
            title="Trợ giúp"
          >
            <HelpCircle size={14} />
          </button>
        </div>
        <div className="vpl-toolbar-right">
          {saveToast && <span style={{ color: '#1b7f37', fontWeight: 600 }}>{saveToast}</span>}
          <span>{problem.difficulty}</span>
          <span>•</span>
          <span>{problem.topic}</span>
        </div>
      </div>

      {showHelp && (
        <div
          style={{
            background: '#fffbe6',
            borderBottom: '1px solid #ffe58f',
            padding: '8px 14px',
            fontSize: '12.5px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span>
            <strong>Hướng dẫn:</strong> Viết code trực tiếp trong trình soạn thảo bên trái, nhấn{' '}
            <strong>Chạy toàn bộ test</strong> để thực thi mã nguồn Python và đối chiếu kết quả từng test case ở khung bên phải.
          </span>
          <button className="vpl-run-single-btn" onClick={() => setShowHelp(false)}>
            Đóng
          </button>
        </div>
      )}

      {/* Main Two-Column VPL Split */}
      <div className="vpl-workspace" ref={workspaceRef}>
        {/* Left Pane: File Tabs + Monaco Editor / Problem Drawer */}
        <section
          className="vpl-left-pane"
          style={{ width: showRightPane ? `${100 - rightPaneWidth}%` : '100%' }}
        >
          <div className="vpl-file-tabs">
            {problem.files.map((f) => {
              const isActive = leftTabMode === 'editor' && activeFileName === f.name;
              return (
                <button
                  key={f.name}
                  className={`vpl-file-tab ${isActive ? 'active' : ''}`}
                  onClick={() => {
                    setActiveFileName(f.name);
                    setLeftTabMode('editor');
                  }}
                >
                  {f.isMain && <Star size={12} fill="#555" color="#555" />}
                  <FileCode2 size={13} />
                  <span>{f.name}</span>
                  <X size={11} style={{ opacity: 0.45 }} />
                </button>
              );
            })}
            <button
              className={`vpl-file-tab ${leftTabMode === 'description' ? 'active' : ''}`}
              onClick={() => setLeftTabMode('description')}
            >
              <BookOpen size={13} />
              <span>Đề bài &amp; Ràng buộc</span>
            </button>
          </div>

          {leftTabMode === 'editor' ? (
            <div className="vpl-editor-container">
              <Editor
                height="100%"
                language={language}
                theme="light"
                value={activeCode}
                beforeMount={registerPythonIntelliSense}
                onChange={handleCodeChange}
                onMount={(editor) => {
                  editor.onDidChangeCursorPosition((e) => {
                    setCursorPos({
                      lineNumber: e.position.lineNumber,
                      column: e.position.column,
                    });
                  });
                }}
                options={{
                  fontSize: 13.5,
                  fontFamily: 'Consolas, "Courier New", monospace',
                  minimap: { enabled: false },
                  lineNumbers: 'on',
                  folding: true,
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  tabSize: 4,
                  insertSpaces: true,
                  quickSuggestions: { other: true, comments: false, strings: false },
                  suggestOnTriggerCharacters: true,
                  acceptSuggestionOnEnter: 'on',
                  tabCompletion: 'on',
                  snippetSuggestions: 'inline',
                  parameterHints: { enabled: true },
                  autoClosingBrackets: 'always',
                  autoClosingQuotes: 'always',
                  wordBasedSuggestions: 'off',
                }}
              />
            </div>
          ) : (
            <div className="vpl-problem-drawer">
              <h3>{problem.title}</h3>
              <div className="vpl-problem-meta">
                <span className="vpl-badge">Mã: {problem.code}</span>
                <span className="vpl-badge">Chủ đề: {problem.topic}</span>
                <span className="vpl-badge">Mức độ: {problem.difficulty}</span>
              </div>
              <div className="vpl-problem-section">
                <h4>Mô tả yêu cầu</h4>
                <pre>{problem.description}</pre>
              </div>
              <div className="vpl-problem-section">
                <h4>Định dạng Input / Output</h4>
                <pre>{`Input: ${problem.inputFormat}\nOutput: ${problem.outputFormat}`}</pre>
              </div>
              <div className="vpl-problem-section">
                <h4>Giới hạn &amp; Ràng buộc (Constraints)</h4>
                <pre>{problem.constraints.map((c, i) => `${i + 1}. ${c}`).join('\n')}</pre>
              </div>
            </div>
          )}

          {showConsole && (
            <div className="vpl-console-box">
              <div className="vpl-console-header">
                <span>Console Output ({activeFileName})</span>
                <button
                  onClick={() => setShowConsole(false)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#ccc',
                    cursor: 'pointer',
                  }}
                >
                  ✕
                </button>
              </div>
              <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{consoleOutput}</pre>
            </div>
          )}

          <div className="vpl-editor-statusbar">
            <span>
              Ln {cursorPos.lineNumber}, Col {cursorPos.column} &nbsp; Python
            </span>
            <span>{activeFileName}</span>
          </div>
        </section>

        {/* Draggable Resizer + Collapsible Right Pane */}
        {showRightPane ? (
          <>
            <div
              className="vpl-resizer"
              onMouseDown={startResize}
              title="Kéo để thay đổi độ rộng khung test case"
            />
            <aside className="vpl-right-pane" style={{ width: `${rightPaneWidth}%` }}>
              <div className="vpl-grade-row">
                <span
                  style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                  onClick={() => setShowGradeDetails((v) => !v)}
                >
                  {showGradeDetails ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                  Proposed grade: {proposedGrade} / 100
                </span>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 12, fontWeight: 500, color: '#555' }}>
                    Passed: {passedCount}/{evaluatedTests.length || allTests.length}
                  </span>
                  <button
                    className="vpl-pane-hide-btn"
                    onClick={() => setShowRightPane(false)}
                    title="Ẩn khung điểm & test case"
                  >
                    <PanelRightClose size={14} />
                  </button>
                </div>
              </div>

              {showGradeDetails && (
                <div style={{ fontSize: 12, color: '#444', marginBottom: 8, paddingLeft: 14 }}>
                  Điểm được tính trên {allTests.length} test case ({passedCount} đạt,{' '}
                  {evaluatedTests.length - passedCount} chưa đạt).
                </div>
              )}

              <div className="vpl-comments-row">
                <div
                  className="vpl-comments-toggle"
                  onClick={() => setShowComments((c) => !c)}
                >
                  {showComments ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                  <span>Comments</span>
                </div>
                {showComments && (
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button
                      className="vpl-run-single-btn"
                      onClick={() => setAllTestsCollapsed(true)}
                      title="Thu gọn tất cả test case"
                    >
                      Thu gọn hết
                    </button>
                    <button
                      className="vpl-run-single-btn"
                      onClick={() => setAllTestsCollapsed(false)}
                      title="Mở rộng tất cả test case"
                    >
                      Mở hết
                    </button>
                  </div>
                )}
              </div>

              {showComments && (
                <>
                  {/* Summary List of Passed / Failed tests */}
                  {passedTestsList.length > 0 && (
                    <div className="vpl-test-summary-list">
                      <div
                        className="vpl-test-summary-title"
                        style={{ background: '#b7e4c7', color: '#1b4332' }}
                      >
                        Passed tests
                      </div>
                      <ul className="vpl-test-link-list">
                        {passedTestsList.map((tc) => (
                          <li
                            key={tc.id}
                            style={{ color: '#1b7f37' }}
                            onClick={() => {
                              setCollapsedTests((prev) => ({ ...prev, [tc.id]: false }));
                              setTimeout(() => {
                                testBlockRefs.current[tc.id]?.scrollIntoView({ behavior: 'smooth' });
                              }, 0);
                            }}
                          >
                            ✓ {tc.name}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {(failedTestsList.length > 0 || evaluatedTests.length === 0) && (
                    <div className="vpl-test-summary-list">
                      <div className="vpl-test-summary-title">
                        {evaluatedTests.length === 0 ? 'Test cases' : 'Failed tests'}
                      </div>
                      <ul className="vpl-test-link-list">
                        {(evaluatedTests.length === 0 ? allTests : failedTestsList).map((tc) => (
                          <li
                            key={tc.id}
                            onClick={() => {
                              setCollapsedTests((prev) => ({ ...prev, [tc.id]: false }));
                              setTimeout(() => {
                                testBlockRefs.current[tc.id]?.scrollIntoView({ behavior: 'smooth' });
                              }, 0);
                            }}
                          >
                            {tc.name}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Individual Test Case Blocks */}
                  {allTests.map((tc) => {
                    const res = problemResults[tc.id];
                    const isPassed = res?.status === 'passed';
                    const isRunningThis = runningTestId === tc.id || runningTestId === 'all';
                    const isCollapsed = !!collapsedTests[tc.id];

                    return (
                      <div
                        key={tc.id}
                        className={`vpl-test-block ${isCollapsed ? 'collapsed' : ''}`}
                        ref={(el) => {
                          testBlockRefs.current[tc.id] = el;
                        }}
                      >
                        <div className="vpl-test-header">
                          <span
                            className={`vpl-test-title-badge ${
                              isPassed ? 'passed' : res ? 'failed' : ''
                            }`}
                            style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                            onClick={() => toggleTestCollapse(tc.id)}
                            title={isCollapsed ? 'Mở rộng test case' : 'Thu gọn test case'}
                          >
                            {isCollapsed ? <ChevronRight size={13} /> : <ChevronDown size={13} />}
                            {tc.name}
                            {isCollapsed && (
                              <span style={{ fontWeight: 500, fontSize: 11.5, opacity: 0.85 }}>
                                {isPassed ? ' ✓' : res ? ' ✗' : ''}
                              </span>
                            )}
                          </span>
                          <button
                            className="vpl-run-single-btn"
                            disabled={isRunningTests}
                            onClick={() => runTests([tc.id])}
                          >
                            {isRunningThis ? 'Đang chạy...' : 'Chạy test này'}
                          </button>
                        </div>

                        {!isCollapsed && (
                          <>
                            <div
                              className={`vpl-test-status-line ${
                                isPassed ? 'passed' : res ? 'failed' : ''
                              }`}
                            >
                              {!res && 'Chưa chạy kiểm thử'}
                              {res?.status === 'passed' && `Passed (${res.durationMs}ms)`}
                              {res?.status === 'failed' && `Incorrect program output (${res.durationMs}ms)`}
                              {res?.status === 'error' && `Runtime / Syntax Error (${res.durationMs}ms)`}
                            </div>

                            <div className="vpl-io-section">
                              <div className="vpl-io-label">--- Input ---</div>
                              <pre className="vpl-io-pre">{tc.inputText}</pre>
                            </div>

                            {res && res.actualOutput !== undefined && (
                              <div className="vpl-io-section">
                                <div className="vpl-io-label">--- Program output ---</div>
                                <pre className="vpl-io-pre">{res.actualOutput}</pre>
                              </div>
                            )}

                            <div className="vpl-io-section">
                              <div className="vpl-io-label">--- Expected output (text)---</div>
                              <pre className="vpl-io-pre">{tc.expectedOutput}</pre>
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}

                  {/* Summary of tests ASCII box */}
                  <div className="vpl-summary-box">
                    <div className="vpl-summary-box-title">Summary of tests</div>
                    <pre className="vpl-ascii-box">
                      {`${summaryBorder}\n${summaryLine}\n${summaryBorder}`}
                    </pre>
                  </div>
                </>
              )}
            </aside>
          </>
        ) : (
          <button
            className="vpl-right-collapsed-rail"
            onClick={() => setShowRightPane(true)}
            title="Mở lại khung điểm & test case"
          >
            <PanelRightOpen size={15} />
            <span>
              Test ({passedCount}/{allTests.length}) • {proposedGrade}/100
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
